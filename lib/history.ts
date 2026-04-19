"use client";

import { useState, useEffect, useCallback } from "react";
import type { CarbonAnalysis } from "./gemini";

export interface HistoryItem {
  id: string;
  timestamp: string;
  input: string;
  hasImage: boolean;
  analysis: CarbonAnalysis;
}

const STORAGE_KEY = "ecolens_history";
const MAX_ITEMS = 50;

export function useAnalysisHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      // ignore parse errors
    }
    setLoaded(true);
  }, []);

  const addItem = useCallback(
    (input: string, analysis: CarbonAnalysis, hasImage: boolean) => {
      const item: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        input,
        hasImage,
        analysis,
      };
      setHistory((prev) => {
        const updated = [item, ...prev].slice(0, MAX_ITEMS);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // storage full — drop oldest
        }
        return updated;
      });
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const weeklyKg = history
    .filter((item) => {
      const age = Date.now() - new Date(item.timestamp).getTime();
      return age < 7 * 24 * 60 * 60 * 1000;
    })
    .reduce((sum, item) => sum + item.analysis.carbonKg, 0);

  return { history, addItem, clearHistory, weeklyKg, loaded };
}
