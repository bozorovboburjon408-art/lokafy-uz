import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { CITY_CATALOG } from "@/types/lokafy";
import CityDetailClient from "@/components/CityDetailClient";

export function generateStaticParams() {
  return CITY_CATALOG.map((c) => ({ slug: c.slug }));
}

async function CityDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const city = CITY_CATALOG.find((c) => c.slug === slug);
  if (!city) notFound();
  return <CityDetailClient city={city} />;
}

export default function CityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-sm text-gray-400">
          ...
        </div>
      }
    >
      <CityDetailLoader params={params} />
    </Suspense>
  );
}
