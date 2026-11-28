# Meezbon.uz — Frontend ↔ Backend API kontrakti

Bu hujjat frontend kutayotgan API'ni tavsiflaydi. Manba: TZ "Mahalliy mezbon platformasi — loyiha tavsifi" (2026-11-28).

- **Ma'lumot turlari:** `src/lib/api/types.ts` da. Har bir javob shu turlarga aynan mos bo'lishi kerak.
- **Biznes qoidalari:** narx va bron qoidalari `src/lib/pricing.ts` va `src/lib/booking-rules.ts` da sof funksiya sifatida yozilgan. Backend xuddi shu natijani berishi kerak: frontend ularni faqat oldindan ko'rsatish uchun ishlatadi, haqiqiy hisob backend'da.
- **Namunaviy implementatsiya:** frontend hozir `src/lib/api/mock.ts` bilan ishlaydi. U kontraktning ishlaydigan namunasi; har bir endpoint qanday holatlarni qaytarishi shu yerda ko'rinadi.

## Ulanish

```
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_URL=https://api.lokafy.uz
```

- **Format:** JSON. Vaqtlar ISO 8601 da. Tur sanasi va vaqti Asia/Tashkent (UTC+5) bo'yicha `date: "YYYY-MM-DD"`, `startTime: "HH:mm"` ko'rinishida.
- **Avtorizatsiya:** `Authorization: Bearer <session.token>`.
- **Xatolar:** `{ "code": "too_many_active_requests", "message": "..." }` va mos HTTP status. Frontend `code` bo'yicha tarjima qiladi (ro'yxat pastda). 401 qaytsa, frontend sessiyani o'chiradi.
- **Pul:** USD'da, 2 xonagacha kasr. So'm = USD × 12 000 (`USD_TO_UZS`).

**Tur turi:** hozircha faqat piyoda sayr (mashina yo'q). `TourType`, `priceFactor`, `includedExtrasUsd` va `extrasUsd` maydonlari olib tashlandi.

## Endpointlar

### Auth
| Method | Path | Body | Javob |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ session: Session }` |
| POST | `/auth/register` | `RegisterInput` (`role: "guest" \| "host"`) | `{ session: Session }` |
| GET | `/auth/me` | — | `Me` = `{ session, guest? , host?: HostPrivate }` |
| POST | `/auth/logout` | — | 204 |

**Ro'yxatdan o'tish maydonlari (TZ):**
- **Mezbon:** F.I.SH, telefon, rasm, tug'ilgan yil, gender, tillar va daraja, ijtimoiy tarmoqlar, tavsif, viloyat/shahar. Bularning hammasi majburiy, faqat ijtimoiy tarmoqlar ixtiyoriy.
- **Mehmon:** majburiy maydonlar ism va gender. Telefon, rasm va tug'ilgan yil ixtiyoriy. Tillardan ona tili va bitta qo'shimcha til.
- **Yangi mezbon:** `verification: "pending"` holatida yaratiladi va tekshiruvdan o'tmaguncha qidiruvda chiqmaydi.

### Katalog (ochiq)
| Method | Path | Izoh |
|---|---|---|
| GET | `/hosts?city&language&gender&activeNow&sort` | `Host[]`, faqat `verified`. `sort`: `recommended \| rating \| response` |
| GET | `/hosts/:id` | `Host` (telefon yo'q) |
| GET | `/hosts/:id/reviews` | `Review[]` |

### So'rovlar va arizalar

**Oqim:**
1. Mehmon ochiq so'rov yuboradi: shahar, til, nima qilmoqchi ekani (`wishes`), ixtiyoriy mezbon jinsi, sana/vaqt, guruh.
2. Shu shahardagi barcha `verified` mezbonlarga `request_new` bildirishnomasi boradi.
3. Vaqti to'g'ri kelgan mezbon ariza (`Application`) beradi. Mehmonga `application_new` boradi.
4. Mehmon arizachilarning profilini o'qib, bittasini tanlaydi (approve). So'rov `confirmed` bo'ladi.

| Method | Path | Kim | Izoh |
|---|---|---|---|
| POST | `/requests` | mehmon | `CreateRequestInput` (`hostId` yo'q) → `TourRequest` (`status: "pending"`, `payment: "none"`, `applicationsCount: 0`) |
| GET | `/requests` | ikkalasi | Mehmon: o'zi yuborgan. Mezbon: faqat o'zi tanlangan so'rovlar (ochiqlari `/host/me/open-requests` da) |
| GET | `/requests/:id` | ishtirokchi | `TourRequest`. `hostId/hostName/hostPhotoUrl` tanlangandan keyin to'ladi. `contacts` faqat `confirmed` va keyin |
| GET | `/requests/:id/applications` | ikkalasi | Mehmon: barcha arizalar (`withdrawn` dan tashqari), `host` ochiq profil bilan. Mezbon: faqat o'z arizasi |
| POST | `/requests/:id/applications` | mezbon | `{ message? }` → `Application`. Faqat o'z shahri, `pending` so'rov, `respondBy` dan oldin, bir marta |
| DELETE | `/requests/:id/applications/mine` | mezbon | Arizani qaytarib olish (`withdrawn`), 204 |
| POST | `/requests/:id/applications/:applicationId/approve` | mehmon | → `TourRequest` (`confirmed`, `payment: "captured"`, `contacts` ochiq). Boshqa arizalar `declined` |
| GET | `/requests/:id/similar-hosts` | mehmon | Muddati o'tgan so'rov uchun shu shahar mezbonlari |
| POST | `/requests/:id/cancel` | mehmon | `pending`: to'lov yo'q, arizalar `declined`. `confirmed`: bekor qilish qoidalari bo'yicha refund |
| POST | `/requests/:id/complete` | mehmon | Tur tugaganini tasdiqlaydi, payout darhol |
| POST | `/requests/:id/review` | mehmon | `{ rating: 1–5, text }`, faqat `completed` holatida |
| POST | `/requests/:id/tip` | mehmon | `{ usd }`, 100% mezbonga |
| POST | `/requests/:id/complaint` | mehmon | `{ text }` → `status: "disputed"`, `payment: "frozen"` |
| POST | `/requests/:id/host-cancel` | mezbon | 100% refund, reyting pasayadi |
| POST | `/requests/:id/guest-no-show` | mezbon | Tur boshlanganidan 30 daqiqa keyin; mezbon 70% oladi |

`POST /requests/:id/respond` endi yo'q: o'rniga ariza berish va mehmon tanlashi.

**`POST /requests` qoidalari (`booking-rules.ts`):**
- `city`, `language` majburiy, `wishes` kamida 3 belgi. Xato kodlari: `city_required`, `language_required`, `wishes_required`.
- Turgacha kamida 1 soat bo'lishi kerak. Aks holda `too_soon`, o'tib ketgan vaqt bo'lsa `in_past`.
- Bir sana uchun ko'pi bilan 3 ta `pending` so'rov bo'lishi mumkin, aks holda `too_many_active_requests`.
- Guruh: `adults ≥ 1`, `adults + children ≤ 6`. 3 yoshgacha bolalar (infants) chegaraga kirmaydi. Xato kodlari: `min_one_adult`, `max_group`.
- Shaharda mezbon bo'lmasa `no_hosts_in_city`; shoshilinch so'rovda hozir faol mezbon bo'lmasa `no_active_hosts_in_city`.
- Ariza qabul qilish muddati `respondBy` (`responseWindow()`) turgacha qolgan vaqtga bog'liq:

  | Turgacha | Ariza muddati | Kimga xabar boradi |
  |---|---|---|
  | 1–3 soat | 15 daqiqa | shahardagi faqat `isActiveNow` mezbonlarga |
  | 3–24 soat | 1 soat | shahardagi barcha mezbonlarga |
  | 1–3 kun | 3 soat | shahardagi barcha mezbonlarga |
  | 3 kundan ko'p | 12 soat | shahardagi barcha mezbonlarga |

  Muddat hech qachon qolgan vaqtning yarmidan oshmaydi. 12 soatlik muddatda taymer 23:00–08:00 orasida to'xtaydi.
- **Narx hamma mezbon uchun bir xil** (mezbonning alohida narxi yo'q). `quote()`: davomiylik, kattalar va bolalar soni, mavsum (bahor/kuz 1.15, qish 0.85). 70% `hostUsd`, 30% `platformUsd`. Arizadagi `price` so'rov narxiga teng.
- So'rov yaratilganda pul olinmaydi. Pul mehmon arizani tanlaganda yechiladi.

**Arizalarni saralash (`rankApplications()`):** mehmonning aniq talablariga (til, berilgan bo'lsa jins) mos kelganlar birinchi, keyin reyting, sharhlar soni, javob tezligi. Talab bo'lmasa bu oddiy reyting topi. Frontend ro'yxatni o'zi ham saralaydi, backend tartibi majburiy emas.

**Holatlar o'tishi:**
```
pending ──mehmon arizani tanladi──▶ confirmed ──tur tugadi + (mehmon tasdiqladi | 24 soat)──▶ completed (payout 70%)
   ├─respondBy o'tdi va ariza yo'q──▶ expired               │
   ├─tur boshlanishiga 1 soat qoldi, tanlanmadi──▶ expired   ├─mehmon bekor──▶ cancelled_by_guest
   └─mehmon bekor──▶ cancelled_by_guest (to'lovsiz)          ├─mezbon bekor──▶ cancelled_by_host
                                                            ├─mehmon kelmadi─▶ guest_no_show
                                                            └─shikoyat──────▶ disputed (payout to'xtaydi)
```
- **Backend'ning o'z vazifalari:** `pending → expired` va `confirmed → completed` (tur tugaganidan 24 soat keyin) o'tishlarini backend o'zi bajaradi (cron yoki job). `expired` bo'lganda kutayotgan arizalar `declined` bo'ladi.
- **Tanlashda:** pul yechiladi (`captured`), `contacts` ochiladi (mezbon telefoni, mehmon telefoni, mezbonning ijtimoiy tarmoqlari), tanlangan mezbonga `application_approved`, qolganlariga `application_declined`.

**Bekor qilish (`cancellationOutcome()`):**
| Holat | Mehmonga qaytadi | Mezbonga |
|---|---|---|
| Mehmon 24 soatdan oldin bekor qildi | 100% | — |
| Mehmon 24 soat ichida bekor qildi | 50% | 50% ning 70% i |
| Mehmon kelmadi (mezbon 30 daqiqa kutdi) | 0% | 70% |
| Mezbon bekor qildi yoki kelmadi | 100% | —, reyting pasayadi |
| Hech kim ariza bermadi yoki mezbon tanlanmadi | to'lov yo'q | — |

**To'lov hududi (`paymentRegion`):**
- `local`: Uzcard yoki Humo (Click, Payme, Uzum orqali).
- `foreign`: Visa, Mastercard, Apple Pay, Alipay+ (ATMOS yoki Click orqali). Narx USD'da ko'rinadi, yechish so'mda.
- `russia`: onlayn depozit, qolgani naqd mezbonga. 30% komissiya mezbonning ichki balansidan yechiladi (`HostEarnings.balanceUsd` manfiy bo'ladi).

### Chat
| Method | Path | Izoh |
|---|---|---|
| GET | `/requests/:id/messages` | `ChatMessage[]` |
| POST | `/requests/:id/messages` | `{ text }`. `confirmed` holatigacha telefon, @username va t.me/wa.me havolalari `•••` bilan yashiriladi |

`from: "system"` xabari `text: "confirmed"` bilan keladi. Frontend uni mahalliy tilga tarjima qiladi.

### Mezbon
| Method | Path | Izoh |
|---|---|---|
| PATCH | `/host/me/active` | `{ active }` → `HostPrivate` ("Hozir faolman") |
| GET | `/host/me/open-requests` | `OpenRequestForHost[]`: mezbon shahridagi `pending` so'rovlar (ariza muddati o'tmagan yoki o'zi ariza bergan). Har birida `hostPrice` (shu mezbon narxi), `speaksLanguage`, `myApplication?` |
| PATCH | `/host/me` | `HostProfileUpdate` → `HostPrivate` (bio, qiziqishlar, shahar, telefon, ijtimoiy tarmoqlar) |
| GET | `/host/me/earnings` | `HostEarnings`: escrowda, o'tkazilgan, ichki balans, choychaqa, payout'lar |

Karta raqamining o'zi saqlanmaydi: faqat token va niqoblangan raqam (`payoutCardMasked`). Platforma mezbonga to'lagan summadan 1% aylanma solig'ini o'zi to'laydi; bu frontend'da ko'rsatilmaydi.

### Bildirishnomalar
| Method | Path | Izoh |
|---|---|---|
| GET | `/notifications` | `AppNotification[]` (oxirgi 30 tasi). Frontend har 15 soniyada so'raydi |
| POST | `/notifications/read` | Hammasini o'qilgan deb belgilaydi |

`kind` qiymatlari: `request_new` (mezbon: shahringizda yangi so'rov), `application_new` (mehmon: mezbon ariza berdi), `application_approved` (mezbon: sizni tanlashdi), `application_declined` (mezbon: boshqasi tanlandi), `request_expired`, `request_cancelled`, `tour_completed`, `payout_released`. `request_confirmed` va `request_rejected` eski oqimdan qolgan, endi yuborilmaydi.

## Frontend tarjima qiladigan xato kodlari
`invalid_credentials`, `email_taken`, `unauthorized`, `forbidden`, `not_found`, `host_not_found`, `too_soon`, `in_past`, `min_one_adult`, `max_group`, `host_not_active_for_short_notice`, `too_many_active_requests`, `city_required`, `language_required`, `wishes_required`, `no_hosts_in_city`, `no_active_hosts_in_city`, `applications_closed`, `already_applied`, `not_open`, `application_not_available`, `not_pending`, `not_cancellable`, `not_confirmed`, `tour_not_finished`, `not_completed`, `wait_30_minutes`.

## Ochiq savollar (TZ'dan)
- **Soliq maqomi:** gidlik 2026-yildan o'zini o'zi band qilganlar ro'yxatida bormi yoki mezbon YTT bo'lishi kerakmi?
- **To'lov tizimi:** xalqaro kartalarni qo'llashi tekshirilishi kerak. Yangi oqimda hold kerak emas: pul mehmon mezbonni tanlaganda yechiladi.
- **Shikoyatlar:** ko'rib chiqish uchun admin paneli bu kontraktga kirmagan.
