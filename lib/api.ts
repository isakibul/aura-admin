import { getSession } from "next-auth/react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";

let currentAccessToken: string | null = null;

export const setClientAccessToken = (token: string | null) => {
  currentAccessToken = token;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  retryOn401?: boolean;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, auth = false, retryOn401 = true } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth && typeof window !== "undefined") {
    const token = currentAccessToken ?? (await getSession())?.accessToken;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (
    res.status === 401 &&
    auth &&
    retryOn401 &&
    typeof window !== "undefined"
  ) {
    const refreshed = await getSession();
    if (refreshed?.accessToken && !refreshed.error) {
      currentAccessToken = refreshed.accessToken;
      return apiRequest<T>(path, { ...options, retryOn401: false });
    }
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }

  if (!res.ok) {
    const errObj = (parsed || {}) as {
      message?: string;
      error?: string | { message?: string };
      details?: { message?: string; error?: string };
    };
    const message =
      errObj.details?.message ||
      (typeof errObj.error === "string"
        ? errObj.error
        : errObj.error?.message) ||
      errObj.message ||
      `Request failed (${res.status})`;
    throw new ApiError(res.status, message, parsed);
  }

  return parsed as T;
}
