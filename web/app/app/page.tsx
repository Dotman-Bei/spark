"use client";

import { useAccount } from "wagmi";
import { SendForm } from "@/components/SendForm";
import { TransfersPanel } from "@/components/TransfersPanel";
import { ConnectButton } from "@/components/ConnectButton";
import { LassoMark } from "@/components/LassoMark";
import { IS_CONFIGURED } from "@/lib/contract";
import { activeChain } from "@/lib/chains";

export default function AppPage() {
  const { isConnected, chainId } = useAccount();
  const wrongNetwork = isConnected && chainId !== activeChain.id;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <div className="mb-10">
        <p className="eyebrow mb-4">Safe send · {activeChain.name}</p>
        <h1 className="display-tight text-4xl font-extrabold sm:text-5xl">Lasso</h1>
        <p className="mt-3 text-lg text-muted">
          Send with a safety window. Rope it back before it&apos;s claimed.
        </p>
      </div>

      {!IS_CONFIGURED ? (
        <NotConfigured />
      ) : !isConnected ? (
        <ConnectPrompt />
      ) : wrongNetwork ? (
        <WrongNetwork />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <SendForm />
          <TransfersPanel />
        </div>
      )}
    </main>
  );
}

function StatePanelIcon() {
  return (
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple/15 ring-1 ring-purple/40">
      <LassoMark className="h-7 w-7" />
    </div>
  );
}

function ConnectPrompt() {
  return (
    <div className="panel flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <StatePanelIcon />
      <h2 className="text-xl font-bold">Connect your wallet to start</h2>
      <p className="max-w-sm text-sm text-muted">
        Connect a Monad wallet to send protected transfers and manage the ones
        addressed to you.
      </p>
      <ConnectButton />
    </div>
  );
}

function WrongNetwork() {
  return (
    <div className="panel flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <StatePanelIcon />
      <h2 className="text-xl font-bold">You&apos;re on the wrong network</h2>
      <p className="max-w-sm text-sm text-muted">
        Lasso is running on {activeChain.name}. Switch networks to continue.
      </p>
      <ConnectButton />
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="panel px-6 py-14">
      <div className="mx-auto max-w-lg text-center">
        <StatePanelIcon />
        <h2 className="mt-4 text-xl font-bold">Contract not configured</h2>
        <p className="mt-2 text-sm text-muted">
          Deploy the Lasso contract, then set{" "}
          <code className="rounded bg-black/40 px-1.5 py-0.5 text-lavender">
            NEXT_PUBLIC_LASSO_ADDRESS
          </code>{" "}
          in <span className="text-lavender">web/.env.local</span>.
        </p>
        <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 text-left text-xs text-muted">
{`# 1. deploy (from the contracts folder)
cd contracts
npm run deploy:testnet

# 2. paste the printed address into web/.env.local
NEXT_PUBLIC_LASSO_ADDRESS=0x...
NEXT_PUBLIC_CHAIN=testnet

# 3. restart the dev server`}
        </pre>
      </div>
    </div>
  );
}
