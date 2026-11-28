# Meezbon.uz frontend (TZ bo'yicha MVP)

Manba: TZ "Mahalliy mezbon platformasi — loyiha tavsifi" (repo ildizidagi `.docx`). Backend bilan kontrakt: [API_CONTRACT.md](API_CONTRACT.md).

## Ishga tushirish

```
npm install
npm run dev
```

Standart holatda frontend **mock** rejimda ishlaydi. Barcha ma'lumot brauzerdagi `localStorage` da saqlanadi, backend kerak emas. Bu rejimda har bir sahifa pastida "Demo rejim" yozuvi chiqib turadi.

Demo hisoblar:
- **Mehmon:** `mehmon@demo.uz` / `demo1234`
- **Mezbon:** `aziza@demo.uz` / `demo1234`. Qolgan mezbonlar ham shu qolipda: `sardor@`, `madina@`, `dilshod@`, `berdaq@`, `nodira@demo.uz`, paroli bir xil.

Mock rejimda so'rov sahifasida **"Demo boshqaruv"** bloki bor. U orqali mezbon o'rniga tasdiqlash yoki rad etish, hamda vaqtni tur oxiriga surish mumkin. Shunday qilib butun oqimni bir kishi o'zi sinab chiqa oladi.

Mock ma'lumotlarni boshlang'ich holatga qaytarish uchun brauzer konsolida: `localStorage.removeItem("lokafy_mock_db_v1")`.

## Real backend'ga ulash

`.env.local`:
```
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_URL=https://api.lokafy.uz
```
Sahifalar faqat `src/lib/api` interfeysi (`LokafyApi`) bilan ishlaydi, shuning uchun ularning o'zida hech narsani o'zgartirish kerak emas.

## Sahifalar

| Route | Kim uchun | Nima bor |
|---|---|---|
| `/` | hamma | Landing |
| `/hosts` | hamma | Qidiruv: shahar, til, gender, "hozir faol", saralash. Filtrlar URL'da saqlanadi |
| `/hosts/[id]` | hamma | Profil: yosh, tillar va daraja, tur turi, narx jadvali, sharhlar. "Mezbon so'rash" tugmasi shu shahar bilan so'rov formasini ochadi |
| `/request/new?city=` | mehmon | Ochiq so'rov: shahar, til, istaklar, ixtiyoriy mezbon jinsi, sana/vaqt, guruh, to'lov usuli, narx (hamma mezbon uchun bir xil) |
| `/trips` | mehmon | O'z so'rovlari (faol va tarix), javob taymeri bilan |
| `/trips/[id]` | mehmon | So'rov sahifasi: bosqichlar, ariza taymeri, arizachilar (talabga moslar birinchi, keyin reyting bo'yicha top, tavsifni o'qish, Tanlash), kontaktlar (tasdiqlangach), bekor qilish (24 soat qoidasi), turni tasdiqlash, reyting, choychaqa, shikoyat, chat, o'xshash mezbonlar |
| `/host` | mezbon | Kabinet: "Hozir faolman", shahardagi ochiq so'rovlar lentasi (til mosligi, istaklar, daromad, ixtiyoriy xabar bilan Ariza berish / qaytarib olish), kelgusi turlar, mehmon kelmadi, bekor qilish, daromad (escrow, o'tkazilgan, choychaqa, ichki balans), profil tahriri (bio, qiziqishlar, shahar, telefon, tarmoqlar) |
| `/pricing` | hamma | Tariflar jadvali, kalkulyator, escrow, bekor qilish va javob muddati qoidalari |
| `/auth/login`, `/auth/register` | hamma | Mehmon va mezbon uchun alohida, TZ'dagi maydonlar bilan |
| `/booking`, `/dashboard` | — | Eski havolalar yangi sahifalarga yo'naltiriladi |

## Kod tuzilishi

- `src/lib/api/types.ts`: TZ asosidagi domen turlari.
- `src/lib/api/client.ts`: `LokafyApi` interfeysi.
- `src/lib/api/mock.ts`: mock backend.
- `src/lib/api/http.ts`: real backend uchun adapter.
- `src/lib/pricing.ts`: narx (`quote()`), 70/30 bo'linish, mavsum koeffitsiyenti; narx hamma mezbon uchun bir xil.
- `src/lib/booking-rules.ts`: javob muddati, 3 ta faol so'rov chegarasi, bekor qilish, payout vaqti (Asia/Tashkent).
- `src/lib/i18n-app.ts`: ilova ekranlari uchun uz/en/ru matnlar.
- `src/context/SessionContext.tsx`: sessiya va bildirishnomalar.
- `src/components/app/*`: AppShell, UI primitivlar, HostCard, RequestForm (ochiq so'rov), Applicants (arizachilar va tanlash), Chat, RequestSummary.

## Tekshirilgan
- **Narx va qoidalar:** TZ'dagi to'liq narx jadvali (30 ta qiymat), misol (84$ → 58.8$ / 25.2$), mavsum, choychaqa va extras, javob muddatlari (shu jumladan 23:00–08:00 pauzasi) va kech bekor qilish 42 ta tekshiruvdan o'tdi.
- **Brauzerdagi oqim (ochiq so'rov):** mehmon so'rov yuboradi → shahar mezbonlari lentasida ko'rinadi → mezbon ariza beradi → mehmon arizachilarni ko'rib tanlaydi → kontaktlar → tur → reyting va choychaqa → payout.
