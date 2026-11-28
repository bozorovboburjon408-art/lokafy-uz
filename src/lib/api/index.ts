"use client";

import type { LokafyApi } from "./client";
import { httpApi } from "./http";
import { mockApi } from "./mock";

/**
 * NEXT_PUBLIC_API_MODE=http + NEXT_PUBLIC_API_URL=https://api.example.uz
 * switches every page to the real backend. Default is the in-browser mock.
 */
export const api: LokafyApi = process.env.NEXT_PUBLIC_API_MODE === "http" ? httpApi : mockApi;

export * from "./types";
export { ApiError } from "./client";
