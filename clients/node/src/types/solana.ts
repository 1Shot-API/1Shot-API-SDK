import { z } from "zod";

import {
  anchorIdlSchema,
  solanaAccountTemplateSchema,
  solanaComputeBudgetSchema,
  solanaExtraAccountSchema,
  solanaFeeEstimateSchema,
  solanaInstructionArgLayoutSchema,
  solanaInstructionPlanSchema,
  solanaSimulationResultSchema,
  solanaTokenProgramSchema,
  solanaTransactionReceiptSchema,
} from "../validation/solana.js";

/** An Anchor IDL in the 0.30 (or later) format. */
export type AnchorIdl = z.infer<typeof anchorIdlSchema>;

/** One account slot of a Solana Instruction. */
export type SolanaAccountTemplate = z.infer<typeof solanaAccountTemplateSchema>;

/** How a Solana Instruction's arguments are encoded into instruction data. */
export type SolanaInstructionArgLayout = z.infer<typeof solanaInstructionArgLayoutSchema>;

/** Optional compute budget for a Solana transaction. */
export type SolanaComputeBudget = z.infer<typeof solanaComputeBudgetSchema>;

/** An extra account appended after an instruction's own accounts. */
export type SolanaExtraAccount = z.infer<typeof solanaExtraAccountSchema>;

/** The SPL token program that owns a mint. */
export type SolanaTokenProgram = z.infer<typeof solanaTokenProgramSchema>;

/** The on-chain result of a Solana Transaction. */
export type SolanaTransactionReceipt = z.infer<typeof solanaTransactionReceiptSchema>;

/** The outcome of simulating a Solana transaction. */
export type SolanaSimulationResult = z.infer<typeof solanaSimulationResultSchema>;

/** The estimated cost of a Solana transaction, in lamports. */
export type SolanaFeeEstimate = z.infer<typeof solanaFeeEstimateSchema>;

/** A fully resolved, unsigned Solana transaction plan. */
export type SolanaInstructionPlan = z.infer<typeof solanaInstructionPlanSchema>;
