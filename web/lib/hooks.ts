"use client";

import { useEffect, useState } from "react";

/** Ticks every second so countdowns stay live. Returns Date.now() in ms. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function txError(e: unknown): string {
  const err = e as { shortMessage?: string; message?: string } | undefined;
  const msg = err?.shortMessage || err?.message || "Transaction failed";
  if (/user rejected|denied/i.test(msg)) return "You rejected the request.";
  return msg.length > 140 ? msg.slice(0, 140) + "…" : msg;
}
