"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function EarthGlobe() {
  const particleContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = particleContainerRef.current;
    if (!container) return;

    const particles: HTMLDivElement[] = [];

    for (let i = 0; i < 20; i++) {
      const p = document.createElement("div");
      const size = Math.random() * 3 + 1;
      p.className = "particle";
      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        animation-duration: ${Math.random() * 15 + 10}s;
        animation-delay: ${Math.random() * -20}s;
        opacity: ${Math.random() * 0.6 + 0.2};
      `;
      container.appendChild(p);
      particles.push(p);
    }

    return () => particles.forEach((p) => p.remove());
  }, []);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 460, height: 460 }}>
      {/* Particle field behind globe */}
      <div
        ref={particleContainerRef}
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ borderRadius: "50%" }}
      />

      {/* Outer glow rings */}
      <motion.div
        className="absolute rounded-full border border-green-500/10"
        style={{ width: 420, height: 420 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute rounded-full border border-green-400/8"
        style={{ width: 460, height: 460 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      />

      {/* Orbit 1 — satellites */}
      <div className="absolute" style={{ width: 380, height: 380 }}>
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        >
          <div
            className="absolute w-3 h-3 rounded-full bg-sky-400/80"
            style={{
              top: "50%",
              left: "-6px",
              marginTop: "-6px",
              boxShadow: "0 0 8px rgba(126,200,227,0.8)",
            }}
          />
        </motion.div>
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <div
            className="absolute w-2 h-2 rounded-full bg-leaf/70"
            style={{
              bottom: "-4px",
              right: "20%",
              boxShadow: "0 0 6px rgba(74,222,128,0.8)",
            }}
          />
        </motion.div>
      </div>

      {/* Globe */}
      <motion.div
        className="earth-globe"
        style={{ width: 340, height: 340 }}
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="earth-landmass" />
        <div className="earth-clouds" />
        <div className="earth-shimmer" />
      </motion.div>

      {/* Atmosphere halo */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 360,
          height: 360,
          background:
            "radial-gradient(circle at 35% 30%, rgba(126,200,227,0.08) 0%, transparent 55%)",
          boxShadow:
            "0 0 60px rgba(74,222,128,0.12), 0 0 120px rgba(74,222,128,0.06)",
        }}
      />
    </div>
  );
}
