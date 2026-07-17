import type { Abi } from "viem";
import abi from "./lassoAbi.json";

export const lassoAbi = abi as Abi;

export const LASSO_ADDRESS = (process.env.NEXT_PUBLIC_LASSO_ADDRESS ||
  "") as `0x${string}`;

export const IS_CONFIGURED = /^0x[a-fA-F0-9]{40}$/.test(LASSO_ADDRESS);

export const NATIVE_TOKEN = "0x0000000000000000000000000000000000000000" as const;

// Mirrors the Solidity Status enum.
export enum TransferStatus {
  None = 0,
  Pending = 1,
  Claimed = 2,
  Cancelled = 3,
}

// Mirrors the Solidity Transfer struct (as returned by the ABI).
export type TransferData = {
  sender: `0x${string}`;
  recipient: `0x${string}`;
  token: `0x${string}`;
  amount: bigint;
  unlockTime: bigint;
  createdAt: bigint;
  status: number;
  note: string;
};

// Minimal ERC-20 ABI for the token flow (approve / allowance / metadata).
export const erc20Abi = [
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
  {
    type: "function",
    name: "symbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;
