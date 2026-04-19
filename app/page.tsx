"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { EarthGlobe } from "@/components/earth-globe";
import { Navigation } from "@/components/navigation";
import { Leaf, Zap, Eye, BarChart3, ArrowRight, Shield, Sparkles } from "lucide-react";

const features = [
  {
    icon: Eye,
    title: "Vision Analysis",
    desc: "Upload any photo — food, shopping haul, car trip — and get instant carbon breakdown powered by Gemini Vision.",
    color: "from-sky-400/20 to-ocean-500/10",
    border: "border-sky-400/20",
    iconColor: "text-sky-400",
  },
  {
    icon: Zap,
    title: "Instant AI Insights",
    desc: "Gemini 2.0 Flash analyzes your choices in seconds, explaining exactly where emissions come from.",
    color: "from-yellow-400/20 to-orange-500/10",
    border: "border-yellow-400/20",
    iconColor: "text-yellow-400",
  },
  {
    icon: BarChart3,
    title: "Personal Dashboard",
    desc: "Track your carbon journey over time. See trends, set goals, and celebrate your wins.",
    color: "from-earth-400/20 to-earth-600/10",
    border: "border-earth-400/20",
    iconColor: "text-earth-300",
  },
  {
    icon: Leaf,
    title: "Greener Alternatives",
    desc: "Every analysis comes with 3 specific, actionable alternatives to shrink your footprint today.",
    color: "from-leaf/20 to-earth-500/10",
    border: "border-leaf/20",
    iconColor: "text-leaf",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    desc: "Auth0-powered authentication keeps your data protected with enterprise-grade security.",
    color: "from-purple-400/20 to-purple-600/10",
    border: "border-purple-400/20",
    iconColor: "text-purple-400",
  },
  {
    icon: Sparkles,
    title: "AI Agent Mode",
    desc: "Our authenticated AI agent acts on your behalf — learning preferences and personalizing every recommendation.",
    color: "from-pink-400/20 to-rose-500/10",
    border: "border-pink-400/20",
    iconColor: "text-pink-400",
  },
];

const stats = [
  { value: "2.5T", label: "Tonnes CO₂ analyzed", suffix: "" },
  { value: "94", label: "Accuracy rate", suffix: "%" },
  { value: "3x", label: "Avg footprint reduction", suffix: "" },
  { value: "15s", label: "Analysis time", suffix: "" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-earth-950 relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-30"
          style={{
            background: "radial-gradient(circle, rgba(26,122,48,0.4) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, rgba(13,66,112,0.5) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <Navigation />

      {/* Hero */}
      <section className="min-h-screen flex flex-col lg:flex-row items-center justify-center gap-12 px-6 pt-24 pb-12 max-w-7xl mx-auto">
        {/* Left: copy */}
        <div className="flex-1 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 bg-earth-800/60 border border-earth-600/30 rounded-full px-4 py-1.5 mb-6 text-sm text-earth-200">
              <span className="w-2 h-2 rounded-full bg-leaf animate-pulse" />
              Earth Day Challenge · April 2025
            </div>

            <h1 className="text-5xl sm:text-6xl font-bold leading-tight text-earth-50 mb-6">
              See your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-leaf to-sky-400">
                carbon impact
              </span>{" "}
              in seconds
            </h1>

            <p className="text-lg text-earth-200 mb-8 leading-relaxed">
              Snap a photo of your meal, describe your commute, or upload a receipt.
              EcoLens uses <strong className="text-leaf">Google Gemini AI</strong> to
              instantly reveal the hidden CO₂ cost of your daily choices — and show
              you exactly how to shrink it.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="/api/auth/login?returnTo=/dashboard"
                className="btn-glow inline-flex items-center gap-2 bg-gradient-to-r from-earth-500 to-earth-600 hover:from-earth-400 hover:to-earth-500 text-white px-6 py-3 rounded-full font-semibold text-base transition-all shadow-lg hover:shadow-green-900/50 hover:-translate-y-0.5"
              >
                Analyze my footprint
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 border border-earth-600/50 text-earth-200 hover:border-leaf/40 hover:text-leaf px-6 py-3 rounded-full font-semibold text-base transition-all"
              >
                View demo
              </Link>
            </div>

            {/* Powered by badges */}
            <div className="flex items-center gap-4 mt-8 flex-wrap">
              <span className="text-earth-400 text-sm">Powered by</span>
              <div className="flex items-center gap-3">
                <div className="bg-earth-800/80 border border-earth-700/50 rounded-lg px-3 py-1.5 text-xs font-medium text-earth-200 flex items-center gap-1.5">
                  <span>🤖</span> Google Gemini 2.0
                </div>
                <div className="bg-earth-800/80 border border-earth-700/50 rounded-lg px-3 py-1.5 text-xs font-medium text-earth-200 flex items-center gap-1.5">
                  <span>🔐</span> Auth0 for Agents
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Globe */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="flex-shrink-0"
        >
          <EarthGlobe />
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-earth-800/40">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl font-bold text-leaf mb-1">
                {s.value}
                <span className="text-earth-300">{s.suffix}</span>
              </div>
              <div className="text-sm text-earth-400">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-earth-50 mb-4">
            Everything you need to go greener
          </h2>
          <p className="text-earth-300 text-lg max-w-2xl mx-auto">
            EcoLens combines cutting-edge AI vision with personal carbon tracking so
            you can make smarter, planet-friendly decisions every day.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`glass-card glass-card-hover p-6 bg-gradient-to-br ${f.color} border ${f.border}`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 bg-earth-900/60 ${f.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-earth-50 mb-2">{f.title}</h3>
                <p className="text-earth-300 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center glass-card p-12 border-earth-600/20 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(74,222,128,0.08) 0%, transparent 70%)",
            }}
          />
          <div className="text-5xl mb-6">🌱</div>
          <h2 className="text-3xl font-bold text-earth-50 mb-4">
            Ready to know your impact?
          </h2>
          <p className="text-earth-300 mb-8 text-lg">
            Join the movement. Every gram of CO₂ you avoid is a gift to the planet.
          </p>
          <a
            href="/api/auth/login?returnTo=/dashboard"
            className="btn-glow inline-flex items-center gap-2 bg-gradient-to-r from-leaf to-earth-400 text-earth-950 px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-green-500/30 hover:-translate-y-1"
          >
            Start for free
            <ArrowRight className="w-5 h-5" />
          </a>
          <p className="text-earth-500 text-sm mt-4">No credit card required · Free forever</p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-earth-800/40 text-center text-earth-500 text-sm">
        <p>
          Built for Earth Day 2025 · Powered by{" "}
          <span className="text-earth-300">Google Gemini</span> &{" "}
          <span className="text-earth-300">Auth0</span>
        </p>
      </footer>
    </div>
  );
}
