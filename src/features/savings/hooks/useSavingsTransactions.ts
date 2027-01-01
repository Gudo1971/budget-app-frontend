import { useState, useEffect, useCallback } from "react";
import { apiGet } from "@/lib/api/api";
import type { SavingsTransaction } from "../types/SavingsTransaction";
export function useSavingsTransactions() {
  const [transactions, setTransactions] = useState<SavingsTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTransactions = useCallback(async () => {
    try {
      const data = await apiGet<SavingsTransaction[]>(
        "/savings/transactions?userId=demo-user",
      );

      setTransactions(data);
      setError(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "UNKNOWN_ERROR");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshTransactions();
  }, [refreshTransactions]);

  return { transactions, loading, error, refreshTransactions };
}
