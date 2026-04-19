"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type CarbonAnalysis } from "@/lib/gemini";
import {
  Leaf, Zap, Car, ShoppingBag, Trash2, Globe,
  ArrowRight, Share2, Download, Loader2,
} from "lucide-react";
import { SolanaPledge } from "./solana-pledge";

const categoryIcons: Record<string, React.ElementType> = {
  food: Leaf, transport: Car, energy: Zap,
  shopping: ShoppingBag, waste: Trash2, other: Globe,
};
const categoryColors: Record<string, string> = {
  food: "text-green-400", transport: "text-blue-400", energy: "text-yellow-400",
  shopping: "text-purple-400", waste: "text-orange-400", other: "text-teal-400",
};

const severityConfig = {
  low: { label: "Low Impact", color: "text-green-400", bg: "severity-bg-low", bar: "bg-green-400", glow: "shadow-green-500/20", percent: 20 },
  medium: { label: "Moderate Impact", color: "text-yellow-400", bg: "severity-bg-medium", bar: "bg-yellow-400", glow: "shadow-yellow-500/20", percent: 45 },
  high: { label: "High Impact", color: "text-orange-400", bg: "severity-bg-high", bar: "bg-orange-400", glow: "shadow-orange-500/20", percent: 70 },
  very_high: { label: "Very High Impact", color: "text-red-400", bg: "severity-bg-very_high", bar: "bg-red-400", glow: "shadow-red-500/20", percent: 95 },
};

export function ImpactResult({ analysis }: { analysis: CarbonAnalysis }) {
  const severity = severityConfig[analysis.severity];
  const CategoryIcon = categoryIcons[analysis.category] ?? Globe;
  const iconColor = categoryColors[analysis.category] ?? "text-teal-400";
  const cardRef = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    setSharing(true);
    try {
      const { toPng } = await import("html-to-image");
      const node = cardRef.current;
      if (!node) return;
      const dataUrl = await toPng(node, { quality: 0.95, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `ecolens-${analysis.title.toLowerCase().replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // fallback: copy text
      await navigator.clipboard.writeText(
        `🌍 EcoLens Carbon Analysis: ${analysis.title}\n${analysis.carbonKg.toFixed(1)} kg CO₂ — ${severity.label}\n${analysis.equivalent}`
      );
    } finally {
      setSharing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="space-y-4"
      >
        {/* Share card (captured by html-to-image) */}
        <div
          ref={cardRef}
          className={`glass-card p-6 border ${severity.bg} shadow-xl ${severity.glow}`}
          style={{ background: "linear-gradient(135deg, #0a2310 0%, #03111f 100%)" }}
        >
          {/* Card header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-earth-900/60 flex items-center justify-center ${iconColor}`}>
                <CategoryIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-earth-50 text-lg">{analysis.title}</h3>
                <span className={`text-sm font-medium ${severity.color}`}>{severity.label}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-earth-50">
                {analysis.carbonKg < 1
                  ? `${(analysis.carbonKg * 1000).toFixed(0)}g`
                  : `${analysis.carbonKg.toFixed(1)}kg`}
              </div>
              <div className="text-sm text-earth-400">CO₂ equivalent</div>
            </div>
          </div>

          {/* Impact bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-earth-400 mb-1.5">
              <span>Carbon impact</span>
              <span>{analysis.rating}/10</span>
            </div>
            <div className="h-2.5 bg-earth-800/80 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${severity.bar} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${severity.percent}%` }}
                transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              />
            </div>
          </div>

          <p className="text-earth-300 text-sm leading-relaxed">{analysis.summary}</p>

          <div className="mt-4 flex items-center gap-2 bg-earth-900/40 rounded-lg p-3">
            <span className="text-xl">⚖️</span>
            <span className="text-sm text-earth-300">
              Equivalent to{" "}
              <strong className="text-earth-100">{analysis.equivalent}</strong>
            </span>
          </div>

          {/* EcoLens brand watermark for shared cards */}
          <div className="mt-3 flex items-center gap-1.5 justify-end">
            <span className="text-xs text-earth-600">🌍 EcoLens AI</span>
          </div>
        </div>

        {/* Share button */}
        <div className="flex gap-3">
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2 border border-earth-700/50 hover:border-earth-500/60 text-earth-300 hover:text-earth-100 rounded-xl py-2.5 text-sm font-medium transition-all hover:bg-earth-800/40"
          >
            {sharing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            Share result
          </button>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex items-center justify-center gap-2 border border-earth-700/50 hover:border-earth-500/60 text-earth-300 hover:text-earth-100 rounded-xl px-4 py-2.5 text-sm font-medium transition-all hover:bg-earth-800/40"
            title="Download as PNG"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>

        {/* Breakdown */}
        {analysis.breakdown.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-5"
          >
            <h4 className="font-medium text-earth-100 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-leaf" />
              Emission Breakdown
            </h4>
            <div className="space-y-3">
              {analysis.breakdown.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-earth-300">{item.label}</span>
                    <span className="text-earth-200 font-medium">
                      {item.kg < 1
                        ? `${(item.kg * 1000).toFixed(0)}g`
                        : `${item.kg.toFixed(2)}kg`}
                    </span>
                  </div>
                  <div className="h-1.5 bg-earth-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-earth-500 to-leaf rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Alternatives */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-5"
        >
          <h4 className="font-medium text-earth-100 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-leaf" />
            Greener Alternatives
          </h4>
          <div className="space-y-3">
            {analysis.alternatives.map((alt, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex gap-3 p-3 bg-earth-900/40 rounded-lg border border-earth-700/30 hover:border-earth-600/40 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-earth-100 text-sm font-medium">{alt.action}</p>
                  <p className="text-earth-400 text-xs mt-0.5">{alt.impact}</p>
                  <span className="inline-block mt-1 text-xs font-medium text-green-400 bg-green-400/10 rounded-full px-2 py-0.5">
                    {alt.reduction}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Solana pledge */}
        <SolanaPledge
          pledgeText={`I pledge to: ${analysis.alternatives[0]?.action ?? "reduce my carbon footprint"} — verified by EcoLens`}
          carbonKg={analysis.carbonKg}
        />
      </motion.div>
    </AnimatePresence>
  );
}
