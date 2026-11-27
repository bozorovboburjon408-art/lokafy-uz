import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/sanitize";

export async function GET() {
  try {
    const [categories, hosts] = await Promise.all([
      prisma.category.findMany({ orderBy: { nameUz: "asc" } }),
      prisma.hostProfile.findMany({
        where: { isVerified: true },
        include: {
          user: { select: SAFE_USER_SELECT },
          languages: true,
          categories: { include: { category: true } },
          reviews: {
            include: { guest: { select: SAFE_USER_SELECT } },
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
        orderBy: [{ ratingAvg: "desc" }, { reviewsCount: "desc" }],
      }),
    ]);

    return NextResponse.json({ categories, hosts });
  } catch (error) {
    console.error("Bootstrap error:", error);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
