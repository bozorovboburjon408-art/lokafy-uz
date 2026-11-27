import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/sanitize";

interface MatchableHost {
  userId: string;
  user: { fullName: string };
  languages: { langCode: string }[];
  categories: { categoryId: string }[];
}

function findMatchedHostsForBooking<T extends MatchableHost>(
  cityHosts: T[],
  languageCode: string,
  categoryIds: string[]
): T[] {
  const strict = cityHosts.filter((hp) => {
    const speaksLang = hp.languages.some((l) => l.langCode === languageCode);
    const matchesCat =
      categoryIds.length === 0 ||
      hp.categories.some((c) => categoryIds.includes(c.categoryId));
    return speaksLang && matchesCat;
  });

  // Fallback: if no host in that city strictly matches lang+category, broadcast to all verified hosts in that city
  return strict.length > 0 ? strict : cityHosts;
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "userId kerak" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        hostProfile: {
          include: {
            languages: true,
            categories: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Foydalanuvchi topilmadi" },
        { status: 404 }
      );
    }

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 25,
    });

    if (user.role === "GUEST") {
      const bookings = await prisma.bookingRequest.findMany({
        where: { guestId: userId },
        include: {
          guest: { select: SAFE_USER_SELECT },
          host: { select: { ...SAFE_USER_SELECT, hostProfile: true } },
          categories: { include: { category: true } },
          messages: {
            include: { sender: { select: SAFE_USER_SELECT } },
            orderBy: { createdAt: "asc" },
          },
          review: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        bookings,
        availableBroadcasts: [],
        notifications,
      });
    } else {
      const hostCity = user.hostProfile?.city;
      const [myBookings, openBroadcastsInCity, cityHosts] = await Promise.all([
        prisma.bookingRequest.findMany({
          where: { hostUserId: userId },
          include: {
            guest: { select: SAFE_USER_SELECT },
            host: { select: { ...SAFE_USER_SELECT, hostProfile: true } },
            categories: { include: { category: true } },
            messages: {
              include: { sender: { select: SAFE_USER_SELECT } },
              orderBy: { createdAt: "asc" },
            },
            review: true,
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.bookingRequest.findMany({
          where: {
            type: "BROADCAST",
            status: "OPEN",
            ...(hostCity ? { city: hostCity } : {}),
          },
          include: {
            guest: { select: SAFE_USER_SELECT },
            categories: { include: { category: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        hostCity
          ? prisma.hostProfile.findMany({
              where: { city: hostCity, isVerified: true },
              include: {
                user: { select: { fullName: true } },
                languages: true,
                categories: true,
              },
            })
          : Promise.resolve([]),
      ]);

      // Use the exact same matching rule as POST so Host feed & Push notifications stay 100% consistent
      const availableBroadcasts = hostCity
        ? openBroadcastsInCity.filter((b) => {
            const catIds = b.categories.map((c) => c.categoryId);
            const matched = findMatchedHostsForBooking(
              cityHosts,
              b.languageCode,
              catIds
            );
            return matched.some((m) => m.userId === userId);
          })
        : openBroadcastsInCity;

      return NextResponse.json({
        bookings: myBookings,
        availableBroadcasts,
        notifications,
      });
    }
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json({ error: "Xatolik yuz berdi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      guestId,
      type,
      hostUserId,
      city,
      startDate,
      startTime,
      durationHours = 3,
      groupSize = 2,
      languageCode = "en",
      categoryIds = [],
      notes = "",
    } = body;

    if (!guestId || !type || !city || !startDate || !startTime) {
      return NextResponse.json(
        { error: "Barcha majburiy maydonlarni to'ldiring" },
        { status: 400 }
      );
    }

    const guest = await prisma.user.findUnique({ where: { id: guestId } });
    if (!guest || guest.role !== "GUEST") {
      return NextResponse.json(
        { error: "Buyurtma berish uchun Sayyoh (Traveler) hisobidan kiring" },
        { status: 400 }
      );
    }

    const hours = Math.max(2, Math.min(8, Number(durationHours) || 3));
    const group = Math.max(1, Math.min(10, Number(groupSize) || 1));

    let hourlyRate = 16;
    if (type === "DIRECT" && hostUserId) {
      const targetProfile = await prisma.hostProfile.findUnique({
        where: { userId: hostUserId },
      });
      if (!targetProfile) {
        return NextResponse.json(
          { error: "Tanlangan host topilmadi" },
          { status: 404 }
        );
      }
      hourlyRate = targetProfile.hourlyRateUsd;
    }

    const effectiveRate = group > 4 ? hourlyRate + 3 : hourlyRate;
    const totalPriceUsd = effectiveRate * hours;
    const platformFeeUsd = Math.round(totalPriceUsd * 0.2);
    const hostPayoutUsd = totalPriceUsd - platformFeeUsd;

    const booking = await prisma.bookingRequest.create({
      data: {
        guestId,
        hostUserId: type === "DIRECT" ? hostUserId : null,
        type,
        city,
        startDate,
        startTime,
        durationHours: hours,
        groupSize: group,
        languageCode,
        notes,
        totalPriceUsd,
        platformFeeUsd,
        hostPayoutUsd,
        status: type === "DIRECT" ? "PENDING_HOST" : "OPEN",
        escrowStatus: "UNPAID",
        categories: {
          create: (categoryIds as string[]).map((categoryId: string) => ({
            categoryId,
          })),
        },
      },
      include: {
        guest: { select: SAFE_USER_SELECT },
        host: { select: { ...SAFE_USER_SELECT, hostProfile: true } },
        categories: { include: { category: true } },
      },
    });

    let notifiedHostNames: string[] = [];

    if (type === "BROADCAST") {
      const cityHosts = await prisma.hostProfile.findMany({
        where: { city, isVerified: true },
        include: {
          user: true,
          languages: true,
          categories: true,
        },
      });

      const matched = findMatchedHostsForBooking(
        cityHosts,
        languageCode,
        categoryIds as string[]
      );

      if (matched.length > 0) {
        await prisma.notification.createMany({
          data: matched.map((hp) => ({
            userId: hp.userId,
            bookingId: booking.id,
            type: "BROADCAST_NEW",
            title: `Yangi ochiq so'rov (${city}) — $${hostPayoutUsd} sof daromad`,
            body: `${guest.fullName} (${group} kishi, ${hours} soat, ${startDate} ${startTime}) mahalliy do'st qidirmoqda. Birinchi bo'lib qabul qilgan host oladi.`,
          })),
        });
        notifiedHostNames = matched.map((hp) => hp.user.fullName);
      }
    } else if (type === "DIRECT" && hostUserId) {
      const targetUser = await prisma.user.findUnique({
        where: { id: hostUserId },
      });
      await prisma.notification.create({
        data: {
          userId: hostUserId,
          bookingId: booking.id,
          type: "DIRECT_NEW",
          title: `Shaxsiy so'rov: ${guest.fullName} sizni tanladi`,
          body: `${city}, ${startDate} soat ${startTime} (${hours} soat, ${group} kishi). Sizning ulushingiz: $${hostPayoutUsd}.`,
        },
      });
      if (targetUser) notifiedHostNames = [targetUser.fullName];
    }

    return NextResponse.json({
      booking,
      notifiedHostsCount: notifiedHostNames.length,
      notifiedHostNames,
    });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "So'rov yaratishda xatolik" },
      { status: 500 }
    );
  }
}
