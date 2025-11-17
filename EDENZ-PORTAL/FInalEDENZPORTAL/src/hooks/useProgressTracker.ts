// src/hooks/useProgressTracker.ts
import { useCallback, useState } from "react";

export type DashboardSummary = {
  profileCompleted: boolean;
  documentsCount: number;
  applications: {
    REQUESTED: number;
    IN_PROGRESS: number;
    APPROVED: number;
    REJECTED: number;
    total: number;
  };
  visa: {
    REQUESTED: number;
    IN_PROGRESS: number;
    APPROVED: number;
    REJECTED: number;
    total: number;
  };
  step: number;     // 1..6
  percent: number;  // 0..100
};

export function useProgressTracker() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchProgress = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/summary", { credentials: "include" });
      if (!res.ok) {
        setSummary(null);
        return;
      }
      const data: DashboardSummary = await res.json();
      setSummary(data);
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    summary,
    step: summary?.step ?? 1,
    percent: summary?.percent ?? 0,
    fetchProgress,
  };
}
