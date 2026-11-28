# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two equal audiences:
- **Foreign travelers** (EN/RU), often first-time visitors to Uzbekistan, who want to see a city with a local person instead of a scripted group tour.
- **Domestic travelers** (UZ), traveling between Uzbek cities, who want a local's view of a city that is not their own.

A third side: **Lokafyers** (local hosts) who apply, receive requests and accept bookings in the dashboard.

## Product Purpose
Lokafy.uz connects travelers with local residents ("Lokafyers") in Uzbek cities for private, personalized walks shaped around the traveler's schedule and interests. Success: a traveler finds a city, picks a host (or posts an open request), and books.

## Positioning
Not a tour agency and not a scripted excursion: a specific local person walks you through their own city. Two booking mechanisms:
- **Direct booking:** pick a specific Lokafyer and send them a request.
- **Broadcast request:** post city, date, time and interests; every matching host is notified and the first to accept takes it.

## Operating Context
Cities: Tashkent, Samarkand, Bukhara, Nukus & Mo'ynoq, Tashkent mountains (Chorvoq, Chimyon, So'qoq), Namangan. Hosts list languages, hourly rate ($/hour), interests. Booking states: PENDING, ACCEPTED, COMPLETED; in-booking chat; notifications.

## Capabilities and Constraints
- Next.js 16 (App Router), React 19, Tailwind v4, Prisma + SQLite, lucide-react icons.
- Trilingual UI (uz / en / ru) via `src/lib/i18n.ts` + `LanguageContext`; every visible string must exist in all three languages. Cyrillic must render.
- Routes and their slugs stay: `/`, `/cities`, `/cities/[slug]`, `/booking`, `/pricing`, `/reviews`, `/dashboard`, `/auth/login`, `/auth/register`.

## Brand Commitments
- Name: Meezbon.uz (renamed from Lokafy.uz on 2026-11-29); hosts are called mezbon / host / хозяин.
- The current teal + pink look follows lokafy.com and is **not** a commitment; a full visual replacement is approved (2026-11-28).

## Evidence on Hand
- Real host portraits: `public/images/loca/hosts/*.webp` (Aziza, Berdaq, Dilshod, Madina, Nodira, Sardor).
- City and landmark photography: `public/images/loca/*.webp`.
- **Absent:** press coverage and traveler testimonials. The "Biz haqimizda yozishmoqda" logo wall and testimonial carousel are placeholders and are removed from the homepage until real ones exist. Do not fabricate press, reviews, ratings, traveler counts or other proof.

## Product Principles
1. A person, not a package: every surface leads with real hosts and real places.
2. Two ways in, both obvious: direct choice and open request.
3. Equal in three languages; no language is a translation afterthought.
4. Honest proof only.
