import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { rating = 5, comment = "", guestId } = await req.json();

    const booking = await prisma.bookingRequest.findUnique({
      where: { id },
      include: {
        guest: true,
        host: { include: { hostProfile: true } },
      },
    });

    if (!booking || !booking.hostUserId || !booking.host?.hostProfile) {
      return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });
    }

    if (guestId && booking.guestId !== guestId) {
      return NextResponse.json(
        { error: "Faqat buyurtma bergan sayyoh yakunlashi mumkin" },
        { status: 403 }
      );
    }

    // Atomic state guard prevents double-completion & rating inflation
    const updated = await prisma.bookingRequest.updateMany({
      where: {
        id,
        status: "CONFIRMED",
      },
      data: {
        status: "COMPLETED",
        escrowStatus: "RELEASED",
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "Ushbu buyurtma allaqachon yakunlangan yoki tasdiqlanmagan" },
        { status: 409 }
      );
    }

    const cleanRating = Math.max(1, Math.min(5, Number(rating) || 5));
    await prisma.review.upsert({
      where: { bookingId: id },
      update: {
        rating: cleanRating,
        comment: comment.trim() || "Ajoyib mahalliy sayr bo'ldi, katta rahmat!",
      },
      create: {
        bookingId: id,
        guestId: booking.guestId,
        hostProfileId: booking.host.hostProfile.id,
        rating: cleanRating,
        comment: comment.trim() || "Ajoyib mahalliy sayr bo'ldi, katta rahmat!",
      },
    });

    const prevCount = booking.host.hostProfile.reviewsCount;
    const prevAvg = booking.host.hostProfile.ratingAvg;
    const newCount = prevCount + 1;
    const newAvg = Number(
      ((prevAvg * prevCount + cleanRating) / newCount).toFixed(2)
    );

    await prisma.hostProfile.update({
      where: { id: booking.host.hostProfile.id },
      data: {
        reviewsCount: newCount,
        ratingAvg: newAvg,
      },
    });

    await prisma.notification.create({
      data: {
        userId: booking.hostUserId,
        bookingId: id,
        type: "COMPLETED",
        title: `Sayr yakunlandi — $${booking.hostPayoutUsd} balansingizga o'tkazildi`,
        body: `${booking.guest.fullName} uchrashuvni tasdiqladi va ${cleanRating} yulduzli baho qoldirdi. Escrow mablag'i yechildi.`,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Complete booking error:", error);
    return NextResponse.json({ error: "Yakunlashda xatolik" }, { status: 500 });
  }
}
