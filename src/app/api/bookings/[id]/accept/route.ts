import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/sanitize";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { hostUserId, action = "ACCEPT" } = await req.json();

    if (!hostUserId) {
      return NextResponse.json({ error: "hostUserId kerak" }, { status: 400 });
    }

    const existing = await prisma.bookingRequest.findUnique({
      where: { id },
      include: { guest: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Buyurtma topilmadi" },
        { status: 404 }
      );
    }

    if (action === "DECLINE" && existing.type === "DIRECT") {
      const declined = await prisma.bookingRequest.updateMany({
        where: {
          id,
          hostUserId,
          type: "DIRECT",
          status: "PENDING_HOST",
        },
        data: { status: "CANCELLED" },
      });

      if (declined.count === 0) {
        return NextResponse.json(
          { error: "So'rovni rad etib bo'lmadi yoki holati allaqachon o'zgargan" },
          { status: 409 }
        );
      }

      await prisma.notification.create({
        data: {
          userId: existing.guestId,
          bookingId: id,
          type: "CANCELLED",
          title: "So'rov rad etildi",
          body: "Tanlangan host ushbu vaqtda band ekan. Boshqa host tanlashingiz yoki Ochiq so'rov (Broadcast) yuborishingiz mumkin.",
        },
      });
      return NextResponse.json({ ok: true, status: "CANCELLED" });
    }

    const hostUser = await prisma.user.findUnique({
      where: { id: hostUserId },
      include: { hostProfile: true },
    });

    if (!hostUser || hostUser.role !== "HOST") {
      return NextResponse.json(
        { error: "Faqat tasdiqlangan host qabul qila oladi" },
        { status: 403 }
      );
    }

    if (existing.type === "BROADCAST") {
      const updated = await prisma.bookingRequest.updateMany({
        where: {
          id,
          status: "OPEN",
          hostUserId: null,
        },
        data: {
          hostUserId,
          status: "ASSIGNED",
        },
      });

      if (updated.count === 0) {
        return NextResponse.json(
          {
            error:
              "Kechikdingiz! Ushbu ochiq so'rovni boshqa host soniyalar oldin qabul qilib bo'ldi.",
          },
          { status: 409 }
        );
      }
    } else {
      const updated = await prisma.bookingRequest.updateMany({
        where: {
          id,
          hostUserId,
          status: "PENDING_HOST",
        },
        data: {
          status: "ASSIGNED",
        },
      });

      if (updated.count === 0) {
        return NextResponse.json(
          { error: "So'rov holati allaqachon o'zgargan" },
          { status: 409 }
        );
      }
    }

    await prisma.notification.create({
      data: {
        userId: existing.guestId,
        bookingId: id,
        type: "BOOKING_ACCEPTED",
        title: `${hostUser.fullName} so'rovingizni qabul qildi`,
        body: `${existing.city} sayri uchun xavfsiz Escrow to'lovni amalga oshirib, ichki chatda suhbatni davom ettiring.`,
      },
    });

    await prisma.message.create({
      data: {
        bookingId: id,
        senderId: hostUserId,
        content: `Salom ${existing.guest.fullName}! Men ${hostUser.fullName}, ${existing.city}dagi mahalliy do'stingizman. So'rovingizni mamnuniyat bilan qabul qildim!`,
      },
    });

    const fullBooking = await prisma.bookingRequest.findUnique({
      where: { id },
      include: {
        guest: { select: SAFE_USER_SELECT },
        host: { select: { ...SAFE_USER_SELECT, hostProfile: true } },
        categories: { include: { category: true } },
        messages: { include: { sender: { select: SAFE_USER_SELECT } } },
      },
    });

    return NextResponse.json({ ok: true, booking: fullBooking });
  } catch (error) {
    console.error("Accept booking error:", error);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
