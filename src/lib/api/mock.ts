"use client";

/**
 * In-browser mock backend. Everything lives in localStorage so the whole MVP
 * flow can be built and demoed before the real backend exists:
 * guest posts an open request (city, language, wishes) → every host in that
 * city is notified → hosts apply → guest approves one → tour → payout → review.
 * Data here is sample data.
 */
import { ApiError, type LokafyApi, type Me } from "./client";
import type {
  AppNotification,
  Application,
  ChatMessage,
  CreateRequestInput,
  Guest,
  Host,
  HostEarnings,
  HostPrivate,
  HostProfileUpdate,
  HostSearchFilters,
  OpenRequestForHost,
  RegisterInput,
  Review,
  Session,
  TourRequest,
} from "./types";
import { quote, validateParty } from "@/lib/pricing";
import {
  canSendAnotherRequest,
  cancellationOutcome,
  rankApplications,
  guestCancellationCase,
  payoutAt,
  responseWindow,
  tourEnd,
  tourStart,
} from "@/lib/booking-rules";

interface Account {
  email: string;
  password: string;
  role: "guest" | "host";
  userId: string;
}

interface StoredApplication {
  id: string;
  requestId: string;
  hostId: string;
  message?: string;
  price: TourRequest["price"];
  status: Application["status"];
  createdAt: string;
}

interface Db {
  version: 3;
  accounts: Account[];
  hosts: HostPrivate[];
  guests: Guest[];
  requests: TourRequest[];
  applications: StoredApplication[];
  messages: ChatMessage[];
  reviews: Review[];
  notifications: (AppNotification & { userId: string })[];
  payouts: { id: string; hostId: string; requestId: string; amountUsd: number; at: string }[];
  /** Commission owed by hosts for Russian guests who paid the rest in cash. */
  balanceDebits: { hostId: string; amountUsd: number }[];
}

const DB_KEY = "lokafy_mock_db_v3";
const SESSION_KEY = "lokafy_session_v1";
const NOW = () => new Date();
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

function seed(): Db {
  const h = (
    id: string,
    firstName: string,
    lastName: string,
    patronymic: string,
    gender: "male" | "female",
    birthYear: number,
    city: string,
    region: string,
    languages: HostPrivate["languages"],
    bio: string,
    interests: string[],
    rating: number,
    reviewsCount: number,
    responseMinutes: number,
    isActiveNow: boolean,
    telegram: string
  ): HostPrivate => ({
    id,
    firstName,
    lastName,
    patronymic,
    photoUrl: `/images/loca/hosts/${id}.webp`,
    birthYear,
    gender,
    languages,
    socials: { telegram, instagram: telegram.replace("@", "") },
    bio,
    interests,
    region,
    city,
    verification: "verified",
    rating,
    reviewsCount,
    responseMinutes,
    isActiveNow,
    phone: "+998 90 000 00 00",
    payoutCardMasked: "8600 •••• •••• 4412",
  });

  const hosts: HostPrivate[] = [
    h("host-aziza", "Aziza", "Karimova", "Rustamovna", "female", 1999, "tashkent", "Toshkent shahri",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "fluent" }, { code: "ko", level: "intermediate" }],
      "Toshkentda tugʻilib oʻsganman. Bekatlari bezatilgan metro, Abulqosimxon madrasasidagi hunarmandlar va kechki Seoul Mun qirgʻogʻini doʻst sifatida koʻrsataman.",
      ["arxitektura", "metro", "ovqat"], 4.95, 28, 5, true, "@aziza_local"),
    h("host-sardor", "Sardor", "Rahimov", "Akmalovich", "male", 1996, "samarkand", "Samarqand viloyati",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "fluent" }, { code: "fr", level: "fluent" }],
      "Registon, Shohizinda va Bibixonim atrofidagi eski guzarlarni yodlangan matnsiz, suhbat bilan tanishtiraman.",
      ["tarix", "arxitektura", "non"], 5, 41, 8, true, "@sardor_sam"),
    h("host-madina", "Madina", "Usmonova", "Baxtiyorovna", "female", 2001, "bukhara", "Buxoro viloyati",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "fluent" }, { code: "de", level: "fluent" }],
      "Oilam Eski Buxoroda yashaydi. Ark, Sitorai Mohi-Xosa va hunarmandlar koʻchalarini buxorolik sifatida koʻrsataman.",
      ["hunarmandchilik", "tarix", "choy"], 4.92, 34, 7, false, "@madina_bukhara"),
    h("host-dilshod", "Dilshod", "Toshmatov", "Erkinovich", "male", 1994, "tashkent", "Toshkent shahri",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "fluent" }, { code: "zh", level: "basic" }],
      "Chorsu bozori, sovet modernizmi va shahar atrofidagi togʻ yoʻllari. Piyoda yurishni yaxshi koʻraman.",
      ["bozor", "modernizm", "togʻ"], 4.88, 22, 6, false, "@dilshod_tash"),
    h("host-berdaq", "Berdaq", "Qurbanov", "Tursinbaevich", "male", 1997, "nukus", "Qoraqalpogʻiston",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "intermediate" }],
      "Savitskiy muzeyi kolleksiyasi va Orol tarixi. Qoraqalpoq madaniyatini ichidan koʻrsataman.",
      ["san'at", "muzey", "Orol"], 4.96, 19, 10, true, "@berdaq_nukus"),
    h("host-nodira", "Nodira", "Sattorova", "Ilhomovna", "female", 2002, "namangan", "Namangan viloyati",
      [{ code: "uz", level: "native" }, { code: "ru", level: "fluent" }, { code: "en", level: "intermediate" }],
      "Namangan bogʻlari, vodiy bozorlari va uyda tayyorlanadigan taomlar. Talabaman, mehmon kutishni yaxshi koʻraman.",
      ["bogʻlar", "ovqat", "bozor"], 4.9, 15, 9, false, "@nodira_namangan"),
  ];

  const guests: Guest[] = [
    { id: "guest-demo", name: "Emma", gender: "female", nativeLanguage: "en", extraLanguage: "fr", phone: "+44 7700 900123" },
  ];

  const accounts: Account[] = [
    { email: "mehmon@demo.uz", password: "demo1234", role: "guest", userId: "guest-demo" },
    ...hosts.map((x) => ({
      email: `${x.firstName.toLowerCase()}@demo.uz`,
      password: "demo1234",
      role: "host" as const,
      userId: x.id,
    })),
  ];

  const sample = [
    "Shahar haqida kitoblarda yoʻq narsalarni bildik. Vaqt juda tez oʻtdi.",
    "Very kind and relaxed. We saw places we would never find alone.",
    "Хорошо говорит по-русски, показал места для местных. Рекомендую.",
  ];
  const reviews: Review[] = hosts.flatMap((x, i) =>
    sample.map((text, j) => ({
      id: `rev-${x.id}-${j}`,
      hostId: x.id,
      guestName: ["Laura", "Kenji", "Olga", "Tom", "Aisha", "Marco"][(i + j) % 6],
      rating: j === 2 && i % 2 ? 4 : 5,
      text,
      date: `2026-${String(10 - j).padStart(2, "0")}-1${i}`,
    }))
  );

  return {
    version: 3,
    accounts,
    hosts,
    guests,
    requests: [],
    applications: [],
    messages: [],
    reviews,
    notifications: [],
    payouts: [],
    balanceDebits: [],
  };
}

function load(): Db {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const db = JSON.parse(raw) as Db;
      if (db.version === 3) return db;
    }
  } catch {
    /* ignore */
  }
  const db = seed();
  save(db);
  return db;
}

function save(db: Db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    window.dispatchEvent(new Event("lokafy-mock-change"));
  } catch {
    /* ignore */
  }
}

function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function setSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("lokafy-session-change"));
  } catch {
    /* ignore */
  }
}

function requireSession(role?: "guest" | "host"): Session {
  const s = getSession();
  if (!s) throw new ApiError("unauthorized");
  if (role && s.role !== role) throw new ApiError("forbidden");
  return s;
}

const delay = <T,>(v: T, ms = 220) => new Promise<T>((r) => setTimeout(() => r(v), ms));

function publicHost(h: HostPrivate): Host {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { phone, payoutCardMasked, ...rest } = h;
  return rest;
}

function notify(db: Db, userId: string, kind: AppNotification["kind"], requestId?: string) {
  db.notifications.unshift({ id: uid("ntf"), userId, kind, requestId, at: NOW().toISOString(), read: false });
}

function systemMessage(db: Db, requestId: string, text: string) {
  db.messages.push({ id: uid("msg"), requestId, from: "system", text, at: NOW().toISOString() });
}

/** Apply time-based transitions: expire unanswered requests, complete and pay out finished tours. */
function tick(db: Db) {
  const now = NOW().getTime();
  let changed = false;
  for (const r of db.requests) {
    const approvalDeadline = tourStart(r.date, r.startTime).getTime() - 60 * 60_000;
    if (
      r.status === "pending" &&
      ((r.applicationsCount === 0 && new Date(r.respondBy).getTime() < now) || approvalDeadline < now)
    ) {
      r.status = "expired";
      r.payment = "none";
      for (const a of db.applications) if (a.requestId === r.id && a.status === "pending") a.status = "declined";
      notify(db, r.guestId, "request_expired", r.id);
      changed = true;
    }
    if (r.status === "confirmed" && payoutAt(r).getTime() < now) {
      completeAndPay(db, r);
      changed = true;
    }
  }
  if (changed) save(db);
}

function completeAndPay(db: Db, r: TourRequest) {
  r.status = "completed";
  r.completedAt = NOW().toISOString();
  if (r.paymentRegion === "russia") {
    // Guest paid a deposit online and the rest in cash; commission comes from the host balance.
    db.balanceDebits.push({ hostId: r.hostId!, amountUsd: r.price.platformUsd });
    r.payment = "released_to_host";
  } else {
    r.payment = "released_to_host";
    db.payouts.push({ id: uid("pay"), hostId: r.hostId!, requestId: r.id, amountUsd: r.price.hostUsd, at: NOW().toISOString() });
  }
  notify(db, r.guestId, "tour_completed", r.id);
  notify(db, r.hostId!, "payout_released", r.id);
}

function findRequestFor(db: Db, s: Session, id: string): TourRequest {
  const r = db.requests.find((x) => x.id === id);
  if (!r) throw new ApiError("not_found");
  if (r.guestId !== s.userId && r.hostId !== s.userId) throw new ApiError("forbidden");
  return r;
}

/** Phone numbers stay hidden in chat until the booking is confirmed. */
function maskContacts(text: string): string {
  return text
    .replace(/\+?\d[\d\s()-]{6,}\d/g, "•••")
    .replace(/@[a-z0-9_.]{3,}/gi, "@•••")
    .replace(/(t\.me|wa\.me|instagram\.com)\/\S+/gi, "•••");
}

export const mockApi: LokafyApi = {
  mode: "mock",

  async login(email, password) {
    const db = load();
    const acc = db.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!acc || acc.password !== password) throw new ApiError("invalid_credentials");
    const session = sessionFor(db, acc);
    setSession(session);
    return delay(session);
  },

  async register(input: RegisterInput) {
    const db = load();
    if (db.accounts.some((a) => a.email.toLowerCase() === input.email.toLowerCase()))
      throw new ApiError("email_taken");
    if (input.role === "guest") {
      const g: Guest = {
        id: uid("guest"),
        name: input.name,
        gender: input.gender,
        phone: input.phone,
        nativeLanguage: input.nativeLanguage,
        extraLanguage: input.extraLanguage,
      };
      db.guests.push(g);
      db.accounts.push({ email: input.email, password: input.password, role: "guest", userId: g.id });
    } else {
      const hst: HostPrivate = {
        id: uid("host"),
        firstName: input.firstName,
        lastName: input.lastName,
        patronymic: input.patronymic,
        photoUrl: input.photoUrl,
        birthYear: input.birthYear,
        gender: input.gender,
        languages: input.languages,
        socials: input.socials,
        bio: input.bio,
        interests: [],
        region: input.region,
        city: input.city,
        verification: "pending",
        rating: 0,
        reviewsCount: 0,
        responseMinutes: 0,
        isActiveNow: false,
        phone: input.phone,
        payoutCardMasked: null,
      };
      db.hosts.push(hst);
      db.accounts.push({ email: input.email, password: input.password, role: "host", userId: hst.id });
    }
    save(db);
    const acc = db.accounts[db.accounts.length - 1];
    const session = sessionFor(db, acc);
    setSession(session);
    return delay(session);
  },

  async me(): Promise<Me | null> {
    const s = getSession();
    if (!s) return null;
    const db = load();
    if (s.role === "guest") {
      const guest = db.guests.find((g) => g.id === s.userId);
      return guest ? { session: s, guest } : null;
    }
    const host = db.hosts.find((x) => x.id === s.userId);
    return host ? { session: s, host } : null;
  },

  async logout() {
    setSession(null);
  },

  async listHosts(f: HostSearchFilters) {
    const db = load();
    let list = db.hosts.filter((x) => x.verification === "verified");
    if (f.city) list = list.filter((x) => x.city === f.city);
    if (f.language) list = list.filter((x) => x.languages.some((l) => l.code === f.language));
    if (f.gender) list = list.filter((x) => x.gender === f.gender);
    if (f.activeNow) list = list.filter((x) => x.isActiveNow);
    const sort = f.sort ?? "recommended";
    list = [...list].sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "response") return a.responseMinutes - b.responseMinutes;
      return Number(b.isActiveNow) - Number(a.isActiveNow) || b.rating * b.reviewsCount - a.rating * a.reviewsCount;
    });
    return delay(list.map(publicHost));
  },

  async getHost(id) {
    const h = load().hosts.find((x) => x.id === id);
    return delay(h ? publicHost(h) : null);
  },

  async listReviews(hostId) {
    return delay(load().reviews.filter((r) => r.hostId === hostId));
  },

  async createRequest(input: CreateRequestInput) {
    const s = requireSession("guest");
    const db = load();
    tick(db);
    if (!input.city) throw new ApiError("city_required");
    if (!input.language) throw new ApiError("language_required");
    if (input.wishes.trim().length < 3) throw new ApiError("wishes_required");
    const partyErr = validateParty(input.party);
    if (partyErr) throw new ApiError(partyErr);
    const win = responseWindow(NOW(), tourStart(input.date, input.startTime));
    if (typeof win === "string") throw new ApiError(win);
    const mine = db.requests.filter((r) => r.guestId === s.userId);
    if (!canSendAnotherRequest(mine, input.date)) throw new ApiError("too_many_active_requests");

    // Who hears about it: every verified host in the city; for short notice only those active now.
    const recipients = db.hosts.filter(
      (h) => h.city === input.city && h.verification === "verified" && (!win.onlyActiveHosts || h.isActiveNow)
    );
    if (recipients.length === 0) throw new ApiError(win.onlyActiveHosts ? "no_active_hosts_in_city" : "no_hosts_in_city");

    const guest = db.guests.find((g) => g.id === s.userId)!;
    const req: TourRequest = {
      id: uid("req"),
      guestId: s.userId,
      guestName: guest.name,
      city: input.city,
      language: input.language,
      wishes: maskContacts(input.wishes.trim()),
      hostGender: input.hostGender,
      date: input.date,
      startTime: input.startTime,
      durationHours: input.durationHours,
      party: input.party,
      meetingPoint: input.meetingPoint,
      paymentRegion: input.paymentRegion,
      price: quote({ durationHours: input.durationHours, party: input.party, date: input.date }),
      status: "pending",
      payment: "none",
      createdAt: NOW().toISOString(),
      respondBy: win.deadline.toISOString(),
      applicationsCount: 0,
    };
    db.requests.unshift(req);
    for (const h of recipients) notify(db, h.id, "request_new", req.id);
    save(db);
    return delay(req, 400);
  },

  async listMyRequests() {
    const s = requireSession();
    const db = load();
    tick(db);
    // Hosts see requests assigned to them; open ones come from listOpenRequestsForHost().
    return delay(db.requests.filter((r) => (s.role === "guest" ? r.guestId : r.hostId) === s.userId));
  },

  async getRequest(id) {
    const s = requireSession();
    const db = load();
    tick(db);
    try {
      return delay(findRequestFor(db, s, id));
    } catch {
      return null;
    }
  },

  async similarHosts(requestId) {
    const db = load();
    const r = db.requests.find((x) => x.id === requestId);
    if (!r) return [];
    return delay(
      db.hosts
        .filter((x) => x.city === r.city && x.verification === "verified")
        .concat(db.hosts.filter((x) => x.city !== r.city && x.verification === "verified"))
        .slice(0, 3)
        .map(publicHost)
    );
  },

  async cancelRequest(id) {
    const s = requireSession("guest");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status === "pending") {
      r.status = "cancelled_by_guest";
      r.payment = "none";
      for (const a of db.applications)
        if (a.requestId === r.id && a.status === "pending") {
          a.status = "declined";
          notify(db, a.hostId, "request_cancelled", r.id);
        }
    } else if (r.status === "confirmed") {
      const out = cancellationOutcome(r, guestCancellationCase(r, NOW()));
      r.status = "cancelled_by_guest";
      r.refundUsd = out.refundUsd;
      r.payment = out.refundUsd >= r.price.totalUsd ? "refunded" : "partially_refunded";
      if (out.hostUsd > 0)
        db.payouts.push({ id: uid("pay"), hostId: r.hostId!, requestId: r.id, amountUsd: out.hostUsd, at: NOW().toISOString() });
    } else throw new ApiError("not_cancellable");
    if (r.hostId) notify(db, r.hostId, "request_cancelled", r.id);
    save(db);
    return delay(r);
  },

  async confirmTourCompleted(id) {
    const s = requireSession("guest");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status !== "confirmed") throw new ApiError("not_confirmed");
    if (tourEnd(r.date, r.startTime, r.durationHours).getTime() > NOW().getTime()) throw new ApiError("tour_not_finished");
    completeAndPay(db, r);
    save(db);
    return delay(r);
  },

  async reviewRequest(id, rating, text) {
    const s = requireSession("guest");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status !== "completed") throw new ApiError("not_completed");
    r.review = { rating, text };
    db.reviews.unshift({ id: uid("rev"), hostId: r.hostId!, guestName: r.guestName, rating, text, date: NOW().toISOString().slice(0, 10) });
    const host = db.hosts.find((x) => x.id === r.hostId)!;
    host.rating = Math.round(((host.rating * host.reviewsCount + rating) / (host.reviewsCount + 1)) * 100) / 100;
    host.reviewsCount += 1;
    save(db);
    return delay(r);
  },

  async tip(id, usd) {
    const s = requireSession("guest");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status !== "completed" && r.status !== "confirmed") throw new ApiError("not_allowed");
    r.tipUsd = (r.tipUsd ?? 0) + usd;
    db.payouts.push({ id: uid("tip"), hostId: r.hostId!, requestId: r.id, amountUsd: usd, at: NOW().toISOString() });
    save(db);
    return delay(r);
  },

  async complain(id, text) {
    const s = requireSession("guest");
    const db = load();
    const r = findRequestFor(db, s, id);
    r.status = "disputed";
    r.payment = "frozen";
    r.complaint = text;
    save(db);
    return delay(r);
  },

  async listMessages(requestId) {
    const s = requireSession();
    const db = load();
    findRequestFor(db, s, requestId);
    return delay(db.messages.filter((m) => m.requestId === requestId), 120);
  },

  async sendMessage(requestId, text) {
    const s = requireSession();
    const db = load();
    const r = findRequestFor(db, s, requestId);
    const open = ["confirmed", "completed", "disputed"].includes(r.status);
    const m: ChatMessage = {
      id: uid("msg"),
      requestId,
      from: s.role,
      text: open ? text : maskContacts(text),
      at: NOW().toISOString(),
    };
    db.messages.push(m);
    save(db);
    return delay(m, 120);
  },

  async setActiveNow(active) {
    const s = requireSession("host");
    const db = load();
    const h = db.hosts.find((x) => x.id === s.userId)!;
    h.isActiveNow = active;
    save(db);
    return delay(h);
  },

  async listOpenRequestsForHost(): Promise<OpenRequestForHost[]> {
    const s = requireSession("host");
    const db = load();
    tick(db);
    const host = db.hosts.find((x) => x.id === s.userId)!;
    const now = NOW().getTime();
    return delay(
      db.requests
        .filter((r) => r.status === "pending" && r.city === host.city)
        .map((r) => {
          const mine = db.applications.find((a) => a.requestId === r.id && a.hostId === host.id && a.status !== "withdrawn");
          return { r, mine };
        })
        // Hosts see a request while applications are open, or keep seeing their own application.
        .filter(({ r, mine }) => mine || new Date(r.respondBy).getTime() > now)
        .filter(({ r, mine }) => {
          const win = responseWindow(new Date(r.createdAt), tourStart(r.date, r.startTime));
          return mine || typeof win === "string" || !win.onlyActiveHosts || host.isActiveNow;
        })
        .map(({ r, mine }) => ({
          request: r,
          hostPrice: hostQuote(host, r),
          speaksLanguage: host.languages.some((l) => l.code === r.language),
          myApplication: mine ? toApplication(db, mine) : undefined,
        }))
    );
  },

  async applyToRequest(requestId, message) {
    const s = requireSession("host");
    const db = load();
    tick(db);
    const host = db.hosts.find((x) => x.id === s.userId)!;
    const r = db.requests.find((x) => x.id === requestId);
    if (!r) throw new ApiError("not_found");
    if (r.status !== "pending") throw new ApiError("not_open");
    if (r.city !== host.city) throw new ApiError("forbidden");
    if (new Date(r.respondBy).getTime() < NOW().getTime()) throw new ApiError("applications_closed");
    if (db.applications.some((a) => a.requestId === r.id && a.hostId === host.id && a.status !== "withdrawn"))
      throw new ApiError("already_applied");
    const a: StoredApplication = {
      id: uid("app"),
      requestId: r.id,
      hostId: host.id,
      message: message?.trim() ? maskContacts(message.trim()) : undefined,
      price: hostQuote(host, r),
      status: "pending",
      createdAt: NOW().toISOString(),
    };
    db.applications.push(a);
    r.applicationsCount += 1;
    notify(db, r.guestId, "application_new", r.id);
    save(db);
    return delay(toApplication(db, a));
  },

  async withdrawApplication(requestId) {
    const s = requireSession("host");
    const db = load();
    const a = db.applications.find((x) => x.requestId === requestId && x.hostId === s.userId && x.status === "pending");
    if (!a) throw new ApiError("not_found");
    a.status = "withdrawn";
    const r = db.requests.find((x) => x.id === requestId);
    if (r) r.applicationsCount = Math.max(0, r.applicationsCount - 1);
    save(db);
  },

  async listApplications(requestId) {
    const s = requireSession();
    const db = load();
    tick(db);
    const r = db.requests.find((x) => x.id === requestId);
    if (!r) throw new ApiError("not_found");
    const all = db.applications.filter((a) => a.requestId === requestId && a.status !== "withdrawn");
    if (s.role === "guest") {
      if (r.guestId !== s.userId) throw new ApiError("forbidden");
      const apps = all.map((a) => toApplication(db, a));
      // Hosts that meet the guest's explicit needs first, then by rating.
      return delay(rankApplications(apps, { language: r.language, hostGender: r.hostGender }));
    }
    return delay(all.filter((a) => a.hostId === s.userId).map((a) => toApplication(db, a)));
  },

  async approveApplication(requestId, applicationId) {
    const s = requireSession("guest");
    const db = load();
    tick(db);
    const r = findRequestFor(db, s, requestId);
    if (r.status !== "pending") throw new ApiError("not_open");
    const a = db.applications.find((x) => x.id === applicationId && x.requestId === requestId);
    if (!a || a.status !== "pending") throw new ApiError("application_not_available");
    const host = db.hosts.find((x) => x.id === a.hostId)!;
    const guest = db.guests.find((g) => g.id === r.guestId);
    a.status = "approved";
    for (const o of db.applications)
      if (o.requestId === r.id && o.id !== a.id && o.status === "pending") {
        o.status = "declined";
        notify(db, o.hostId, "application_declined", r.id);
      }
    r.hostId = host.id;
    r.hostName = `${host.firstName} ${host.lastName}`;
    r.hostPhotoUrl = host.photoUrl;
    r.price = a.price;
    r.approvedApplicationId = a.id;
    r.status = "confirmed";
    r.payment = "captured";
    r.confirmedAt = NOW().toISOString();
    r.contacts = { hostPhone: host.phone, guestPhone: guest?.phone, hostSocials: host.socials };
    systemMessage(db, r.id, "confirmed");
    notify(db, host.id, "application_approved", r.id);
    save(db);
    return delay(r);
  },

  async hostCancel(id) {
    const s = requireSession("host");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status !== "confirmed") throw new ApiError("not_cancellable");
    r.status = "cancelled_by_host";
    r.payment = "refunded";
    r.refundUsd = r.price.totalUsd;
    const h = db.hosts.find((x) => x.id === r.hostId)!;
    h.rating = Math.max(0, Math.round((h.rating - 0.1) * 100) / 100);
    notify(db, r.guestId, "request_cancelled", r.id);
    save(db);
    return delay(r);
  },

  async markGuestNoShow(id) {
    const s = requireSession("host");
    const db = load();
    const r = findRequestFor(db, s, id);
    if (r.status !== "confirmed") throw new ApiError("not_confirmed");
    const waited = NOW().getTime() - tourStart(r.date, r.startTime).getTime();
    if (waited < 30 * 60_000) throw new ApiError("wait_30_minutes");
    const out = cancellationOutcome(r, "guest_no_show");
    r.status = "guest_no_show";
    r.payment = "released_to_host";
    db.payouts.push({ id: uid("pay"), hostId: r.hostId!, requestId: r.id, amountUsd: out.hostUsd, at: NOW().toISOString() });
    save(db);
    return delay(r);
  },

  async getEarnings(): Promise<HostEarnings> {
    const s = requireSession("host");
    const db = load();
    tick(db);
    const mine = db.requests.filter((r) => r.hostId === s.userId);
    const inEscrowUsd = mine
      .filter((r) => r.status === "confirmed" && r.paymentRegion !== "russia")
      .reduce((a, r) => a + r.price.hostUsd, 0);
    const payouts = db.payouts.filter((p) => p.hostId === s.userId);
    const releasedUsd = payouts.filter((p) => !p.id.startsWith("tip")).reduce((a, p) => a + p.amountUsd, 0);
    const tipsUsd = payouts.filter((p) => p.id.startsWith("tip")).reduce((a, p) => a + p.amountUsd, 0);
    const debits = db.balanceDebits.filter((d) => d.hostId === s.userId).reduce((a, d) => a + d.amountUsd, 0);
    return delay({
      inEscrowUsd: Math.round(inEscrowUsd * 100) / 100,
      releasedUsd: Math.round(releasedUsd * 100) / 100,
      balanceUsd: Math.round(-debits * 100) / 100,
      tipsUsd: Math.round(tipsUsd * 100) / 100,
      payouts: payouts.map(({ id, requestId, amountUsd, at }) => ({ id, requestId, amountUsd, at })),
    });
  },

  async updateHostProfile(patch: HostProfileUpdate) {
    const s = requireSession("host");
    const db = load();
    const h = db.hosts.find((x) => x.id === s.userId)!;
    Object.assign(h, patch);
    save(db);
    return delay(h);
  },

  async listNotifications() {
    const s = getSession();
    if (!s) return [];
    const db = load();
    tick(db);
    return db.notifications.filter((n) => n.userId === s.userId).slice(0, 30);
  },

  async markNotificationsRead() {
    const s = getSession();
    if (!s) return;
    const db = load();
    db.notifications.forEach((n) => {
      if (n.userId === s.userId) n.read = true;
    });
    save(db);
  },
};

function sessionFor(db: Db, acc: Account): Session {
  if (acc.role === "guest") {
    const g = db.guests.find((x) => x.id === acc.userId)!;
    return { token: uid("tok"), role: "guest", userId: g.id, displayName: g.name, photoUrl: g.photoUrl };
  }
  const h = db.hosts.find((x) => x.id === acc.userId)!;
  return { token: uid("tok"), role: "host", userId: h.id, displayName: `${h.firstName} ${h.lastName}`, photoUrl: h.photoUrl };
}

/** Price for a request: one price for every host. */
function hostQuote(_host: HostPrivate, r: TourRequest) {
  return quote({ durationHours: r.durationHours, party: r.party, date: r.date });
}

function toApplication(db: Db, a: StoredApplication): Application {
  const h = db.hosts.find((x) => x.id === a.hostId)!;
  return { ...a, host: publicHost(h) };
}

/**
 * Demo-only controls so one person can walk the whole flow in mock mode:
 * answer as the host, or jump past the tour end. Never present in http mode.
 */
export const mockDemo = {
  /** Every verified host in the request's city applies (as if they had seen the notification). */
  hostsApply(id: string) {
    const db = load();
    const r = db.requests.find((x) => x.id === id);
    if (!r || r.status !== "pending") return;
    const notes = [
      "Shu kuni bo'shman, shaharni o'zim yuradigan joylardan ko'rsataman.",
      "I'd love to show you around, the timing works for me.",
      "С удовольствием проведу, время подходит.",
    ];
    db.hosts
      .filter((h) => h.city === r.city && h.verification === "verified")
      .filter((h) => !db.applications.some((a) => a.requestId === r.id && a.hostId === h.id))
      .forEach((h, i) => {
        db.applications.push({
          id: uid("app"),
          requestId: r.id,
          hostId: h.id,
          message: notes[i % notes.length],
          price: hostQuote(h, r),
          status: "pending",
          createdAt: NOW().toISOString(),
        });
        r.applicationsCount += 1;
        notify(db, r.guestId, "application_new", r.id);
      });
    save(db);
  },
  finishTourNow(id: string) {
    const db = load();
    const r = db.requests.find((x) => x.id === id);
    if (!r || r.status !== "confirmed") return;
    // Move the tour into the past so the guest can confirm it.
    const past = new Date(Date.now() - (r.durationHours + 1) * 3_600_000 + 5 * 3_600_000);
    r.date = past.toISOString().slice(0, 10);
    r.startTime = past.toISOString().slice(11, 16);
    save(db);
  },
  reset() {
    try {
      localStorage.removeItem(DB_KEY);
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event("lokafy-session-change"));
    } catch {
      /* ignore */
    }
  },
};
