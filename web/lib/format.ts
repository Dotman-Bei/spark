import { activeChain } from "./chains";
import { TransferStatus } from "./contract";

export function shortAddress(addr?: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function isAddress(value: string): value is `0x${string}` {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

export function explorerAddress(addr: string): string {
  return `${activeChain.blockExplorers?.default.url}/address/${addr}`;
}

export function explorerTx(hash: string): string {
  return `${activeChain.blockExplorers?.default.url}/tx/${hash}`;
}

/** Seconds remaining until `unlockTime` (0 if already elapsed). */
export function secondsLeft(unlockTime: bigint, nowMs: number): number {
  const diff = Number(unlockTime) * 1000 - nowMs;
  return diff > 0 ? Math.ceil(diff / 1000) : 0;
}

export function formatCountdown(totalSeconds: number): string {
  if (totalSeconds <= 0) return "0s";
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export const statusLabel: Record<number, string> = {
  [TransferStatus.Pending]: "Pending",
  [TransferStatus.Claimed]: "Claimed",
  [TransferStatus.Cancelled]: "Roped back",
};

export const DELAY_PRESETS: { label: string; seconds: number; hint?: string }[] = [
  { label: "1 minute", seconds: 60, hint: "great for demos" },
  { label: "10 minutes", seconds: 600 },
  { label: "1 hour", seconds: 3600 },
  { label: "6 hours", seconds: 21600 },
  { label: "1 day", seconds: 86400 },
];
