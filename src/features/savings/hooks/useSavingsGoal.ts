import { useState, useEffect, useCallback } from "react";
import { apiGet } from "@/lib/api/api";
import { SavingsGoal } from "../types/SavingsGoal";

export function useSavingsGoals() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const refreshGoals = useCallback(async () => {
    try {
      const data = await apiGet<SavingsGoal[]>(
        "/savings-goals?userId=demo-user",
      );
      setGoals(data);
      setError(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "UNKNOWN_ERROR");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchSavingsGoals() {
      try {
        const data = await apiGet<SavingsGoal[]>(
          "/savings-goals?userId=demo-user",
          { signal: controller.signal },
        );
        setGoals(data);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        setError(error instanceof Error ? error.message : "UNKNOWN_ERROR");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    void fetchSavingsGoals();

    return () => {
      controller.abort();
    };
  }, []);

  return { goals, loading, error, refreshGoals };
}
