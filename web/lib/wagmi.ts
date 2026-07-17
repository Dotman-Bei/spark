import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { IS_MAINNET, monadMainnet, monadTestnet } from "./chains";

// Both chains are registered so the app can detect the wrong network and
// prompt a switch; the active one (from NEXT_PUBLIC_CHAIN) is listed first.
const chains = IS_MAINNET
  ? ([monadMainnet, monadTestnet] as const)
  : ([monadTestnet, monadMainnet] as const);

export const wagmiConfig = createConfig({
  chains,
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [monadMainnet.id]: http(),
    [monadTestnet.id]: http(),
  },
  ssr: true,
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
