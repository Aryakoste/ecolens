"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { CarbonAnalyzer } from "@/components/carbon-analyzer";
import { EcoChat } from "@/components/eco-chat";
import { CompareAnalyzer } from "@/components/compare-analyzer";
import { CarbonHistory } from "@/components/carbon-history";
import { BudgetMeter } from "@/components/budget-meter";
import { useAnalysisHistory } from "@/lib/history";
import { Scan, MessageCircle, ArrowLeftRight, Clock } from "lucide-react";
import type { UserProfile } from "@auth0/nextjs-auth0/client";
import Image from "next/image";

type Tab = "analyze" | "compare" | "history" | "chat";

interface DashboardClientProps {
  user: UserProfile;
}

export function DashboardClient({ user }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>("analyze");
  const { history, clearHistory, weeklyKg, loaded } = useAnalysisHistory();

  const tabs: Array<{ id: Tab; label: string; icon: React.ElementType; badge?: number }> = [
    { id: "analyze", label: "Analyze", icon: Scan },
    { id: "compare", label: "Compare", icon: ArrowLeftRight },
    { id: "history", label: "History", icon: Clock, badge: history.length || undefined },
    { id: "chat", label: "AI Chat", icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-earth-950 relative">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-20 right-0 w-96 h-96 opacity-15"
          style={{ background: "radial-gradient(circle, rgba(26,122,48,0.5) 0%, transparent 70%)", filter: "blur(80px)" }}
        />
        <div
          className="absolute bottom-0 left-10 w-80 h-80 opacity-10"
          style={{ background: "radial-gradient(circle, rgba(13,66,112,0.6) 0%, transparent 70%)", filter: "blur(100px)" }}
        />
      </div>

      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 pt-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-earth-50">
              Your Carbon Dashboard
            </h1>
            <p className="text-earth-400 text-sm mt-1">
              AI-powered insights to help you live more sustainably
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-3 glass-card px-4 py-2 border-earth-700/30">
            {user.picture && (
              <Image src={user.picture} alt={user.name ?? "User"} width={28} height={28} className="rounded-full" />
            )}
            <div className="text-right">
              <p className="text-sm font-medium text-earth-100">{user.name}</p>
              <p className="text-xs text-earth-400">Auth0 verified</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-leaf" />
          </div>
        </motion.div>

        {/* Tab bar */}
        <div className="flex gap-1 mb-6 p-1 bg-earth-900/60 rounded-xl border border-earth-800/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all relative
                  ${activeTab === tab.id
                    ? "bg-earth-700/80 text-earth-50 shadow-sm"
                    : "text-earth-400 hover:text-earth-200"
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-leaf text-earth-950 text-xs flex items-center justify-center font-bold">
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop 3-column layout for Analyze + Chat */}
        {activeTab === "analyze" && (
          <div className="hidden lg:grid lg:grid-cols-12 gap-6">
            {/* Left sidebar: Budget + mini history */}
            <div className="lg:col-span-3 space-y-4">
              {loaded && <BudgetMeter weeklyKg={weeklyKg} />}
              {loaded && history.length > 0 && (
                <div className="glass-card border-earth-700/30">
                  <div className="px-4 py-3 border-b border-earth-700/20">
                    <p className="text-xs text-earth-400 font-medium uppercase tracking-wider">Recent</p>
                  </div>
                  <div className="divide-y divide-earth-700/20">
                    {history.slice(0, 4).map((item) => (
                      <div key={item.id} className="px-4 py-2.5 flex items-center justify-between">
                        <p className="text-xs text-earth-300 truncate flex-1 mr-2">
                          {item.analysis.title}
                        </p>
                        <span className="text-xs font-medium text-earth-400 flex-shrink-0">
                          {item.analysis.carbonKg < 1
                            ? `${(item.analysis.carbonKg * 1000).toFixed(0)}g`
                            : `${item.analysis.carbonKg.toFixed(1)}kg`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!loaded && (
                <div className="glass-card p-4 shimmer-bg rounded-xl h-32" />
              )}
            </div>

            {/* Center: Analyzer */}
            <div className="lg:col-span-5">
              <CarbonAnalyzer />
            </div>

            {/* Right: Chat */}
            <div className="lg:col-span-4">
              <EcoChat />
            </div>
          </div>
        )}

        {/* Mobile + non-analyze tabs */}
        <div className={activeTab === "analyze" ? "lg:hidden" : ""}>
          {activeTab === "analyze" && (
            <div className="space-y-4">
              {loaded && <BudgetMeter weeklyKg={weeklyKg} />}
              <CarbonAnalyzer />
            </div>
          )}
          {activeTab === "compare" && <CompareAnalyzer />}
          {activeTab === "history" && (
            <div className="space-y-4">
              {loaded && <BudgetMeter weeklyKg={weeklyKg} />}
              {loaded && (
                <CarbonHistory history={history} onClear={clearHistory} />
              )}
            </div>
          )}
          {activeTab === "chat" && <EcoChat />}
        </div>

        {/* Full-width Compare and History on desktop too */}
        {activeTab === "compare" && (
          <div className="hidden lg:block">
            <div className="max-w-3xl mx-auto">
              <CompareAnalyzer />
            </div>
          </div>
        )}
        {activeTab === "history" && (
          <div className="hidden lg:grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              {loaded && <BudgetMeter weeklyKg={weeklyKg} />}
            </div>
            <div className="lg:col-span-8">
              {loaded && <CarbonHistory history={history} onClear={clearHistory} />}
            </div>
          </div>
        )}
        {activeTab === "chat" && (
          <div className="hidden lg:block max-w-2xl mx-auto">
            <EcoChat />
          </div>
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 pt-6 border-t border-earth-800/40 flex flex-wrap items-center justify-center gap-4 text-xs text-earth-500"
        >
          <span>EcoLens · Earth Day Challenge 2025</span>
          <span>·</span>
          <span className="flex items-center gap-1">🤖 Google Gemini 2.0 Flash</span>
          <span>·</span>
          <span className="flex items-center gap-1">🔐 Auth0 for Agents</span>
          <span>·</span>
          <span className="flex items-center gap-1">◎ Solana Devnet</span>
        </motion.div>
      </div>
    </div>
  );
}
