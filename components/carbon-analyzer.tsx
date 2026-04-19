"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Send, X, ImageIcon, Loader2, Sparkles, Mic, MicOff } from "lucide-react";
import { type CarbonAnalysis } from "@/lib/gemini";
import { useAnalysisHistory } from "@/lib/history";
import { ImpactResult } from "./impact-result";
import confetti from "canvas-confetti";

const EXAMPLE_PROMPTS = [
  "A beef burger with fries and a large soda",
  "Flying from New York to London economy class",
  "A cotton t-shirt made in Bangladesh",
  "Driving 30 km in a petrol car",
  "Running a desktop computer for 8 hours",
  "A hot shower for 15 minutes",
];

interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
declare global {
  interface Window {
    SpeechRecognition: { new(): ISpeechRecognition };
    webkitSpeechRecognition: { new(): ISpeechRecognition };
  }
}

export function CarbonAnalyzer() {
  const [text, setText] = useState("");
  const [image, setImage] = useState<{
    base64: string;
    mimeType: string;
    preview: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CarbonAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const { addItem } = useAnalysisHistory();

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" &&
        ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
    );
  }, []);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPEG, PNG, WebP)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImage({ base64: dataUrl.split(",")[1], mimeType: file.type, preview: dataUrl });
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0][0].transcript;
      setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setListening(true);
  };

  const handleAnalyze = async () => {
    if (!text.trim() && !image) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim() || undefined,
          imageBase64: image?.base64,
          imageMimeType: image?.mimeType,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      const analysis: CarbonAnalysis = data.analysis;
      setResult(analysis);
      addItem(text.trim() || "Image analysis", analysis, !!image);

      if (analysis.severity === "low") {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#4ade80", "#22c55e", "#16a34a", "#7ec8e3", "#bbf0ca"],
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-leaf" />
          <h2 className="font-semibold text-earth-50">Analyze Carbon Footprint</h2>
          <span className="text-xs text-earth-400 ml-auto hidden sm:block">⌘+Enter to analyze</span>
        </div>

        {/* Text + voice input */}
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAnalyze(); }}
            placeholder={
              listening
                ? "Listening... speak now"
                : "Describe what you want to analyze, or drop an image below..."
            }
            rows={3}
            className={`eco-input w-full bg-earth-900/60 border rounded-xl px-4 py-3 pr-12 text-earth-100 placeholder-earth-500 resize-none text-sm transition-all
              ${listening ? "border-red-400/50 ring-1 ring-red-400/20" : "border-earth-700/50"}`}
          />
          {speechSupported && (
            <button
              onClick={toggleVoice}
              title={listening ? "Stop listening" : "Voice input"}
              className={`absolute right-3 top-3 w-7 h-7 rounded-lg flex items-center justify-center transition-all
                ${listening
                  ? "bg-red-500/20 text-red-400 animate-pulse"
                  : "bg-earth-800/60 text-earth-400 hover:text-earth-200 hover:bg-earth-700/60"
                }`}
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Image upload */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !image && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl transition-all cursor-pointer
            ${dragOver
              ? "border-leaf/60 bg-earth-800/60"
              : image
              ? "border-earth-600/40 cursor-default"
              : "border-earth-700/40 hover:border-earth-600/60 hover:bg-earth-900/40"
            }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
          />
          <AnimatePresence mode="wait">
            {image ? (
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative p-3 flex items-center gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.preview}
                  alt="Upload preview"
                  className="w-16 h-16 object-cover rounded-lg border border-earth-700/50"
                />
                <div className="flex-1">
                  <p className="text-sm text-earth-200 font-medium">Image ready for analysis</p>
                  <p className="text-xs text-earth-400 mt-0.5">Gemini Vision will analyze this</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setImage(null); }}
                  className="w-7 h-7 rounded-full bg-earth-800 hover:bg-red-900/50 flex items-center justify-center text-earth-400 hover:text-red-400 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-5 flex flex-col items-center gap-2 text-center"
              >
                <div className="w-10 h-10 rounded-xl bg-earth-800/60 flex items-center justify-center text-earth-400">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-earth-300 font-medium">
                    Drop an image or{" "}
                    <span className="text-leaf underline underline-offset-2">browse</span>
                  </p>
                  <p className="text-xs text-earth-500 mt-0.5">
                    Food, receipt, car, product — anything
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleAnalyze}
            disabled={loading || (!text.trim() && !image)}
            className="btn-glow flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-earth-500 to-earth-600 hover:from-earth-400 hover:to-earth-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-green-900/40"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing with Gemini...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Analyze Carbon Footprint
              </>
            )}
          </button>
          {image && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl border border-earth-700/50 text-earth-400 hover:text-earth-200 hover:border-earth-600 transition-colors"
            >
              <Upload className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Example prompts */}
      {!result && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <p className="text-xs text-earth-500 mb-3 px-1">Try an example:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => { setText(p); setResult(null); }}
                className="text-xs bg-earth-800/60 hover:bg-earth-700/60 border border-earth-700/40 hover:border-earth-600/50 text-earth-300 hover:text-earth-100 rounded-full px-3 py-1.5 transition-all"
              >
                {p}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-card p-4 border border-red-500/30 bg-red-900/20 flex items-center gap-3"
          >
            <span className="text-lg">⚠️</span>
            <p className="text-red-300 text-sm">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto text-earth-500 hover:text-earth-300">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-card p-8 text-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-earth-700" />
                <div className="absolute inset-0 rounded-full border-2 border-leaf border-t-transparent animate-spin" />
                <div
                  className="absolute inset-2 rounded-full border border-earth-600/50 border-t-transparent animate-spin"
                  style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-xl">🌍</span>
              </div>
              <div>
                <p className="text-earth-200 font-medium">Gemini AI is analyzing...</p>
                <p className="text-earth-400 text-sm mt-1">Calculating emissions from all sources</p>
              </div>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-leaf"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {result && !loading && <ImpactResult analysis={result} />}
    </div>
  );
}
