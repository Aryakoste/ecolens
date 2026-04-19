"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-earth-950 flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-7xl mb-6 animate-float inline-block">🌍</div>
        <h1 className="text-4xl font-bold text-earth-50 mb-3">Page not found</h1>
        <p className="text-earth-300 mb-8 max-w-sm">
          This page seems to have drifted off into space. Let&apos;s get you back to Earth.
        </p>
        <Link
          href="/"
          className="btn-glow inline-flex items-center gap-2 bg-earth-600 hover:bg-earth-500 text-white px-6 py-3 rounded-full font-medium transition-all"
        >
          Return home
        </Link>
      </motion.div>
    </div>
  );
}
