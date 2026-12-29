// API Client
// Centrale configuratie voor HTTP-verzoeken naar de backend.

import { t } from "@/i18n/i18n";
import { responseMessage } from "@/i18n/serverMessages";

// ---------------------------------------------------------
// API CONFIGURATION
// ---------------------------------------------------------

const getApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;

  // Gebruik de ingestelde backend-URL wanneer deze geldig is.
  if (
    typeof envUrl === "string" &&
    envUrl.trim() !== "" &&
    !envUrl.startsWith("VITE_API_URL=")
  ) {
    return envUrl.replace(/\/+$/, "");
  }

  // Gebruik de lokale backend tijdens development.
  if (import.meta.env.DEV) {
    return "http://localhost:3001/api";
  }

  // In productie is een geldige backend-URL verplicht.
  throw new Error("VITE_API_URL ontbreekt of is ongeldig in productie.");
};

const API_URL = getApiUrl();

const BACKEND_URL = API_URL.endsWith("/api") ? API_URL.slice(0, -4) : API_URL;

// ---------------------------------------------------------
// SHARED REQUEST HANDLER
// ---------------------------------------------------------

async function request<T>(
  path: string,
  method: string,
  body?: unknown,
  options: RequestInit = {},
): Promise<T> {
  // Ondersteun zowel relatieve API-paden als volledige URL's.
  const url =
    path.startsWith("http://") || path.startsWith("https://")
      ? path
      : `${API_URL}${path}`;

  // Log verzoeken uitsluitend tijdens development.
  if (import.meta.env.DEV) {
    console.log(`[API] ${method}:`, url);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      method,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    // Geannuleerde verzoeken moeten als AbortError herkenbaar blijven.
    if ((error as Error).name === "AbortError") throw error;
    throw new Error(t("common.networkError"));
  }

  // Controleer of het verzoek succesvol is uitgevoerd.
  if (!response.ok) {
    if (import.meta.env.DEV) {
      console.error(`API ${method} error: ${response.status}`, url);
    }

    throw new Error(await responseMessage(response));
  }

  // Verwerk het antwoord wanneer JSON beschikbaar is.
  const data = await response.json().catch(() => null);

  if (import.meta.env.DEV) {
    console.log(`[API] ${method} succesvol:`, url);
  }

  return data as T;
}

// ---------------------------------------------------------
// PUBLIC API FUNCTIONS
// ---------------------------------------------------------

export function apiGet<T>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>(path, "GET", undefined, options);
}

export function apiPost<T>(
  path: string,
  body: unknown,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(path, "POST", body, options);
}

export function apiPatch<T>(
  path: string,
  body: unknown,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(path, "PATCH", body, options);
}

export function apiPut<T>(
  path: string,
  body: unknown,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(path, "PUT", body, options);
}

export function apiDelete<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(path, "DELETE", undefined, options);
}

// ---------------------------------------------------------
// BACKEND HEALTH CHECK
// ---------------------------------------------------------

export function apiHealthCheck<T>(options: RequestInit = {}): Promise<T> {
  return request<T>(`${BACKEND_URL}/health`, "GET", undefined, options);
}

// ---------------------------------------------------------
// BUDGET API
// ---------------------------------------------------------

export function getBudget() {
  return apiGet("/budget");
}

export function saveBudget(total_budget: number) {
  return apiPost("/budget", { total_budget });
}

// ---------------------------------------------------------
// EXPORTED CONFIGURATION
// ---------------------------------------------------------

export const apiBaseUrl = API_URL;
