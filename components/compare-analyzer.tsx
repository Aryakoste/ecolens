"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowLeftRight, Trophy, Leaf, Car, Zap, ShoppingBag, Trash2, Globe } from "lucide-react";
import type { CarbonAnalysis } from "@/lib/gemini";

const categoryIcons: Record<string, React.ElementType> = {
  food: Leaf, transport: Car, energy: Zap,
  shopping: ShoppingBag, waste: Trash2, other: Globe,
};
const severityColor: Record<string, string> = {
  low: "text-green-400", medium: "text-yellow-400",
  high: "text-orange-400", very_high: "text-red-400",
};
const severityBg: Record<string, string> = {
  low: "border-green-400/20 bg-green-400/5",
  medium: "border-yellow-400/20 bg-yellow-400/5",
  high: "border-orange-400/20 bg-orange-400/5",
  very_high: "border-red-400/20 bg-red-400/5",
};

const COMPARE_EXAMPLES = [
  ["Beef burger", "Black bean burger"],
  ["Driving 10km by car", "Cycling 10km"],
  ["Cotton t-shirt", "Recycled polyester t-shirt"],
  ["Flying London to Paris", "Eurostar London to Paris"],
];

function ItemInput({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex-1">
      <label className="block text-xs font-medium text-earth-400 mb-2 uppercase tracking-wider">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={`Describe item ${label}...`}
        rows={3}
        className="eco-input w-full bg-earth-900/60 border border-earth-700/50 rounded-xl px-4 py-3 text-earth-100 placeholder-earth-500 resize-none text-sm transition-all disabled:opacity-50"
      />
    </div>
  );
}

function ResultCard({
  analysis,
  isWinner,
  label,
}: {
  analysis: CarbonAnalysis;
  isWinner: boolean;
  label: string;
}) {
  const Icon = categoryIcons[analysis.category] ?? Globe;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-4 border relative ${severityBg[analysis.severity]} ${
        isWinner ? "ring-2 ring-leaf/40" : ""
      }`}
    >
      {isWinner && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-leaf text-earth-950 text-xs font-bold rounded-full px-2.5 py-0.5">
          <Trophy className="w-3 h-3" />
          Greener choice
        </div>
      )}
      <div className="flex items-center gap-2 mb-3 mt-1">
        <div className="w-7 h-7 rounded-lg bg-earth-800/60 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-earth-300" />
        </div>
        <div>
          <p className="text-xs text-earth-500 font-medium uppercase">{label}</p>
          <p className="text-sm font-semibold text-earth-100">{analysis.title}</p>
        </div>
      </div>

      <div className="flex items-baseline gap-1 mb-2">
        <span className={`text-2xl font-bold ${severityColor[analysis.severity]}`}>
          {analysis.carbonKg < 1
            ? `${(analysis.carbonKg * 1000).toFixed(0)}g`
            : `${analysis.carbonKg.toFixed(2)}kg`}
        </span>
        <span className="text-earth-500 text-xs">CO₂</span>
      </div>

      <p className={`text-xs font-medium ${severityColor[analysis.severity]} mb-2`}>
        {analysis.severity.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())} Impact
      </p>

      <p className="text-earth-400 text-xs leading-relaxed">{analysis.summary}</p>

      {/* Mini breakdown */}
      <div className="mt-3 space-y-1.5">
        {analysis.breakdown.slice(0, 2).map((b, i) => (
          <div key={i}>
            <div className="flex justify-between text-xs mb-0.5">
              <span className="text-earth-500">{b.label}</span>
              <span className="text-earth-400">{b.percentage}%</span>
            </div>
            <div className="h-1 bg-earth-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-earth-500 to-leaf rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${b.percentage}%` }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function CompareAnalyzer() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    a: CarbonAnalysis;
    b: CarbonAnalysis;
    winner: "A" | "B";
    savings: number;
  } | null>(null);

  const handleCompare = async () => {
    if (!textA.trim() || !textB.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textA: textA.trim(), textB: textB.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <ArrowLeftRight className="w-5 h-5 text-leaf" />
          <h2 className="font-semibold text-earth-50">Compare Carbon Footprints</h2>
        </div>

        {/* Example pairs */}
        <div className="mb-4">
          <p className="text-xs text-earth-500 mb-2">Quick compare:</p>
          <div className="flex flex-wrap gap-2">
            {COMPARE_EXAMPLES.map(([a, b]) => (
              <button
                key={a}
                onClick={() => { setTextA(a); setTextB(b); setResults(null); }}
                className="text-xs bg-earth-800/60 hover:bg-earth-700/60 border border-earth-700/40 hover:border-leaf/30 text-earth-300 hover:text-earth-100 rounded-full px-3 py-1.5 transition-all"
              >
                {a} vs {b}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-4 items-start">
          <ItemInput label="A" value={textA} onChange={setTextA} disabled={loading} />
          <div className="flex-shrink-0 mt-8 text-earth-600">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <ItemInput label="B" value={textB} onChange={setTextB} disabled={loading} />
        </div>

        <button
          onClick={handleCompare}
          disabled={loading || !textA.trim() || !textB.trim()}
          className="btn-glow mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-earth-500 to-earth-600 hover:from-earth-400 hover:to-earth-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Comparing with Gemini...
            </>
          ) : (
            <>
              <ArrowLeftRight className="w-4 h-4" />
              Compare Carbon Footprints
            </>
          )}
        </button>

        {error && (
          <p className="mt-3 text-red-400 text-sm text-center">{error}</p>
        )}
      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Savings banner */}
            <div className="glass-card p-4 text-center border-leaf/20 bg-leaf/5">
              <p className="text-earth-300 text-sm">
                Choosing{" "}
                <strong className="text-leaf">
                  {results.winner === "A" ? results.a.title : results.b.title}
                </strong>{" "}
                saves{" "}
                <strong className="text-leaf">{results.savings.toFixed(2)} kg CO₂</strong>
                {" "}— that&apos;s{" "}
                <strong className="text-earth-200">
                  {results.winner === "A"
                    ? Math.round((1 - results.a.carbonKg / results.b.carbonKg) * 100)
                    : Math.round((1 - results.b.carbonKg / results.a.carbonKg) * 100)}
                  % less
                </strong>{" "}
                carbon.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <ResultCard
                analysis={results.a}
                isWinner={results.winner === "A"}
                label="Option A"
              />
              <ResultCard
                analysis={results.b}
                isWinner={results.winner === "B"}
                label="Option B"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
