"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatEther, formatUnits } from "viem";
import {
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import {
  TransferStatus,
  erc20Abi,
  lassoAbi,
  LASSO_ADDRESS,
  type TransferData,
} from "@/lib/contract";
import {
  formatCountdown,
  secondsLeft,
  shortAddress,
  statusLabel,
} from "@/lib/format";
import { activeChain } from "@/lib/chains";
import { txError, useNow } from "@/lib/hooks";
import { LassoMark } from "./LassoMark";

export function TransferCard({
  id,
  data,
  role,
}: {
  id: bigint;
  data: TransferData;
  role: "sent" | "received";
}) {
  const now = useNow();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [celebrate, setCelebrate] = useState(false);

  const isNative = data.token === "0x0000000000000000000000000000000000000000";
  const { data: meta } = useReadContract({
    address: !isNative ? data.token : undefined,
    abi: erc20Abi,
    functionName: "symbol",
    query: { enabled: !isNative },
  });
  const { data: dec } = useReadContract({
    address: !isNative ? data.token : undefined,
    abi: erc20Abi,
    functionName: "decimals",
    query: { enabled: !isNative },
  });

  const symbol = isNative
    ? activeChain.nativeCurrency.symbol
    : (meta as string) || "tokens";
  const amountStr = isNative
    ? formatEther(data.amount)
    : formatUnits(data.amount, (dec as number) ?? 18);

  const left = secondsLeft(data.unlockTime, now);
  const windowOpen = left > 0;
  const isPending = data.status === TransferStatus.Pending;

  const counterparty = role === "sent" ? data.recipient : data.sender;
  const counterpartyLabel = role === "sent" ? "To" : "From";

  async function run(fn: "cancel" | "claim") {
    setError("");
    if (!publicClient) return;
    setBusy(true);
    try {
      const hash = await writeContractAsync({
        address: LASSO_ADDRESS,
        abi: lassoAbi,
        functionName: fn,
        args: [id],
      });
      await publicClient.waitForTransactionReceipt({ hash });
      if (fn === "cancel") {
        setCelebrate(true);
        setTimeout(() => setCelebrate(false), 2200);
      }
      queryClient.invalidateQueries();
    } catch (e) {
      setError(txError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative panel panel-hover overflow-hidden p-5">
      <AnimatePresence>
        {celebrate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-base/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
              className="text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-gold shadow-glow-gold">
                <LassoMark className="h-7 w-7" />
              </div>
              <div className="mt-3 font-display text-lg font-extrabold text-gold-soft">
                Roped back
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold">{amountStr}</span>
            <span className="text-sm text-muted">{symbol}</span>
          </div>
          <div className="mt-1 text-xs text-muted">
            {counterpartyLabel}{" "}
            <span className="font-mono text-lavender">
              {shortAddress(counterparty)}
            </span>
          </div>
          {data.note && (
            <div className="mt-1 text-xs italic text-muted">“{data.note}”</div>
          )}
        </div>
        <StatusBadge status={data.status} />
      </div>

      {/* action row */}
      <div className="mt-4 border-t border-white/[0.06] pt-4">
        {error && <p className="mb-2 text-xs text-red-300">{error}</p>}

        {isPending && role === "sent" && windowOpen && (
          <div className="flex items-center justify-between gap-3">
            <Countdown left={left} />
            <button
              className="btn-gold px-4 py-2 text-sm"
              disabled={busy}
              onClick={() => run("cancel")}
            >
              {busy ? "Roping…" : "Rope it back"}
            </button>
          </div>
        )}

        {isPending && role === "sent" && !windowOpen && (
          <p className="text-xs text-muted">
            Window closed — it&apos;s now the recipient&apos;s to claim.
          </p>
        )}

        {isPending && role === "received" && windowOpen && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted">Unlocks in</span>
            <span className="chip">{formatCountdown(left)}</span>
          </div>
        )}

        {isPending && role === "received" && !windowOpen && (
          <button
            className="btn-primary w-full py-2 text-sm"
            disabled={busy}
            onClick={() => run("claim")}
          >
            {busy ? "Claiming…" : "Claim funds"}
          </button>
        )}

        {!isPending && (
          <p className="text-xs text-muted">
            {data.status === TransferStatus.Claimed
              ? "Claimed by recipient."
              : "Returned to sender."}
          </p>
        )}
      </div>
    </div>
  );
}

function Countdown({ left }: { left: number }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">
        Cancel window
      </div>
      <div className="font-display text-sm font-bold text-gold-soft">
        {formatCountdown(left)} left
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: number }) {
  const map: Record<number, string> = {
    [TransferStatus.Pending]: "border-purple/40 bg-purple/10 text-glow",
    [TransferStatus.Claimed]: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    [TransferStatus.Cancelled]: "border-gold/40 bg-gold/10 text-gold-soft",
  };
  return (
    <span
      className={
        "rounded-full border px-2.5 py-1 text-[11px] font-semibold " +
        (map[status] || "border-white/10 text-muted")
      }
    >
      {statusLabel[status] || "—"}
    </span>
  );
}
