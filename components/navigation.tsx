"use client";

import Link from "next/link";
import { useUser } from "@auth0/nextjs-auth0/client";
import { motion } from "framer-motion";
import Image from "next/image";

export function Navigation() {
  const { user, isLoading } = useUser();

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-earth-400 to-ocean-500 flex items-center justify-center text-sm font-bold shadow-lg group-hover:shadow-green-500/30 transition-shadow">
            🌍
          </div>
          <span className="font-semibold text-earth-100 text-lg tracking-tight">
            Eco<span className="text-leaf">Lens</span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-earth-200 hover:text-leaf transition-colors text-sm font-medium hidden sm:block"
          >
            Dashboard
          </Link>

          {isLoading ? (
            <div className="w-8 h-8 rounded-full shimmer-bg" />
          ) : user ? (
            <div className="flex items-center gap-3">
              {user.picture && (
                <Image
                  src={user.picture}
                  alt={user.name ?? "User"}
                  width={32}
                  height={32}
                  className="rounded-full border border-earth-600"
                />
              )}
              <a
                href="/api/auth/logout"
                className="text-earth-300 hover:text-red-400 transition-colors text-sm"
              >
                Sign out
              </a>
            </div>
          ) : (
            <a
              href="/api/auth/login"
              className="btn-glow bg-earth-600 hover:bg-earth-500 text-earth-50 px-4 py-2 rounded-full text-sm font-medium transition-all hover:shadow-lg hover:shadow-green-900/50"
            >
              Sign in
            </a>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
