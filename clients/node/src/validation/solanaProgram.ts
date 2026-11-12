import { z } from "zod";

import {
  anchorIdlSchema,
  solanaAccountAddressSchema,
  solanaAccountTemplateSchema,
  solanaComputeBudgetSchema,
  solanaInstructionArgLayoutSchema,
  solanaListParamsSchema,
  lamportsSchema,
  solanaProgramAddressSchema,
} from "./solana.js";
import { solanaInstructionSchema } from "./solanaInstruction.js";

// Validation for a Solana program
export const solanaProgramSchema = z
  .object({
    id: z.uuid().describe("Internal ID of the Solana Program"),
    businessId: z.uuid().describe("ID of the business that owns the program"),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    programAddress: solanaProgramAddressSchema,
    name: z.string(),
    description: z.string(),
    hasIdl: z.boolean().describe("Whether an Anchor IDL is stored for the program"),
    idl: anchorIdlSchema
      .optional()
      .describe("The stored IDL. Only included when getting a single program"),
    updated: z.number().describe("Unix timestamp of the last update"),
    created: z.number().describe("Unix timestamp of creation"),
    deleted: z.boolean(),
  })
  .describe(
    "An on-chain Solana program registered with 1Shot. Its Solana Instructions are the callable definitions"
  );

// Validation for a paginated list of Solana programs
export const solanaProgramListSchema = z
  .object({
    response: z.array(solanaProgramSchema),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalResults: z.number().int().nonnegative(),
  })
  .describe("Paginated list of Solana programs");

// Validation for the result of importing a program from an Anchor IDL
export const solanaProgramImportResultSchema = z
  .object({
    program: solanaProgramSchema,
    instructions: z.array(solanaInstructionSchema),
    warnings: z
      .array(z.string())
      .describe("Importer warnings, each prefixed with the instruction it concerns"),
  })
  .describe("The program and instructions created from an Anchor IDL");

// Validation for an IDL-decoded account read
export const solanaDecodedAccountSchema = z
  .object({
    address: solanaAccountAddressSchema,
    owner: solanaProgramAddressSchema,
    lamports: lamportsSchema,
    slot: z.number().int().describe("The slot the account was read at"),
    accountType: z.string().describe("The IDL account type the data was decoded as"),
    data: z
      .record(z.string(), z.unknown())
      .describe(
        "The decoded fields. Integers of 64 bits or more are decimal strings and public keys are base58 strings"
      ),
  })
  .describe("A program account decoded with the program's stored IDL");

// Validation for adding a program by address
export const addSolanaProgramSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to add the program to"),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    programAddress: solanaProgramAddressSchema,
    name: z.string().describe("Name of the program"),
    description: z.string().optional().describe("Description of the program"),
  })
  .describe("Parameters for adding a Solana program without an IDL");

// Validation for importing a program from an Anchor IDL
export const importSolanaProgramSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to add the program to"),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    walletId: z.uuid().describe("The default Wallet of every imported instruction"),
    idl: anchorIdlSchema.optional(),
    programAddress: solanaProgramAddressSchema
      .optional()
      .describe(
        "Required when `idl` is omitted, to fetch the program's on-chain IDL. Must match the IDL's `address` otherwise"
      ),
    name: z.string().optional().describe("Defaults to the IDL's metadata.name"),
    description: z.string().optional(),
  })
  .refine((params) => params.idl !== undefined || params.programAddress !== undefined, {
    message: "Pass either `idl` or `programAddress`",
  })
  .describe("Parameters for importing a Solana program from an Anchor IDL");

// Validation for listing programs
export const listSolanaProgramsSchema = solanaListParamsSchema
  .extend({
    businessId: z.uuid().describe("ID of the business to list programs for"),
  })
  .describe("Parameters for listing Solana programs");

// Validation for updating a program
export const updateSolanaProgramSchema = z
  .object({
    programId: z.uuid().describe("ID of the program to update"),
    name: z.string().optional(),
    description: z.string().optional(),
  })
  .describe("Parameters for updating a Solana program");

// Validation for adding an instruction to a program by hand
export const addSolanaInstructionSchema = z
  .object({
    programId: z.uuid().describe("ID of the program to add the instruction to"),
    walletId: z.uuid().describe("The default Wallet that pays for and signs executions"),
    name: z.string(),
    description: z.string().optional(),
    instructionName: z.string().describe("The instruction's name in the program, such as transfer"),
    accounts: z.array(solanaAccountTemplateSchema),
    argLayout: solanaInstructionArgLayoutSchema,
    computeBudget: solanaComputeBudgetSchema.optional(),
    callbackUrl: z
      .url()
      .nullable()
      .optional()
      .describe("The desired URL for webhooks. This internally creates a Webhook Trigger"),
  })
  .describe("Parameters for adding a Solana Instruction to a program");

// Validation for reading a program account
export const readSolanaAccountSchema = z
  .object({
    programId: z.uuid().describe("ID of the program whose IDL decodes the account"),
    address: solanaAccountAddressSchema.describe("The account to read"),
    accountType: z
      .string()
      .optional()
      .describe(
        "The IDL account type to decode as. Inferred from the account discriminator if omitted"
      ),
  })
  .describe("Parameters for reading and decoding a program account");
