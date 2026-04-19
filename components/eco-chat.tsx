"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, Bot, User } from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
  streaming?: boolean;
}

const STARTER_QUESTIONS = [
  "What's the carbon footprint of one cup of coffee?",
  "How can I reduce my commute emissions?",
  "Is solar energy worth it for my home?",
  "What foods have the lowest carbon impact?",
];

export function EcoChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content:
        "Hello! I'm your EcoLens AI agent. Ask me anything about carbon footprints, climate impact, or how to live more sustainably. I'm here to help you make greener choices! 🌱",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text },
      { role: "model", content: "", streaming: true },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "model", content: full, streaming: true };
          return updated;
        });
      }

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "model", content: full };
        return updated;
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "model",
          content: "Sorry, I ran into an issue. Please try again.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card flex flex-col" style={{ height: "520px" }}>
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b border-earth-700/30">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-earth-500 to-ocean-600 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-earth-100">EcoLens Agent</p>
          <p className="text-xs text-earth-400">Powered by Gemini · Secured by Auth0</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-leaf animate-pulse" />
          <span className="text-xs text-earth-400">Streaming</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center
              ${msg.role === "user"
                ? "bg-earth-600 text-earth-100"
                : "bg-gradient-to-br from-earth-500 to-ocean-600 text-white"
              }`}
            >
              {msg.role === "user" ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                <Bot className="w-3.5 h-3.5" />
              )}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed
              ${msg.role === "user"
                ? "bg-earth-700/60 text-earth-100 rounded-tr-sm"
                : "bg-earth-800/60 border border-earth-700/30 text-earth-200 rounded-tl-sm"
              }`}
            >
              {msg.content}
              {msg.streaming && msg.content && (
                <span className="inline-block w-0.5 h-3.5 bg-leaf ml-0.5 animate-pulse align-middle" />
              )}
              {msg.streaming && !msg.content && (
                <span className="flex gap-1 items-center h-4">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-earth-400 inline-block"
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </span>
              )}
            </div>
          </motion.div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Starters */}
      <AnimatePresence>
        {messages.length === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 pb-2 flex flex-wrap gap-2"
          >
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="text-xs bg-earth-800/60 hover:bg-earth-700/60 border border-earth-700/40 hover:border-leaf/30 text-earth-300 hover:text-earth-100 rounded-full px-3 py-1.5 transition-all"
              >
                {q}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-3 border-t border-earth-700/30">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
            placeholder="Ask about any carbon footprint..."
            disabled={loading}
            className="eco-input flex-1 bg-earth-900/60 border border-earth-700/50 rounded-xl px-4 py-2 text-sm text-earth-100 placeholder-earth-500 transition-all disabled:opacity-60"
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            className="btn-glow w-9 h-9 rounded-xl bg-earth-600 hover:bg-earth-500 disabled:opacity-40 text-white flex items-center justify-center transition-all"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
