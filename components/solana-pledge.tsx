"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ExternalLink, CheckCircle2, Wallet } from "lucide-react";

interface SolanaPledgeProps {
  pledgeText: string;
  carbonKg: number;
}

interface PhantomProvider {
  isPhantom: boolean;
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey: { toString(): string } }>;
  disconnect: () => Promise<void>;
  signAndSendTransaction: (tx: unknown) => Promise<{ signature: string }>;
  publicKey: { toString(): string } | null;
}

declare global {
  interface Window {
    solana?: PhantomProvider;
  }
}

type PledgeState = "idle" | "connecting" | "signing" | "done" | "error";

export function SolanaPledge({ pledgeText, carbonKg }: SolanaPledgeProps) {
  const [state, setState] = useState<PledgeState>("idle");
  const [txSig, setTxSig] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const handlePledge = async () => {
    setErrorMsg(null);

    if (!window.solana?.isPhantom) {
      setErrorMsg("Phantom wallet not found. Install it at phantom.app");
      setState("error");
      return;
    }

    try {
      setState("connecting");
      const resp = await window.solana.connect();
      const publicKeyStr = resp.publicKey.toString();
      setWalletAddress(publicKeyStr);

      setState("signing");

      const {
        Connection,
        PublicKey,
        Transaction,
        TransactionInstruction,
        clusterApiUrl,
      } = await import("@solana/web3.js");

      const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
      const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
      const publicKey = new PublicKey(publicKeyStr);

      const memoData = JSON.stringify({
        app: "EcoLens",
        pledge: pledgeText,
        carbonKg,
        ts: new Date().toISOString(),
      });

      const tx = new Transaction().add(
        new TransactionInstruction({
          keys: [{ pubkey: publicKey, isSigner: true, isWritable: false }],
          programId: MEMO_PROGRAM_ID,
          data: Buffer.from(memoData, "utf-8"),
        })
      );

      tx.feePayer = publicKey;
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
      tx.recentBlockhash = blockhash;

      const { signature } = await window.solana.signAndSendTransaction(tx);
      await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight });

      setTxSig(signature);
      setState("done");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Transaction failed";
      setErrorMsg(msg.includes("rejected") ? "Transaction cancelled" : msg);
      setState("error");
    }
  };

  const explorerUrl = txSig
    ? `https://explorer.solana.com/tx/${txSig}?cluster=devnet`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass-card p-5 border border-purple-500/15 bg-gradient-to-br from-purple-500/5 to-earth-900/60"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
          <span className="text-xs">◎</span>
        </div>
        <h4 className="text-sm font-medium text-earth-100">Pledge on Solana</h4>
        <span className="ml-auto text-xs text-purple-400 bg-purple-400/10 rounded-full px-2 py-0.5">
          Devnet
        </span>
      </div>

      <p className="text-xs text-earth-400 mb-4 leading-relaxed">
        Commit to your greener alternative by recording a permanent pledge on the Solana blockchain.
        Your word, on-chain.
      </p>

      <div className="bg-earth-900/50 rounded-lg p-3 mb-4 border border-earth-700/30">
        <p className="text-xs text-earth-300 italic">&ldquo;{pledgeText}&rdquo;</p>
      </div>

      <AnimatePresence mode="wait">
        {state === "done" && explorerUrl ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-3"
          >
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">Pledge recorded on Solana!</span>
            </div>
            {walletAddress && (
              <p className="text-xs text-earth-500 font-mono truncate">
                {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
              </p>
            )}
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View transaction on Solana Explorer
            </a>
          </motion.div>
        ) : state === "error" ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <p className="text-xs text-red-400">{errorMsg}</p>
            {errorMsg?.includes("phantom.app") ? (
              <a
                href="https://phantom.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Install Phantom Wallet
              </a>
            ) : (
              <button
                onClick={() => setState("idle")}
                className="text-xs text-earth-400 hover:text-earth-200 underline"
              >
                Try again
              </button>
            )}
          </motion.div>
        ) : (
          <motion.button
            key="pledge"
            onClick={handlePledge}
            disabled={state !== "idle"}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-500/80 hover:to-purple-600/80 disabled:opacity-60 text-white rounded-xl py-2.5 text-sm font-medium transition-all"
          >
            {state === "connecting" || state === "signing" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {state === "connecting" ? "Connecting wallet..." : "Signing pledge..."}
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                Sign pledge with Phantom
              </>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
