"use client";

/**
 * Real backend adapter. Endpoints and payloads are specified in
 * docs/API_CONTRACT.md; shapes match ./types.ts exactly.
 */
import { ApiError, type LokafyApi, type Me } from "./client";
import type { Session } from "./types";

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const SESSION_KEY = "lokafy_session_v1";

function token(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session).token : null;
  } catch {
    return null;
  }
}

function storeSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("lokafy-session-change"));
  } catch {
    /* ignore */
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const t = token();
  if (t) headers.Authorization = `Bearer ${t}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) storeSession(null);
    throw new ApiError((data as { code?: string }).code ?? `http_${res.status}`, (data as { message?: string }).message);
  }
  return data as T;
}

function qs(params: Record<string, unknown>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const httpApi: LokafyApi = {
  mode: "http",

  async login(email, password) {
    const { session } = await call<{ session: Session }>("POST", "/auth/login", { email, password });
    storeSession(session);
    return session;
  },
  async register(input) {
    const { session } = await call<{ session: Session }>("POST", "/auth/register", input);
    storeSession(session);
    return session;
  },
  async me() {
    if (!token()) return null;
    try {
      return await call<Me>("GET", "/auth/me");
    } catch {
      return null;
    }
  },
  async logout() {
    try {
      await call("POST", "/auth/logout");
    } finally {
      storeSession(null);
    }
  },

  listHosts: (f) => call("GET", `/hosts${qs({ ...f })}`),
  getHost: (id) => call("GET", `/hosts/${id}`),
  listReviews: (hostId) => call("GET", `/hosts/${hostId}/reviews`),

  createRequest: (input) => call("POST", "/requests", input),
  listMyRequests: () => call("GET", "/requests"),
  getRequest: (id) => call("GET", `/requests/${id}`),
  similarHosts: (id) => call("GET", `/requests/${id}/similar-hosts`),
  listApplications: (id) => call("GET", `/requests/${id}/applications`),
  approveApplication: (id, applicationId) => call("POST", `/requests/${id}/applications/${applicationId}/approve`),

  cancelRequest: (id) => call("POST", `/requests/${id}/cancel`),
  confirmTourCompleted: (id) => call("POST", `/requests/${id}/complete`),
  reviewRequest: (id, rating, text) => call("POST", `/requests/${id}/review`, { rating, text }),
  tip: (id, usd) => call("POST", `/requests/${id}/tip`, { usd }),
  complain: (id, text) => call("POST", `/requests/${id}/complaint`, { text }),

  listMessages: (id) => call("GET", `/requests/${id}/messages`),
  sendMessage: (id, text) => call("POST", `/requests/${id}/messages`, { text }),

  setActiveNow: (active) => call("PATCH", "/host/me/active", { active }),
  listOpenRequestsForHost: () => call("GET", "/host/me/open-requests"),
  applyToRequest: (id, message) => call("POST", `/requests/${id}/applications`, { message }),
  withdrawApplication: (id) => call("DELETE", `/requests/${id}/applications/mine`),
  hostCancel: (id) => call("POST", `/requests/${id}/host-cancel`),
  markGuestNoShow: (id) => call("POST", `/requests/${id}/guest-no-show`),
  getEarnings: () => call("GET", "/host/me/earnings"),
  updateHostProfile: (patch) => call("PATCH", "/host/me", patch),

  listNotifications: () => call("GET", "/notifications"),
  markNotificationsRead: () => call("POST", "/notifications/read"),
};
