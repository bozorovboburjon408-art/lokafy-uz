import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.bookingCategory.deleteMany();
  await prisma.bookingRequest.deleteMany();
  await prisma.hostLanguage.deleteMany();
  await prisma.hostCategory.deleteMany();
  await prisma.hostProfile.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const categoriesData = [
    { slug: "architecture", nameUz: "Arxitektura va tarixiy obidalar", nameEn: "Architecture", icon: "architecture" },
    { slug: "parks", nameUz: "Bog‘lar va sayr hududlari", nameEn: "Parks & Walks", icon: "parks" },
    { slug: "museums", nameUz: "Muzeylar va hunarmandchilik", nameEn: "Museums & Crafts", icon: "museums" },
    { slug: "food", nameUz: "Milliy oshxona va gastronomiya", nameEn: "Gastronomy", icon: "food" },
    { slug: "mosques", nameUz: "Masjidlar va muqaddas qadamjolar", nameEn: "Mosques & Shrines", icon: "mosques" },
    { slug: "suburb", nameUz: "Tog‘lar va shahar atrofi", nameEn: "Mountains & Suburbs", icon: "suburb" },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created.id;
  }

  const liam = await prisma.user.create({
    data: {
      id: "guest-liam",
      role: "GUEST",
      firstName: "Liam",
      lastName: "Carter",
      fullName: "Liam Carter",
      email: "liam@example.com",
      passwordHash: "lokafy123",
      country: "Buyuk Britaniya",
      avatarUrl: null,
      avatarColor: "#0aa6bf",
      preferredLang: "en",
    },
  });

  const sophie = await prisma.user.create({
    data: {
      id: "guest-sophie",
      role: "GUEST",
      firstName: "Sophie",
      lastName: "Dubois",
      fullName: "Sophie Dubois",
      email: "sophie@example.com",
      passwordHash: "lokafy123",
      country: "Fransiya",
      avatarUrl: null,
      avatarColor: "#ed327d",
      preferredLang: "fr",
    },
  });

  const hostsSeed = [
    {
      userId: "host-aziza",
      firstName: "Aziza",
      lastName: "Karimova",
      fullName: "Aziza Karimova",
      email: "aziza@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-aziza.webp",
      avatarColor: "#0aa6bf",
      city: "Toshkent",
      tagline: "Toshkent metropoliteni, «Oʻzbekiston» mehmonxonasi va Seoul Mun qirg‘og‘i",
      bio: "Toshkentda tug‘ilib o‘sganman. Sayyohlarga bekatlari san'at asaridek bezatilgan Toshkent metropoliteni, Shayx Abulqosimxon hunarmandchilik madrasasi, Knyaz Romanov saroyi atrofi va kechki Seoul Mun gastronomik qirg‘og‘ini yaqin do‘st sifatida ko‘rsataman.",
      hourlyRateUsd: 15,
      ratingAvg: 4.95,
      reviewsCount: 28,
      responseMins: 5,
      telegramHandle: "@aziza_local",
      categories: ["architecture", "museums", "food", "parks"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
        { langCode: "ko", langName: "한국어", level: "Conversational" },
      ],
    },
    {
      userId: "host-sardor",
      firstName: "Sardor",
      lastName: "Rahimov",
      fullName: "Sardor Rahimov",
      email: "sardor@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-sardor.webp",
      avatarColor: "#098497",
      city: "Samarqand",
      tagline: "Registon maydoni, Shohizinda ansambli va «Boqiy shahar»",
      bio: "Samarqandning eng yorqin maskanlari — Registon maydoni, Shohizinda maqbaralar ansambli, Go‘ri Amir, Bibi-Xonim masjidi atrofidagi qadimiy guzarlar hamda kechki «Boqiy shahar» majmuasini yodlangan ma'ruzalarsiz, samimiy suhbat bilan tanishtiraman.",
      hourlyRateUsd: 18,
      ratingAvg: 5.0,
      reviewsCount: 41,
      responseMins: 8,
      telegramHandle: "@sardor_sam",
      categories: ["architecture", "mosques", "food"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
        { langCode: "fr", langName: "Français", level: "Fluent" },
      ],
    },
    {
      userId: "host-madina",
      firstName: "Madina",
      lastName: "Usmonova",
      fullName: "Madina Usmonova",
      email: "madina@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-madina.webp",
      avatarColor: "#ed327d",
      city: "Buxoro",
      tagline: "Ark qal'asi, Shuxov minorasi va Sitorai Mohi-Xosa qarorgohi",
      bio: "Ota-bobolarim Eski Buxoroda yashab kelishgan. Men bilan ulkan Ark qal'asi, Shuxov minorasi, Sitorai Mohi-Xosa amirlik yozgi qarorgohi va qadimiy hunarmandlar ko‘chalarini haqiqiy buxorolik hamroh bilan kashf etasiz.",
      hourlyRateUsd: 16,
      ratingAvg: 4.92,
      reviewsCount: 34,
      responseMins: 7,
      telegramHandle: "@madina_bukhara",
      categories: ["architecture", "museums", "mosques", "food"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
        { langCode: "de", langName: "Deutsch", level: "Fluent" },
      ],
    },
    {
      userId: "host-dilshod",
      firstName: "Dilshod",
      lastName: "Toshmatov",
      fullName: "Dilshod Toshmatov",
      email: "dilshod@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-dilshod.webp",
      avatarColor: "#3cba94",
      city: "Toshkent togʻlari",
      tagline: "So‘qoq o‘rmoni, Parkent tog‘lari va «Quyosh instituti»",
      bio: "Shahar shovqinidan chiqib, tog‘ tizmalari orasidagi So‘qoq o‘rmonida sayr qilishni va Parkentdagi g‘ayrioddiy «Quyosh instituti» inshootini ko‘rishni istagan sayyohlarga do‘stona hamrohlik qilaman.",
      hourlyRateUsd: 17,
      ratingAvg: 4.88,
      reviewsCount: 22,
      responseMins: 6,
      telegramHandle: "@dilshod_tash",
      categories: ["suburb", "parks", "architecture", "food"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
        { langCode: "zh", langName: "中文", level: "Conversational" },
      ],
    },
    {
      userId: "host-berdaq",
      firstName: "Berdaq",
      lastName: "Qurbanov",
      fullName: "Berdaq Qurbanov",
      email: "berdaq@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-berdaq.webp",
      avatarColor: "#0aa6bf",
      city: "Nukus va Moʻynoq",
      tagline: "Savitskiy nomidagi san'at muzeyi va Mo‘ynoq kemalar qabristoni",
      bio: "Qoraqalpog‘istonning noyob madaniyati — Nukusdagi dunyoga mashhur I. V. Savitskiy san'at muzeyi kolleksiyasi hamda Mo‘ynoqdagi kemalar qabristoni va Orol tarixi bilan yaqindan tanishtiraman.",
      hourlyRateUsd: 16,
      ratingAvg: 4.96,
      reviewsCount: 19,
      responseMins: 10,
      telegramHandle: "@berdaq_nukus",
      categories: ["museums", "suburb", "architecture"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
      ],
    },
    {
      userId: "host-nodira",
      firstName: "Nodira",
      lastName: "Sattorova",
      fullName: "Nodira Sattorova",
      email: "nodira@lokafy.uz",
      avatarUrl: "/images/loca/hosts/host-nodira.webp",
      avatarColor: "#ed327d",
      city: "Namangan",
      tagline: "Namangan bog‘lari, «Afsonalar vodiysi» va Farg‘ona vodiysi taomlari",
      bio: "Gullar shahri Namanganga xush kelibsiz! Mehmonlarga «Afsonalar vodiysi» majmuasi, vodiy hunarmandchiligi, mahalliy bozorlar va haqiqiy Namangan oshxonasini do‘stona muhitda ko‘rsataman.",
      hourlyRateUsd: 14,
      ratingAvg: 4.9,
      reviewsCount: 15,
      responseMins: 9,
      telegramHandle: "@nodira_namangan",
      categories: ["parks", "food", "museums"],
      languages: [
        { langCode: "uz", langName: "O'zbek", level: "Native" },
        { langCode: "ru", langName: "Русский", level: "Fluent" },
        { langCode: "en", langName: "English", level: "Fluent" },
      ],
    },
  ];

  for (const h of hostsSeed) {
    const user = await prisma.user.create({
      data: {
        id: h.userId,
        role: "HOST",
        firstName: h.firstName,
        lastName: h.lastName,
        fullName: h.fullName,
        email: h.email,
        passwordHash: "lokafy123",
        country: "O'zbekiston",
        avatarUrl: h.avatarUrl,
        avatarColor: h.avatarColor,
        preferredLang: "uz",
      },
    });

    const profile = await prisma.hostProfile.create({
      data: {
        userId: user.id,
        city: h.city,
        tagline: h.tagline,
        bio: h.bio,
        hourlyRateUsd: h.hourlyRateUsd,
        isVerified: true,
        kycStatus: "APPROVED",
        selfEmployed: true,
        ratingAvg: h.ratingAvg,
        reviewsCount: h.reviewsCount,
        responseMins: h.responseMins,
        telegramHandle: h.telegramHandle,
      },
    });

    for (const catSlug of h.categories) {
      await prisma.hostCategory.create({
        data: {
          hostProfileId: profile.id,
          categoryId: categoryMap[catSlug],
        },
      });
    }

    for (const lang of h.languages) {
      await prisma.hostLanguage.create({
        data: {
          hostProfileId: profile.id,
          langCode: lang.langCode,
          langName: lang.langName,
          level: lang.level,
        },
      });
    }
  }

  // Open Broadcast request in Toshkent
  const broadcastBooking = await prisma.bookingRequest.create({
    data: {
      id: "booking-broadcast-demo",
      guestId: sophie.id,
      hostUserId: null,
      type: "BROADCAST",
      city: "Toshkent",
      startDate: "2026-11-29",
      startTime: "10:00",
      durationHours: 3,
      groupSize: 2,
      languageCode: "en",
      notes: "Toshkent metropoliteni bekatlari, «Oʻzbekiston» mehmonxonasi atrofi va Seoul Mun qirg‘og‘ini mahalliy do‘st bilan aylanishni xohlaymiz.",
      totalPriceUsd: 48,
      platformFeeUsd: 10,
      hostPayoutUsd: 38,
      status: "OPEN",
      escrowStatus: "UNPAID",
      categories: {
        create: [
          { categoryId: categoryMap["architecture"] },
          { categoryId: categoryMap["food"] },
        ],
      },
    },
  });

  await prisma.notification.create({
    data: {
      userId: "host-aziza",
      bookingId: broadcastBooking.id,
      type: "BROADCAST_NEW",
      title: "Yangi ochiq so'rov (Toshkent) — $38 ulush",
      body: "Sophie Dubois (2 kishi, 3 soat) Toshkent metropoliteni va Seoul Mun sayri uchun Lokafyer qidirmoqda.",
    },
  });

  // Confirmed Direct Booking in Samarqand
  const confirmedBooking = await prisma.bookingRequest.create({
    data: {
      id: "booking-confirmed-demo",
      guestId: liam.id,
      hostUserId: "host-sardor",
      type: "DIRECT",
      city: "Samarqand",
      startDate: "2026-11-28",
      startTime: "15:00",
      durationHours: 4,
      groupSize: 1,
      languageCode: "en",
      notes: "Registon maydoni, Shohizinda ansambli va Ulug‘bek rasadxonasini mahalliy inson bilan ko‘rmoqchiman.",
      totalPriceUsd: 72,
      platformFeeUsd: 14,
      hostPayoutUsd: 58,
      status: "CONFIRMED",
      paymentMethod: "VISA_MC",
      escrowStatus: "HELD_ESCROW",
      categories: {
        create: [
          { categoryId: categoryMap["architecture"] },
          { categoryId: categoryMap["mosques"] },
        ],
      },
    },
  });

  await prisma.message.createMany({
    data: [
      {
        bookingId: confirmedBooking.id,
        senderId: liam.id,
        content: "Hi Sardor! Excited to see Shohizinda and Registan tomorrow. Where should we meet?",
      },
      {
        bookingId: confirmedBooking.id,
        senderId: "host-sardor",
        content: "Salom Liam! Soat 15:00 da Bibi-Xonim jome masjidi oldida ko'rishamiz va Shohizindaga piyoda o'tamiz.",
      },
    ],
  });

  console.log("Seeded lokafy.uz with 6 cities, 6 Lokafyers, and clean Uzbek data!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
