import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        guest: { select: { fullName: true, country: true } },
        booking: { select: { city: true, startDate: true } },
        hostProfile: {
          include: {
            user: { select: { fullName: true, avatarUrl: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json(
      { error: "Sharhlarni yuklashda xatolik" },
      { status: 500 }
    );
  }
}
