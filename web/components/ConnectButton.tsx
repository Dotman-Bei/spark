"use client";

import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { useState } from "react";
import { activeChain } from "@/lib/chains";
import { shortAddress } from "@/lib/format";

export function ConnectButton() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [open, setOpen] = useState(false);

  const injected = connectors[0];
  const wrongNetwork = isConnected && chainId !== activeChain.id;

  if (!isConnected) {
    return (
      <button
        className="btn-primary"
        disabled={isPending || !injected}
        onClick={() => injected && connect({ connector: injected })}
      >
        {isPending ? "Connecting…" : "Connect wallet"}
      </button>
    );
  }

  if (wrongNetwork) {
    return (
      <button
        className="btn-gold"
        onClick={() => switchChain({ chainId: activeChain.id })}
      >
        Switch to {activeChain.name}
      </button>
    );
  }

  return (
    <div className="relative">
      <button className="btn-ghost" onClick={() => setOpen((v) => !v)}>
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        {shortAddress(address)}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-white/10 bg-surface shadow-panel">
          <button
            className="w-full px-4 py-3 text-left text-sm text-muted transition hover:bg-white/5 hover:text-ink"
            onClick={() => {
              disconnect();
              setOpen(false);
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
