"use client";

import { useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { lassoAbi, LASSO_ADDRESS, type TransferData } from "@/lib/contract";
import { TransferCard } from "./TransferCard";

type Tab = "sent" | "received";
type ReadResult = [readonly bigint[], readonly TransferData[]] | undefined;

export function TransfersPanel() {
  const { address } = useAccount();
  const [tab, setTab] = useState<Tab>("sent");

  const sent = useReadContract({
    address: LASSO_ADDRESS,
    abi: lassoAbi,
    functionName: "getSentTransfers",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8000 },
  });

  const received = useReadContract({
    address: LASSO_ADDRESS,
    abi: lassoAbi,
    functionName: "getReceivedTransfers",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8000 },
  });

  const active = tab === "sent" ? sent : received;
  const result = active.data as ReadResult;
  const ids = result?.[0] ?? [];
  const items = result?.[1] ?? [];

  // newest first
  const rows = ids
    .map((id, i) => ({ id, data: items[i] }))
    .reverse();

  return (
    <div className="panel p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Your transfers</h2>
        <div className="inline-flex rounded-xl border border-white/10 bg-black/30 p-1 text-sm">
          {(["sent", "received"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={
                "rounded-lg px-4 py-1.5 font-medium capitalize transition " +
                (tab === t ? "bg-purple text-white" : "text-muted hover:text-ink")
              }
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {active.isLoading && (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]"
              />
            ))}
          </div>
        )}

        {!active.isLoading && rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center">
            <div className="text-3xl">{tab === "sent" ? "🪢" : "📭"}</div>
            <p className="mt-3 text-sm text-muted">
              {tab === "sent"
                ? "No protected transfers yet. Send one and it'll show up here."
                : "Nothing addressed to you yet."}
            </p>
          </div>
        )}

        {rows.map(
          ({ id, data }) =>
            data && (
              <TransferCard
                key={id.toString()}
                id={id}
                data={data}
                role={tab}
              />
            )
        )}
      </div>
    </div>
  );
}
