# Qolgan vazifalar (frontend)

Holat: 2026-11-29. Frontend mock adapter (`src/lib/api/mock.ts`) bilan ishlaydi; backend `docs/API_CONTRACT.md` bo'yicha ulanadi.

## Qilingan
- Brend: Meezbon.uz, Feruza rang palitrasi, navbarda faqat yozuvli logo.
- Ochiq so'rov oqimi: mehmon shahar, til va istaklarni yozadi → shahar mezbonlariga xabar → mezbon ariza beradi → mehmon arizachilarni (talabga moslar birinchi, keyin reyting topi) ko'rib tanlaydi.
- Narx hamma mezbon uchun bir xil; tur faqat piyoda (mashina yo'q).
- Tanlangan tugmalarda oq matn; ro'yxatdan o'tishda o'z tilidagi "Rasm tanlash" tugmasi.

## Qolgan
1. **Mezbon profil muharriri** (`src/app/host/page.tsx`, `ProfileEditor`): rasm, tillar va daraja, gender, F.I.SH o'zgartirish yo'q. Mehmon arizachini shular bo'yicha tanlaydi.
2. **Mehmon profili**: mehmon uchun profil sahifasi yo'q (ism, rasm, tillar, telefon). Masalan `/profile`.
3. **Ko'p arizali holat**: bitta so'rovga 3+ ariza kelganda "Top" belgilari va saralashni brauzerda ko'rish (demo bazada har shaharda 1–2 mezbon bor).
4. **Eski sahifalar**: `/cities`, `/cities/[slug]`, `/reviews` hali yangi dizaynga o'tmagan.
5. **Landing animatsiyalari**: foydalanuvchi keyinroq qilishni aytgan.
6. **Backend ulanishi**: sherik backendni tayyorlagach `NEXT_PUBLIC_API_MODE=http` bilan `src/lib/api/http.ts` orqali sinash.
