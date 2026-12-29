import type { SubBudget } from "./SubBudget";

export type Budget = {
  id: number;
  month: string;
  total_budget: number;
  rollover?: number; // included in total_budget
  remaining: number;
  subBudgets: SubBudget[]; // ⭐ toevoegen
};
