import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/sanitize";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { senderId, content } = await req.json();

    if (!senderId || !content?.trim()) {
      return NextResponse.json({ error: "Xabar matni bo'sh" }, { status: 400 });
    }

    const booking = await prisma.bookingRequest.findUnique({
      where: { id },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Buyurtma topilmadi" },
        { status: 404 }
      );
    }

    if (senderId !== booking.guestId && senderId !== booking.hostUserId) {
      return NextResponse.json(
        { error: "Ushbu chatga xabar yuborish huquqingiz yo'q" },
        { status: 403 }
      );
    }

    if (booking.status === "OPEN" || booking.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Ushbu holatdagi buyurtmada chat faol emas" },
        { status: 400 }
      );
    }

    const message = await prisma.message.create({
      data: {
        bookingId: id,
        senderId,
        content: content.trim(),
      },
      include: { sender: { select: SAFE_USER_SELECT } },
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Xabar yuborishda xatolik" },
      { status: 500 }
    );
  }
}
