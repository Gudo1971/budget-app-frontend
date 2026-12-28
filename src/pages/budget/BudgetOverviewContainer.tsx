import { useEffect, useState } from "react";
import { BudgetOverviewPage } from "@/features/budget/pages/BudgetOverviewPage";
import { apiGet } from "@/lib/api/api";
import type { Budget } from "@/features/budget/types/Budget";

export function BudgetOverviewContainer() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiGet<Budget[]>("/budget");
        setBudgets(data);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return <BudgetOverviewPage budgets={budgets} loading={loading} />;
}
