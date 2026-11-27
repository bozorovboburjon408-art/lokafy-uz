import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT, stripPasswordHash } from "@/lib/sanitize";

export async function POST(req: NextRequest) {
  try {
    const { email, password, provider } = await req.json();

    // Social quick sign-in simulation (Google / Facebook)
    if (provider === "google" || provider === "facebook") {
      const guest = await prisma.user.findFirst({
        where: { role: "GUEST" },
        select: { ...SAFE_USER_SELECT, hostProfile: true },
      });
      return NextResponse.json({ user: guest });
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email va parolni kiriting" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { hostProfile: true },
    });

    if (!user || user.passwordHash !== password) {
      return NextResponse.json(
        { error: "Email yoki parol noto'g'ri" },
        { status: 401 }
      );
    }

    return NextResponse.json({ user: stripPasswordHash(user) });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Kirishda xatolik" }, { status: 500 });
  }
}
