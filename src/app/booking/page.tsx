"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/** Old booking URL. Guests now post an open request on /request/new; forward old links. */
const OLD_CITY: Record<string, string> = {
  Toshkent: "tashkent",
  Samarqand: "samarkand",
  Buxoro: "bukhara",
  Xiva: "khiva",
  "Nukus va Moʻynoq": "nukus",
  Namangan: "namangan",
};

function Forward() {
  const sp = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    const host = sp.get("host");
    const city = sp.get("city");
    if (host) router.replace(`/hosts/${host}`);
    else router.replace(city ? `/request/new?city=${OLD_CITY[city] ?? city}` : "/request/new");
  }, [sp, router]);
  return null;
}

export default function BookingRedirect() {
  return (
    <Suspense>
      <Forward />
    </Suspense>
  );
}
