import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/sanitize";

const LANG_LABELS: Record<string, string> = {
  en: "English",
  ru: "Русский",
  uz: "O'zbek",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
  ko: "한국어",
  ja: "日本語",
  es: "Español",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      role = "GUEST", // GUEST | HOST
      firstName = "",
      lastName = "",
      email = "",
      password = "",
      hearAboutUs = "",
      city = "Toshkent",
      tagline = "",
      bio = "",
      hourlyRateUsd = 15,
      languages = ["en", "ru", "uz"],
      categoryIds = [],
    } = body;

    const cleanEmail = email.trim().toLowerCase();
    if (!firstName.trim() || !lastName.trim() || !cleanEmail || !password) {
      return NextResponse.json(
        { error: "Barcha majburiy maydonlarni to'ldiring" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (exists) {
      return NextResponse.json(
        { error: "Ushbu email bilan hisob allaqachon ro'yxatdan o'tgan" },
        { status: 409 }
      );
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`;

    const user = await prisma.user.create({
      data: {
        role,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        fullName,
        email: cleanEmail,
        passwordHash: password,
        hearAboutUs,
        country: role === "HOST" ? "O'zbekiston" : undefined,
        avatarColor: "#0aa6bf",
      },
    });

    if (role === "HOST") {
      await prisma.hostProfile.create({
        data: {
          userId: user.id,
          city,
          tagline: tagline || `${city} bo'ylab do'stona mahalliy sayrlar`,
          bio:
            bio ||
            `Salom! Men ${fullName}, ${city} shahrida yashayman va mehmonlarga shahrimizni do'st sifatida ko'rsataman.`,
          hourlyRateUsd: Number(hourlyRateUsd) || 15,
          isVerified: true,
          kycStatus: "APPROVED",
          selfEmployed: true,
          ratingAvg: 5.0,
          reviewsCount: 0,
          responseMins: 8,
          categories: {
            create: (categoryIds as string[]).map((categoryId) => ({
              categoryId,
            })),
          },
          languages: {
            create: (languages as string[]).map((code) => ({
              langCode: code,
              langName: LANG_LABELS[code] || code.toUpperCase(),
              level: code === "uz" ? "Native" : "Fluent",
            })),
          },
        },
      });
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { ...SAFE_USER_SELECT, hostProfile: true },
    });

    return NextResponse.json({ user: fullUser });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Ro'yxatdan o'tishda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
