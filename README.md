# Lokafy.uz — Oʻzbekistonda mahalliy aholi bilan shaxsiy sayrlar platformasi

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-blue?logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3748?logo=prisma)](https://www.prisma.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)

**Lokafy.uz** — an'anaviy rasmiy ekskursiyalar yoki qolipga tushgan turlardan xoli bo'lgan, sayyohlarni O'zbekiston shaharlaridagi samimiy mahalliy aholi (*Lokafyerlar*) bilan bog'lovchi zamonaviy veb-platforma. Loyiha [lokafy.com](https://lokafy.com) xalqaro konsepsiyasi asosida ishlab chiqilgan va O'zbekistonning boy madaniyati, shaharlari hamda turizm muhitiga to'liq moslashtirilgan.

---

## 🌟 Asosiy imkoniyatlar

1. **Ikki xil bron qilish mexanizmi:**
   - **Shaxsiy tanlov (Direct Booking):** Sayyoh o'ziga ma'qul bo'lgan aniq Lokafyerni (masalan, Aziza, Sardor, Madina) tanlaydi va to'g'ridan-to'g'ri unga so'rov yuboradi.
   - **Ochiq so'rov (Broadcast Request):** Sayyoh shahar, sana, soat va o'z qiziqishlarini (tarix, milliy taomlar, zamonaviy san'at va h.k.) ko'rsatib e'lon qoldiradi. Shu kategoriyaga mos barcha mahalliy mezbonlarga xabarnoma boradi va kim birinchi qabul qilsa, buyurtmani oladi.
2. **Haqiqiy mahalliy Lokafyerlar profillari:**
   - Har bir Lokafyerning tasdiqlangan fotosurati, gaplashadigan tillari, soatlik stavkasi ($/soat), qiziqish yo'nalishlari va boshqalar.
3. **To'liq ko'p tilli interfeys (i18n):**
   - O'zbekcha (`uz`), Inglizcha (`en`) va Ruscha (`ru`) tillari o'rtasida bir zumda, sahifa yangilanmasdan o'tish imkoniyati.
4. **Shahar yo'nalishlari:**
   - Toshkent, Samarqand, Buxoro, Nukus va Mo'ynoq, Toshkent tog'lari (Chorvoq, Chimyon, So'qoq), Namangan va boshqa hududlar.
5. **Shaxsiy kabinet (Dashboard):**
   - Sayyoh va mezbon uchun buyurtmalar ro'yxati, holatlar (`PENDING`, `ACCEPTED`, `COMPLETED`), ochiq bildirishnomalar va suhbat (chat).

---

## 🛠 Texnologiyalar to'plami (Tech Stack)

- **Framework:** [Next.js 16.4.6](https://nextjs.org/) (App Router, Turbopack)
- **Kutubxona:** [React 19.3.0](https://react.dev/)
- **Stillar:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Dasturlash tili:** [TypeScript 5.0+](https://www.typescriptlang.org/)
- **Ma'lumotlar bazasi va ORM:** [Prisma 6.0](https://www.prisma.io/) + SQLite (`prisma/dev.db`)
- **Ko'p tillilik:** Maxsus yengil `LanguageContext` + lug'at tizimi (`src/lib/i18n.ts`)

---

## 🚀 Loyihani klonlash va kompyuterda ishga tushirish (Setup Guide)

Ushbu qadamlar loyihani yangi noutbukda/sherigingiz kompyuterida noldan ishga tushirish uchun mo'ljallangan:

### 1. Repozitoriyani yuklab olish (Clone)
```bash
git clone <REPO_URL>
cd lokafy-uz
```

### 2. Kerakli paketlarni o'rnatish
```bash
npm install
```

### 3. Muhit o'zgaruvchilarini sozlash (.env)
Namuna fayldan `.env` nusxasini oling:
```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

### 4. Ma'lumotlar bazasini tayyorlash va seed qilish
Prisma orqali SQLite bazani yaratish va test ma'lumotlarini (shaharlar, Lokafyerlar, bronlar) yuklash:
```bash
# 1. Baza jadvallarini generatsiya qilish
npx prisma db push

# 2. Boshlang'ich ma'lumotlarni bazaga yozish (seed)
npx tsx prisma/seed.ts
```

### 5. Dasturni ishga tushirish
```bash
npm run dev
```

Brauzerda [http://localhost:3000](http://localhost:3000) manzilini oching.

---

## 📁 Loyiha tuzilishi (Folder Structure)

```text
lokafy-uz/
├── prisma/
│   ├── schema.prisma       # Ma'lumotlar bazasi modeli (User, HostProfile, Booking, Category, Review)
│   └── seed.ts             # 6 ta shahar, 6 ta Lokafyer va dastlabki buyurtmalar seed skripti
├── public/
│   └── images/             # Mahalliy optimallangan rasmlar (shaharlar, Lokafyer portretlari)
│       └── loca/
│           ├── hosts/      # Lokafyerlarning haqiqiy sifatli portret fotosuratlari (.webp)
│           └── ...         # Shahar va diqqatga sazovor joylar suratlari (.webp)
├── src/
│   ├── app/                # Next.js App Router sahifalari va API yo'llari
│   │   ├── api/            # Backend REST API endpointlari (auth, bookings, bootstrap, reviews)
│   │   ├── auth/           # Kirish va ro'yxatdan o'tish sahifalari
│   │   ├── booking/        # Bron qilish (Direct & Broadcast) sahifasi
│   │   ├── cities/         # Shaharlar va ularning alohida sahifalari ([slug])
│   │   ├── dashboard/      # Foydalanuvchi va mezbon shaxsiy kabineti
│   │   ├── pricing/        # Narxlar va shartlar sahifasi
│   │   ├── reviews/        # Sharhlar sahifasi
│   │   ├── layout.tsx      # Asosiy layout (LanguageProvider)
│   │   └── page.tsx        # Bosh sahifa (Hero, Shaharlar, Lokafyerlar, Nega biz, Fikrlar)
│   ├── components/         # Qayta ishlatiluvchi UI komponentlar (Navbar, Footer, CityClient)
│   ├── context/            # LanguageContext (uz, en, ru konteksti)
│   ├── lib/                # Yordamchi kutubxonalar (db.ts, i18n.ts, sanitize.ts)
│   └── types/              # TypeScript interfeyslari
├── .env.example            # Muhit o'zgaruvchilari namunasi
└── package.json
```

---

## 🧪 Sinov va tekshiruv buyruqlari

```bash
# TypeScript xatolarini tekshirish
npx tsc --noEmit

# ESLint qoidalarini tekshirish
npm run lint

# Production build qilish
npm run build
```

---

## 👥 Hamkorlik (Git Workflow)

1. Yangi funksional qo'shishdan oldin asosiy tarmoqni yangilang:
   ```bash
   git pull origin master
   ```
2. Yangi tarmoq (branch) ochib ishlang:
   ```bash
   git checkout -b feature/yangi-imkoniyat
   ```
3. O'zgarishlarni commit qilib yuboring:
   ```bash
   git add .
   git commit -m "feat: yangi imkoniyat tavsifi"
   git push origin feature/yangi-imkoniyat
   ```

---

## 📄 Litsenziya
Ushbu loyiha maxsus **Lokafy.uz** uchun ishlab chiqilgan.
