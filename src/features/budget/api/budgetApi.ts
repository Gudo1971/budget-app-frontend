import { apiGet, apiPost, apiPut } from "@/lib/api/api";
import type { Budget } from "../types/Budget";
import { responseMessage } from "@/i18n/serverMessages";

export type SaveBudgetPayload = {
  amount: number;
  month: string;
  userId: string;
};

// ⭐ Budget ophalen
export async function getBudget(month: string): Promise<Budget | null> {
  const res = await apiGet(`/budget/${month}`);
  return res as Budget | null;
}

// ⭐ Budget opslaan
export async function saveBudget(payload: {
  month: string;
  total_budget: number;
  remaining: number;
}) {
  return apiPost("/budget", payload);
}

// ⭐ Budget updaten
export async function updateBudget(
  month: string,
  data: { total_budget: number; remaining: number },
) {
  return apiPut(`/budget/${month}`, data);
}

export function copyBudgets(from: string, to: string) {
  return apiPost(`/budget/copy/${from}/${to}`, {});
}
export async function distributeRemaining(
  month: string,
  data: { rollover: number; savings: number },
) {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/budget/${month}/distribute`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );

  if (!res.ok) {
    throw new Error(await responseMessage(res));
  }

  return res.json();
}
