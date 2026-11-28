"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";

/** Old dashboard URL: guests go to their trips, hosts to the cabinet. */
export default function DashboardRedirect() {
  const { me, ready } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    router.replace(!me ? "/auth/login" : me.session.role === "host" ? "/host" : "/trips");
  }, [me, ready, router]);
  return null;
}
