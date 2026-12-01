import { z } from "zod";

import {
  lamportsSchema,
  solanaAccountAddressSchema,
  solanaProgramAddressSchema,
  solanaSimulationResultSchema,
} from "./solana.js";

/** A serialized Solana transaction, Base64: up to 1232 bytes for legacy and v0, 4096 for v1. */
export const solanaWireTransactionSchema = z
  .string()
  .regex(
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/,
    "Invalid Base64 string"
  )
  .min(4)
  .max(5464)
  .describe(
    "A serialized Solana transaction, Base64. The Wallet must be the fee payer (static account 0); missing signatures are all-zero bytes"
  );

/** Body of `solanaBatches.simulate`. */
export const simulateSolanaBatchSchema = z.object({
  walletId: z.uuid().describe("The Solana Wallet that pays the fee"),
  transaction: solanaWireTransactionSchema,
});

/** Body of `solanaBatches.execute`. */
export const executeSolanaBatchSchema = simulateSolanaBatchSchema.extend({
  memo: z
    .string()
    .optional()
    .describe("Stored on the Transaction only; it is not written on chain"),
  webhookEndpointId: z
    .uuid()
    .optional()
    .describe(
      "A webhook endpoint of the Wallet's business that receives this execution's events directly, without a trigger"
    ),
  sponsorOnly: z
    .boolean()
    .optional()
    .describe("Refuse the transaction if any instruction references the fee payer"),
});

/** A simulation result plus the exact fee the network quotes for the message. */
export const solanaSignedSimulationResultSchema = solanaSimulationResultSchema
  .extend({ feeLamports: lamportsSchema })
  .describe("The outcome of simulating a client-built transaction, with its exact fee");

/** One instruction of a client-built transaction. */
export const solanaDecodedInstructionSchema = z.object({
  programAddress: solanaProgramAddressSchema,
  programName: z.string().nullable().describe("The name of a well-known program, otherwise null"),
  accountIndices: z.array(z.number().int().nonnegative()),
  dataLength: z.number().int().nonnegative().describe("Instruction data length in bytes"),
});

/** What a Solana batch Transaction ran. */
export const solanaBatchSchema = z
  .object({
    version: z.enum(["Legacy", "V0", "V1"]),
    messageHash: z.string().describe("SHA-256 of the message bytes, Base64"),
    instructionCount: z.number().int().nonnegative(),
    usesLookupTables: z.boolean(),
    lookupTableAddresses: z.array(solanaAccountAddressSchema),
    instructions: z.array(solanaDecodedInstructionSchema),
  })
  .describe("What a Solana batch Transaction ran");
