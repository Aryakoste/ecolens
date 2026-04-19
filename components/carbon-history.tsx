"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, ChevronRight, ImageIcon, Type, Leaf, Car, Zap, ShoppingBag, Trash, Globe } from "lucide-react";
import type { HistoryItem } from "@/lib/history";
import type { CarbonAnalysis } from "@/lib/gemini";
import { ImpactResult } from "./impact-result";

const categoryIcons: Record<string, React.ElementType> = {
  food: Leaf, transport: Car, energy: Zap,
  shopping: ShoppingBag, waste: Trash, other: Globe,
};

const severityDot: Record<string, string> = {
  low: "bg-green-400", medium: "bg-yellow-400",
  high: "bg-orange-400", very_high: "bg-red-400",
};

interface CarbonHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
}

export function CarbonHistory({ history, onClear }: CarbonHistoryProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (history.length === 0) {
    return (
      <div className="glass-card p-6 text-center border-earth-700/30">
        <div className="text-3xl mb-3">📋</div>
        <p className="text-earth-300 text-sm font-medium">No analyses yet</p>
        <p className="text-earth-500 text-xs mt-1">
          Your analysis history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card border-earth-700/30">
      <div className="flex items-center justify-between px-5 py-3 border-b border-earth-700/30">
        <span className="text-sm font-medium text-earth-100">
          Recent Analyses
          <span className="ml-2 text-xs text-earth-500 font-normal">({history.length})</span>
        </span>
        <button
          onClick={onClear}
          className="text-earth-600 hover:text-red-400 transition-colors"
          title="Clear history"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="divide-y divide-earth-700/20 max-h-72 overflow-y-auto">
        {history.map((item) => {
          const Icon = categoryIcons[item.analysis.category] ?? Globe;
          const isOpen = expanded === item.id;

          return (
            <div key={item.id}>
              <button
                onClick={() => setExpanded(isOpen ? null : item.id)}
                className="w-full flex items-center gap-3 px-5 py-3 hover:bg-earth-800/30 transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-earth-800/60 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-3.5 h-3.5 text-earth-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-earth-100 truncate font-medium">
                    {item.analysis.title}
                  </p>
                  <p className="text-xs text-earth-500 flex items-center gap-1.5 mt-0.5">
                    {item.hasImage ? (
                      <ImageIcon className="w-3 h-3" />
                    ) : (
                      <Type className="w-3 h-3" />
                    )}
                    <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-semibold text-earth-200">
                      {item.analysis.carbonKg < 1
                        ? `${(item.analysis.carbonKg * 1000).toFixed(0)}g`
                        : `${item.analysis.carbonKg.toFixed(1)}kg`}
                    </span>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${severityDot[item.analysis.severity]}`}
                  />
                  <ChevronRight
                    className={`w-4 h-4 text-earth-600 transition-transform ${isOpen ? "rotate-90" : ""}`}
                  />
                </div>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-2">
                      <ImpactResult analysis={item.analysis as CarbonAnalysis} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
