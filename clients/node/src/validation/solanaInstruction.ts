import { z } from "zod";

import {
  solanaAccountTemplateSchema,
  solanaComputeBudgetSchema,
  solanaExtraAccountSchema,
  solanaInstructionArgLayoutSchema,
  solanaListParamsSchema,
} from "./solana.js";

// Validation for a Solana instruction
export const solanaInstructionSchema = z
  .object({
    id: z.uuid().describe("Internal ID of the Solana Instruction"),
    programId: z.uuid().describe("ID of the Solana Program the instruction belongs to"),
    businessId: z.uuid(),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    walletId: z.uuid().describe("The default Wallet that pays for and signs executions"),
    name: z.string(),
    description: z.string(),
    instructionName: z.string().describe("The instruction's name in the program, such as transfer"),
    accounts: z.array(solanaAccountTemplateSchema),
    argLayout: solanaInstructionArgLayoutSchema,
    computeBudget: solanaComputeBudgetSchema.nullable(),
    callbackUrl: z
      .string()
      .nullable()
      .describe(
        "The current destination for webhooks sent when executions of this instruction finish"
      ),
    publicKey: z
      .string()
      .nullable()
      .describe("The base64 public key for verifying this instruction's webhook signatures"),
    updated: z.number(),
    created: z.number(),
    deleted: z.boolean(),
  })
  .describe(
    "A callable instruction of a Solana Program, with its account slots, argument layout and default Wallet. The Solana equivalent of a Contract Method"
  );

// Validation for a paginated list of Solana instructions
export const solanaInstructionListSchema = z
  .object({
    response: z.array(solanaInstructionSchema),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalResults: z.number().int().nonnegative(),
  })
  .describe("Paginated list of Solana instructions");

// Validation for the body of simulate, estimate, encode and execute
export const solanaInstructionCallSchema = z
  .object({
    params: z
      .record(z.string(), z.unknown())
      .describe(
        "The instruction's arguments and Param account addresses, by name. Pass {} for an instruction without parameters. Integers of 64 bits or more are decimal strings and public keys are base58 strings"
      ),
    walletId: z.uuid().optional().describe("Overrides the instruction's default Wallet"),
    extraAccounts: z.array(solanaExtraAccountSchema).optional(),
    computeBudget: solanaComputeBudgetSchema
      .nullable()
      .optional()
      .describe("Overrides the instruction's compute budget for this call"),
    memo: z
      .string()
      .max(256)
      .optional()
      .describe("Written on chain with the memo program and stored on the Transaction"),
  })
  .describe("Parameters for simulating, estimating, encoding or executing a Solana Instruction");

// Validation for listing instructions
export const listSolanaInstructionsSchema = solanaListParamsSchema
  .extend({
    businessId: z.uuid().describe("ID of the business to list instructions for"),
    programId: z.uuid().optional().nullable().describe("Only list this program's instructions"),
  })
  .describe("Parameters for listing Solana instructions");

// Validation for updating an instruction
export const updateSolanaInstructionSchema = z
  .object({
    instructionId: z.uuid().describe("ID of the instruction to update"),
    name: z.string().optional(),
    description: z.string().optional(),
    walletId: z.uuid().optional(),
    accounts: z.array(solanaAccountTemplateSchema).optional(),
    argLayout: solanaInstructionArgLayoutSchema.optional(),
    computeBudget: solanaComputeBudgetSchema
      .nullable()
      .optional()
      .describe("Null clears the compute budget"),
    callbackUrl: z.url().nullable().optional().describe("Null removes the webhook"),
  })
  .describe("Parameters for updating a Solana Instruction. Omitted fields are left unchanged");
