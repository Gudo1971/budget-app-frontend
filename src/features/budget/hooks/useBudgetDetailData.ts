import type { Dispatch, SetStateAction } from "react";

import { useCategories } from "@/features/categories/hooks/useCategories";
import { useTransactions } from "@/hooks/useTransactions";
import type { Budget } from "../types/Budget";
import { useBudgetData } from "./useBudgetData";

export function useBudgetDetailData(
  year: string | undefined,
  month: string | undefined,
) {
  const { budget, isSaved, loading, from, to, refreshBudget, setIsSaved } =
    useBudgetData(year, month) as {
      budget: Budget | null;
      isSaved: boolean;
      loading: boolean;
      from: string | null;
      to: string | null;
      refreshBudget: () => void;
      setIsSaved: Dispatch<SetStateAction<boolean>>;
    };

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useCategories();

  const refreshKey = from && to ? `${from}-${to}` : "no-range";
  const shouldFetch = from !== null && to !== null;

  const {
    data: transactions = [],
    loading: transactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useTransactions(
    shouldFetch ? refreshKey : undefined,
    shouldFetch ? from : undefined,
    shouldFetch ? to : undefined,
  );

  const totalIncome = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const remaining = budget?.remaining ?? 0;

  return {
    budget,
    isSaved,
    loading,
    from,
    to,
    refreshBudget,
    setIsSaved,
    categories,
    categoriesLoading,
    categoriesError,
    refetchCategories,
    transactions,
    transactionsLoading,
    transactionsError,
    refetchTransactions,
    totalIncome,
    totalExpenses,
    remaining,
  };
}
