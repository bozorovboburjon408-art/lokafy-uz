import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { paymentMethod = "PAYME", guestId } = await req.json();

    const booking = await prisma.bookingRequest.findUnique({
      where: { id },
      include: { guest: true },
    });

    if (!booking || !booking.hostUserId) {
      return NextResponse.json(
        { error: "Avval host tayinlangan bo'lishi kerak" },
        { status: 400 }
      );
    }

    if (guestId && booking.guestId !== guestId) {
      return NextResponse.json(
        { error: "To'lovni faqat buyurtma egasi amalga oshirishi mumkin" },
        { status: 403 }
      );
    }

    const updated = await prisma.bookingRequest.updateMany({
      where: {
        id,
        status: "ASSIGNED",
        hostUserId: { not: null },
      },
      data: {
        status: "CONFIRMED",
        paymentMethod,
        escrowStatus: "HELD_ESCROW",
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "Buyurtma to'lov uchun tayyor emas yoki allaqachon to'langan" },
        { status: 409 }
      );
    }

    await prisma.notification.create({
      data: {
        userId: booking.hostUserId,
        bookingId: id,
        type: "PAYMENT_ESCROW",
        title: `To'lov Escrow hisobiga tushdi ($${booking.totalPriceUsd})`,
        body: `${booking.guest.fullName} to'lovni (${paymentMethod}) amalga oshirdi. Uchrashuv yakunlangach $${booking.hostPayoutUsd} kartangizga o'tkaziladi.`,
      },
    });

    const latest = await prisma.bookingRequest.findUnique({ where: { id } });
    return NextResponse.json({ ok: true, booking: latest });
  } catch (error) {
    console.error("Pay booking error:", error);
    return NextResponse.json({ error: "To'lovda xatolik" }, { status: 500 });
  }
}
