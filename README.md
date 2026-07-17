# 🤠 Lasso

### Rope your tokens back before they're gone.

Lasso gives every onchain transfer a **safety window**. Send on [Monad](https://monad.xyz),
and if you got the address wrong — or just changed your mind — you can pull the
funds straight back before they're ever claimed.

> Built for the **Spark** hackathon · theme: *build anything onchain that solves a personal problem.*

---

## The problem (a personal one)

Everyone in crypto knows the cold sweat: you paste an address, hit send, and a
half-second later realise it was wrong. Onchain, that's final. The tokens are
gone, and there's no undo.

Sending to the wrong address is one of the most common — and most painful — ways
people lose money onchain. Lasso is the undo button that transfers never had.

## What Lasso actually does (and doesn't)

Lasso **cannot** reverse a normal transfer you've already broadcast to someone
else's wallet — nothing can; that's how blockchains work. What it does is make
your transfers *opt-in reversible* by routing them through an escrow contract:

1. **Send with a safety window.** Your tokens go into the Lasso escrow addressed
   to the recipient, with a cancel window you choose (a minute, an hour, a day).
2. **Spot a mistake? Rope it back.** While the window is open, one click returns
   every token to your wallet.
3. **Otherwise, they claim it.** Once the window closes, the recipient claims the
   funds. Lasso is non-custodial — it never owns your money, the contract just
   holds it in escrow between the two of you.

Works with native **MON** and any **ERC-20**.

---

## Repository layout

```
spark/
├── contracts/          # Hardhat project — the Lasso escrow contract
│   ├── contracts/
│   │   ├── Lasso.sol        # the escrow: createTransfer / cancel / claim
│   │   └── MockERC20.sol    # test-only ERC-20
│   ├── scripts/deploy.js
│   ├── test/Lasso.test.js   # 13 passing tests
│   └── hardhat.config.js    # Monad testnet (10143) + mainnet (143)
└── web/                # Next.js dApp (App Router)
    ├── app/                 # landing (/) + app (/app)
    ├── components/          # UI + wallet + transfer flow
    └── lib/                 # chains, wagmi config, contract bindings
```

---

## Quick start

### Prerequisites
- Node.js 18+ (tested on 22)
- A wallet (e.g. MetaMask) with **MON** on Monad testnet or mainnet
  - Add Monad Testnet: chainId `10143`, RPC `https://testnet-rpc.monad.xyz`
  - Get testnet MON from the Monad faucet

### 1. Deploy the contract

```bash
cd contracts
npm install
npm test                       # optional: run the 13-test suite

cp .env.example .env           # then paste your deployer PRIVATE_KEY into .env
npm run deploy:testnet         # or: npm run deploy:mainnet
```

The deploy script prints the contract address and the exact env values to copy.

> ⚠️ Use a throwaway hackathon wallet for the private key, never your main one.

### 2. Run the web app

```bash
cd web
npm install

cp .env.example .env.local     # then set the values from the deploy output:
#   NEXT_PUBLIC_LASSO_ADDRESS=0x...        (the deployed address)
#   NEXT_PUBLIC_CHAIN=testnet              (or "mainnet")

npm run dev                    # http://localhost:3000
```

Open the app, connect your wallet, and send yourself a test transfer with a
**1-minute** window to watch the whole flow (send → rope it back / claim) in one
sitting.

### Deploy the frontend (Vercel)
Import the repo into Vercel, set the **Root Directory** to `web`, add the two
`NEXT_PUBLIC_*` environment variables, and deploy. The production build is
already verified (`npm run build` passes clean).

---

## Contract API

| Function | Who | When | Effect |
|---|---|---|---|
| `createTransfer(recipient, token, amount, delaySeconds, note)` | anyone | — | Escrows funds (send `msg.value` for native MON; approve first for ERC-20) |
| `cancel(id)` | sender | before `unlockTime` | Returns the funds to the sender — *rope it back* |
| `claim(id)` | recipient | at/after `unlockTime` | Releases the funds to the recipient |
| `getSentTransfers(user)` / `getReceivedTransfers(user)` | anyone | — | Reads a user's transfers in one call |

Safety properties (all covered by tests):
- Only the **sender** can cancel, and only **while the window is open**.
- Only the **recipient** can claim, and only **after the window closes**.
- Funds can never be double-spent (status is set before payout; `nonReentrant`).
- ERC-20 transfers reject stray native value, and vice-versa.

---

## Tech stack

- **Contract:** Solidity 0.8.24, Hardhat, custom reentrancy guard
- **Chain:** Monad (testnet `10143` / mainnet `143`)
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Web3:** wagmi v2 + viem (injected wallet connector)
- **Motion:** Framer Motion
- **Design:** Monad-purple palette with a golden "lasso" accent, film-grain texture

---

## Demo script (for the video)

1. Connect wallet on Monad testnet.
2. Send **0.1 MON** to a "wrong" address with a **1-minute** window → it appears
   under **Sent**, counting down.
3. Hit **🤠 Rope it back** → the funds return, card flips to **Roped back**.
4. Send again to the *right* address, let the window lapse, switch wallets, and
   **Claim**.

---

## License

MIT
