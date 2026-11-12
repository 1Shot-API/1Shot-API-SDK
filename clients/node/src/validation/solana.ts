import { z } from "zod";

// Shared Solana schemas, mirroring the Solana components of m2mGatewaySpec.yaml.

const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;

/** A base58-encoded Solana account address (a 32-byte public key). */
export const solanaAccountAddressSchema = z
  .string()
  .regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/, "Invalid Solana address")
  .describe("A base58-encoded Solana account address (a 32-byte public key)");

/** The base58-encoded address of a Solana program. */
export const solanaProgramAddressSchema = solanaAccountAddressSchema.describe(
  "The base58-encoded address of a Solana program"
);

/** The base58-encoded address of an SPL Token or Token-2022 mint. */
export const solanaTokenAddressSchema = solanaAccountAddressSchema.describe(
  "The base58-encoded address of an SPL Token or Token-2022 mint"
);

/** A base58-encoded Solana transaction signature, the Solana equivalent of a transaction hash. */
export const solanaTransactionSignatureSchema = z
  .string()
  .regex(base58Regex, "Invalid Solana transaction signature")
  .min(64)
  .max(88)
  .describe("A base58-encoded Solana transaction signature");

/** A non-negative integer amount as a decimal string, such as token base units. */
export const bigNumberStringSchema = z
  .string()
  .regex(/^\d+$/, "Must be a non-negative integer as a decimal string")
  .describe("A non-negative integer as a decimal string");

/** An amount of lamports (1 SOL = 1,000,000,000 lamports) as a decimal string. */
export const lamportsSchema = bigNumberStringSchema.describe(
  "An amount of lamports, the base unit of SOL (1 SOL = 1,000,000,000 lamports), as a decimal string"
);

/** The SPL token program that owns a mint. */
export const solanaTokenProgramSchema = z
  .enum(["Token", "Token2022"])
  .describe("The SPL token program that owns a mint");

/** Optional compute budget; 1Shot fills in any field left out. */
export const solanaComputeBudgetSchema = z
  .object({
    computeUnitLimit: z
      .number()
      .int()
      .min(1)
      .max(1400000)
      .optional()
      .describe("The maximum compute units the transaction may consume"),
    computeUnitPrice: bigNumberStringSchema
      .optional()
      .describe("The priority fee, in micro-lamports per compute unit"),
  })
  .describe(
    "Optional compute budget for a Solana transaction. 1Shot sizes the limit from a simulation and the price from recent fees for any field left out"
  );

/** An extra account appended after the instruction's own accounts. */
export const solanaExtraAccountSchema = z
  .strictObject({
    address: solanaAccountAddressSchema,
    isWritable: z.boolean(),
  })
  .describe(
    "An extra account appended after the instruction's own accounts, for programs that read remaining accounts"
  );

/**
 * An Anchor IDL in the 0.30 (or later) format. Only the top-level shape is checked here; the server validates
 * the rest.
 */
export const anchorIdlSchema = z
  .looseObject({
    address: solanaProgramAddressSchema,
    metadata: z.looseObject({
      name: z.string(),
      version: z.string(),
      spec: z.string(),
    }),
    instructions: z.array(z.looseObject({})),
  })
  .describe(
    "An Anchor IDL in the 0.30 (or later) format, as produced by `anchor build`. Legacy (pre-0.30) IDLs are rejected"
  );

/**
 * One account slot of a Solana Instruction. `source.kind` is one of FeePayer, Static, Param, Pda, Ata or
 * Ephemeral; the rest of `source` depends on the kind and is validated by the server.
 */
export const solanaAccountTemplateSchema = z
  .object({
    name: z
      .string()
      .regex(/^[A-Za-z_][A-Za-z0-9_]*$/)
      .max(64)
      .describe("The slot's name, unique within the instruction"),
    isSigner: z.boolean(),
    isWritable: z.boolean(),
    isOptional: z.boolean().optional(),
    source: z
      .looseObject({
        kind: z.enum(["FeePayer", "Static", "Param", "Pda", "Ata", "Ephemeral"]),
      })
      .describe("Where the address comes from at execution time, selected by `kind`"),
    description: z.string().max(512).optional(),
  })
  .describe("One account slot of a Solana Instruction, in the order the program expects");

/** How a Solana Instruction's arguments are encoded into instruction data. */
export const solanaInstructionArgLayoutSchema = z
  .object({
    encoding: z.enum(["Anchor", "SplToken", "RawBorsh"]),
    discriminator: z.array(z.number().int().min(0).max(255)).max(32).nullable(),
    args: z
      .array(
        z.object({
          name: z.string(),
          type: z
            .unknown()
            .describe("An Anchor IDL type, either a primitive type name or an object"),
          description: z.string().optional(),
        })
      )
      .max(64),
    types: z.array(z.looseObject({})).optional(),
  })
  .describe("How a Solana Instruction's arguments are encoded into instruction data");

/** The on-chain result of a Solana Transaction, set once it is confirmed. */
export const solanaTransactionReceiptSchema = z
  .object({
    signature: solanaTransactionSignatureSchema,
    slot: z.number().int(),
    blockTime: z.number().nullable(),
    feeLamports: lamportsSchema,
    computeUnitsConsumed: z.number().int().nullable(),
    confirmationStatus: z.enum(["processed", "confirmed", "finalized"]).nullable(),
    err: z
      .unknown()
      .describe(
        "The chain's error (an object or a string) when the transaction failed, otherwise null"
      ),
    programLogs: z.array(z.string()),
    ephemeralAddresses: z
      .record(z.string(), solanaAccountAddressSchema)
      .optional()
      .describe("Addresses of keypairs generated for this transaction, by account slot name"),
  })
  .describe("The on-chain result of a Solana Transaction, set once it is confirmed");

/** The outcome of simulating a transaction. */
export const solanaSimulationResultSchema = z
  .object({
    success: z.boolean(),
    err: z.unknown(),
    logs: z.array(z.string()),
    unitsConsumed: z.number().int().nullable(),
    returnData: z
      .object({
        programId: solanaProgramAddressSchema,
        data: z.string().describe("Base64-encoded return data"),
      })
      .nullable(),
  })
  .describe(
    "The outcome of simulating a transaction. `success` is true exactly when `err` is null"
  );

/** The estimated cost of a Solana transaction. */
export const solanaFeeEstimateSchema = z
  .object({
    baseFeeLamports: lamportsSchema,
    priorityFeeLamports: lamportsSchema,
    rentLamports: lamportsSchema,
    totalLamports: lamportsSchema,
    computeUnitLimit: z.number().int(),
    computeUnitPrice: bigNumberStringSchema.describe("Micro-lamports per compute unit"),
  })
  .describe(
    "The estimated cost of a Solana transaction. `totalLamports` is the sum of the other three amounts"
  );

/** A fully resolved, unsigned transaction plan. */
export const solanaInstructionPlanSchema = z
  .object({
    feePayer: solanaAccountAddressSchema,
    instructions: z.array(
      z.object({
        programId: solanaProgramAddressSchema,
        accounts: z.array(
          z.looseObject({
            kind: z.enum(["Static", "Ephemeral", "Derived"]),
            isSigner: z.boolean(),
            isWritable: z.boolean(),
          })
        ),
        data: z.string().describe("Base64-encoded instruction data"),
      })
    ),
    ephemeralSigners: z.array(z.string()),
    computeBudget: solanaComputeBudgetSchema.optional(),
    memo: z.string().optional(),
    target: z.looseObject({
      kind: z.enum(["Instruction", "MintOperation", "NativeTransfer"]),
    }),
  })
  .describe("A fully resolved, unsigned transaction plan");

/** The response of a Solana delete route. */
export const solanaDeleteResultSchema = z
  .object({ success: z.boolean() })
  .describe("The result of deleting a Solana definition");

/** Filter and paging parameters shared by the Solana list routes. */
export const solanaListParamsSchema = z.object({
  chainId: z
    .number()
    .int()
    .negative()
    .optional()
    .nullable()
    .describe("Filter by Solana chain: -1 for mainnet, -2 for devnet"),
  pageSize: z.number().int().positive().optional().nullable().describe("Number of items per page"),
  page: z.number().int().positive().optional().nullable().describe("Page number to retrieve"),
});
