"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { parseEther, parseUnits } from "viem";
import {
  LASSO_ADDRESS,
  NATIVE_TOKEN,
  erc20Abi,
  lassoAbi,
} from "@/lib/contract";
import { DELAY_PRESETS, isAddress } from "@/lib/format";
import { txError } from "@/lib/hooks";
import { activeChain } from "@/lib/chains";

type Asset = "native" | "token";
type Phase = "idle" | "approving" | "sending" | "confirming" | "success" | "error";

export function SendForm() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  const [asset, setAsset] = useState<Asset>("native");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [tokenAddr, setTokenAddr] = useState("");
  const [delayIdx, setDelayIdx] = useState(2); // default: 1 hour
  const [note, setNote] = useState("");

  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");

  const isToken = asset === "token";
  const validToken = isToken && isAddress(tokenAddr);

  const { data: symbol } = useReadContract({
    address: validToken ? (tokenAddr as `0x${string}`) : undefined,
    abi: erc20Abi,
    functionName: "symbol",
    query: { enabled: validToken },
  });

  const symbolLabel = isToken ? (symbol as string) || "tokens" : activeChain.nativeCurrency.symbol;

  const recipientError = useMemo(() => {
    if (!recipient) return "";
    if (!isAddress(recipient)) return "That doesn't look like a valid address.";
    if (address && recipient.toLowerCase() === address.toLowerCase())
      return "You can't send to yourself.";
    return "";
  }, [recipient, address]);

  const canSubmit =
    !!address &&
    isAddress(recipient) &&
    !recipientError &&
    Number(amount) > 0 &&
    (!isToken || validToken) &&
    (phase === "idle" || phase === "error" || phase === "success");

  async function handleSubmit() {
    setError("");
    if (!publicClient || !address) return;
    if (!isAddress(recipient)) return setError("Enter a valid recipient address.");
    if (!(Number(amount) > 0)) return setError("Enter an amount greater than zero.");

    const delaySeconds = BigInt(DELAY_PRESETS[delayIdx].seconds);

    try {
      let amountWei: bigint;
      let token: `0x${string}` = NATIVE_TOKEN;
      let value = 0n;

      if (isToken) {
        token = tokenAddr as `0x${string}`;
        const decimals = (await publicClient.readContract({
          address: token,
          abi: erc20Abi,
          functionName: "decimals",
        })) as number;
        amountWei = parseUnits(amount, decimals);

        // approve if the escrow can't yet pull the tokens
        const allowance = (await publicClient.readContract({
          address: token,
          abi: erc20Abi,
          functionName: "allowance",
          args: [address, LASSO_ADDRESS],
        })) as bigint;

        if (allowance < amountWei) {
          setPhase("approving");
          const approveHash = await writeContractAsync({
            address: token,
            abi: erc20Abi,
            functionName: "approve",
            args: [LASSO_ADDRESS, amountWei],
          });
          await publicClient.waitForTransactionReceipt({ hash: approveHash });
        }
      } else {
        amountWei = parseEther(amount);
        value = amountWei;
      }

      setPhase("sending");
      const hash = await writeContractAsync({
        address: LASSO_ADDRESS,
        abi: lassoAbi,
        functionName: "createTransfer",
        args: [recipient as `0x${string}`, token, amountWei, delaySeconds, note],
        value,
      });

      setPhase("confirming");
      await publicClient.waitForTransactionReceipt({ hash });

      setPhase("success");
      setAmount("");
      setNote("");
      setRecipient("");
      queryClient.invalidateQueries();
      setTimeout(() => setPhase("idle"), 4000);
    } catch (e) {
      setError(txError(e));
      setPhase("error");
    }
  }

  const busy = phase === "approving" || phase === "sending" || phase === "confirming";
  const busyLabel =
    phase === "approving"
      ? `Approving ${symbolLabel}…`
      : phase === "confirming"
      ? "Confirming…"
      : "Protecting…";

  return (
    <div className="panel p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Protect a transfer</h2>
        <span className="chip">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> undo window
        </span>
      </div>

      {/* asset toggle */}
      <div className="mt-5 inline-flex rounded-xl border border-white/10 bg-black/30 p-1 text-sm">
        <button
          onClick={() => setAsset("native")}
          className={
            "rounded-lg px-4 py-1.5 font-medium transition " +
            (asset === "native" ? "bg-purple text-white" : "text-muted hover:text-ink")
          }
        >
          {activeChain.nativeCurrency.symbol}
        </button>
        <button
          onClick={() => setAsset("token")}
          className={
            "rounded-lg px-4 py-1.5 font-medium transition " +
            (asset === "token" ? "bg-purple text-white" : "text-muted hover:text-ink")
          }
        >
          ERC-20
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {isToken && (
          <div>
            <label className="label">Token address</label>
            <input
              className="input font-mono text-sm"
              placeholder="0x…"
              value={tokenAddr}
              onChange={(e) => setTokenAddr(e.target.value.trim())}
            />
          </div>
        )}

        <div>
          <label className="label">Recipient</label>
          <input
            className="input font-mono text-sm"
            placeholder="0x… the address you're sending to"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value.trim())}
          />
          {recipientError && (
            <p className="mt-1.5 text-xs text-red-300">{recipientError}</p>
          )}
        </div>

        <div>
          <label className="label">Amount ({symbolLabel})</label>
          <input
            className="input"
            inputMode="decimal"
            placeholder="0.0"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value.replace(/[^0-9.]/g, ""))
            }
          />
        </div>

        <div>
          <label className="label">Cancel window</label>
          <div className="flex flex-wrap gap-2">
            {DELAY_PRESETS.map((p, i) => (
              <button
                key={p.label}
                onClick={() => setDelayIdx(i)}
                className={
                  "rounded-lg border px-3 py-1.5 text-sm transition " +
                  (delayIdx === i
                    ? "border-gold/60 bg-gold/10 text-gold-soft"
                    : "border-white/10 bg-black/20 text-muted hover:border-white/25 hover:text-ink")
                }
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            You can rope the funds back any time within this window.
          </p>
        </div>

        <div>
          <label className="label">Note (optional)</label>
          <input
            className="input"
            placeholder="e.g. rent, payback, gm"
            maxLength={40}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <button
          className="btn-primary w-full"
          disabled={!canSubmit || busy}
          onClick={handleSubmit}
        >
          {busy ? (
            <>
              <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
              {busyLabel}
            </>
          ) : (
            "Protect transfer →"
          )}
        </button>

        <AnimatePresence>
          {phase === "success" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
            >
              🎯 Transfer protected. It&apos;s now in your{" "}
              <span className="font-semibold">Sent</span> list — rope it back any
              time before the window closes.
            </motion.div>
          )}
          {error && phase === "error" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
