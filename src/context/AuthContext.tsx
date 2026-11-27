"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { NotificationItem, UserItem } from "@/types/lokafy";

interface AuthContextValue {
  user: UserItem | null;
  ready: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  setUserSession: (u: UserItem | null) => void;
  logout: () => void;
  markNotificationsRead: () => Promise<void>;
  notifyToast: (
    title: string,
    text: string,
    type?: "info" | "success" | "error"
  ) => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  ready: false,
  notifications: [],
  unreadCount: 0,
  setUserSession: () => {},
  logout: () => {},
  markNotificationsRead: async () => {},
  notifyToast: () => {},
});

const STORAGE_KEY = "lokafy_uz_auth_user";
const AUTH_EVENT = "lokafy-auth-change";

function subscribeAuthStore(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(AUTH_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(AUTH_EVENT, handler);
  };
}

function getAuthSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getAuthServerSnapshot(): string | null {
  return null;
}

function subscribeHydrated(): () => void {
  return () => {};
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const rawUserJson = useSyncExternalStore(
    subscribeAuthStore,
    getAuthSnapshot,
    getAuthServerSnapshot
  );

  const ready = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const user = useMemo<UserItem | null>(() => {
    if (!rawUserJson) return null;
    try {
      return JSON.parse(rawUserJson) as UserItem;
    } catch {
      return null;
    }
  }, [rawUserJson]);

  const userId = user?.id ?? null;

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toast, setToast] = useState<{
    title: string;
    text: string;
    type: "info" | "success" | "error";
  } | null>(null);

  const seenIds = useRef<Set<string>>(new Set());
  const firstPoll = useRef<boolean>(true);

  const notifyToast = useCallback(
    (
      title: string,
      text: string,
      type: "info" | "success" | "error" = "info"
    ) => {
      setToast({ title, text, type });
      setTimeout(() => {
        setToast((prev) => (prev?.title === title ? null : prev));
      }, 5500);

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification(title, { body: text });
        } catch {
          // ignore
        }
      }
    },
    []
  );

  const setUserSession = useCallback((u: UserItem | null) => {
    firstPoll.current = true;
    seenIds.current = new Set();
    if (typeof window !== "undefined") {
      try {
        if (u) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
          if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().catch(() => {});
          }
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        // ignore storage restrictions
      }
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
  }, []);

  const logout = useCallback(() => {
    setUserSession(null);
    setNotifications([]);
  }, [setUserSession]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch(`/api/bookings?userId=${userId}`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        const list: NotificationItem[] = data.notifications || [];
        setNotifications(list);

        if (firstPoll.current) {
          seenIds.current = new Set(list.map((n) => n.id));
          firstPoll.current = false;
        } else {
          for (const n of list) {
            if (!seenIds.current.has(n.id)) {
              seenIds.current.add(n.id);
              if (!n.isRead) {
                notifyToast(n.title, n.body, "info");
              }
            }
          }
        }
      } catch {
        // ignore transient network errors
      }
    }

    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 3500);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userId, notifyToast]);

  const markNotificationsRead = useCallback(async () => {
    if (!userId) return;
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [userId]);

  const visibleNotifications = useMemo(
    () => (userId ? notifications : []),
    [userId, notifications]
  );

  const unreadCount = visibleNotifications.filter((n) => !n.isRead).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        notifications: visibleNotifications,
        unreadCount,
        setUserSession,
        logout,
        markNotificationsRead,
        notifyToast,
      }}
    >
      {children}

      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 w-[320px] bg-white rounded shadow-lg border-l-4 p-4 font-nunito transition-all ${
            toast.type === "error"
              ? "border-l-[#ce0909]"
              : toast.type === "success"
              ? "border-l-[#3cba94]"
              : "border-l-[#0aa6bf]"
          }`}
          style={{ boxShadow: "0 6px 24px rgba(0,0,0,0.14)" }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="text-sm font-bold text-[#333]">{toast.title}</div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Xabarni yopish"
              className="text-gray-400 hover:text-gray-600 text-xs leading-none cursor-pointer"
            >
              ✕
            </button>
          </div>
          {toast.text && (
            <p className="text-xs text-[#6c6c73] mt-1 leading-relaxed">
              {toast.text}
            </p>
          )}
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
