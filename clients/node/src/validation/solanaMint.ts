import { z } from "zod";

import {
  bigNumberStringSchema,
  solanaAccountAddressSchema,
  solanaComputeBudgetSchema,
  solanaListParamsSchema,
  solanaTokenAddressSchema,
  solanaTokenProgramSchema,
} from "./solana.js";
import { transactionSchema } from "./transaction.js";

// Validation for a Solana mint
export const solanaMintSchema = z
  .object({
    id: z.uuid().describe("Internal ID of the Solana Mint"),
    businessId: z.uuid(),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    walletId: z.uuid().describe("The default Wallet for operations on this mint"),
    mintAddress: solanaTokenAddressSchema
      .nullable()
      .describe("Null until the creation Transaction of a mint created through 1Shot is confirmed"),
    tokenProgram: solanaTokenProgramSchema,
    decimals: z.number().int(),
    name: z.string(),
    description: z.string(),
    callbackUrl: z
      .string()
      .nullable()
      .describe("The current destination for webhooks sent when operations on this mint finish"),
    publicKey: z
      .string()
      .nullable()
      .describe("The base64 public key for verifying this mint's webhook signatures"),
    updated: z.number(),
    created: z.number(),
    deleted: z.boolean(),
  })
  .describe(
    "An SPL Token or Token-2022 mint registered with 1Shot, operated on through its default Wallet"
  );

// Validation for a paginated list of Solana mints
export const solanaMintListSchema = z
  .object({
    response: z.array(solanaMintSchema),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalResults: z.number().int().nonnegative(),
  })
  .describe("Paginated list of Solana mints");

// Validation for the result of creating a mint
export const solanaMintCreateResultSchema = z
  .object({
    mint: solanaMintSchema,
    transaction: transactionSchema.describe("The Transaction that creates the mint on chain"),
  })
  .describe("The new mint and the Transaction that creates it");

// Validation for on-chain mint information
export const solanaMintInfoSchema = z
  .object({
    address: solanaTokenAddressSchema,
    decimals: z.number().int(),
    supply: bigNumberStringSchema.describe("The total supply in base units"),
    mintAuthority: solanaAccountAddressSchema.nullable(),
    freezeAuthority: solanaAccountAddressSchema.nullable(),
    tokenProgram: solanaTokenProgramSchema,
    isInitialized: z.boolean(),
  })
  .describe("On-chain information about a mint");

// Validation for a token account
export const solanaTokenAccountSchema = z
  .object({
    address: solanaAccountAddressSchema,
    owner: solanaAccountAddressSchema,
    mint: solanaTokenAddressSchema,
    amount: bigNumberStringSchema.describe("The balance in base units"),
    decimals: z.number().int(),
    tokenProgram: solanaTokenProgramSchema,
    isFrozen: z.boolean(),
  })
  .describe("An SPL token account");

// Validation for a token balance read
export const solanaTokenBalanceSchema = z
  .object({
    tokenAccount: solanaTokenAccountSchema
      .nullable()
      .describe("Null when the owner has no associated token account for this mint"),
  })
  .describe("The owner's associated token account for a mint, if it exists");

// Validation for registering an existing mint
export const registerSolanaMintSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to register the mint with"),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    mintAddress: solanaTokenAddressSchema,
    walletId: z.uuid().describe("The default Wallet for operations on this mint"),
    name: z.string(),
    description: z.string().optional(),
    callbackUrl: z.url().nullable().optional(),
  })
  .describe("Parameters for registering an existing mint");

// Validation for creating a new mint on chain
export const createSolanaMintSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to create the mint for"),
    chainId: z
      .number()
      .int()
      .negative()
      .describe("The Solana chain: -1 for mainnet, -2 for devnet"),
    walletId: z
      .uuid()
      .describe("Pays for the mint and becomes its mint authority and default Wallet"),
    name: z.string(),
    description: z.string().optional(),
    decimals: z.number().int().min(0).max(255),
    tokenProgram: solanaTokenProgramSchema,
    freezeAuthority: solanaAccountAddressSchema
      .nullable()
      .optional()
      .describe(
        "The account allowed to freeze token accounts. Null or omitted means the tokens can never be frozen"
      ),
    callbackUrl: z.url().nullable().optional(),
    memo: z.string().max(256).optional(),
  })
  .describe("Parameters for creating a new mint on chain");

// Validation for listing mints
export const listSolanaMintsSchema = solanaListParamsSchema
  .extend({
    businessId: z.uuid().describe("ID of the business to list mints for"),
  })
  .describe("Parameters for listing Solana mints");

// Validation for updating a mint
export const updateSolanaMintSchema = z
  .object({
    mintId: z.uuid().describe("ID of the mint to update"),
    name: z.string().optional(),
    description: z.string().optional(),
    walletId: z.uuid().optional(),
    callbackUrl: z.url().nullable().optional().describe("Null removes the webhook"),
  })
  .describe("Parameters for updating a Solana mint. Omitted fields are left unchanged");

// Options shared by every mint operation
export const solanaMintOperationOptionsSchema = z
  .object({
    walletId: z.uuid().optional().describe("Overrides the mint's default Wallet"),
    computeBudget: solanaComputeBudgetSchema.nullable().optional(),
    memo: z.string().max(256).optional(),
  })
  .describe("Options shared by every mint operation");

// Validation for transfer and mintTo
export const solanaMintTransferSchema = solanaMintOperationOptionsSchema
  .extend({
    params: z.object({
      destinationOwner: solanaAccountAddressSchema.describe(
        "The wallet address that receives the tokens. Its associated token account is used"
      ),
      amount: bigNumberStringSchema.describe("The amount in base units"),
      createDestinationAta: z
        .boolean()
        .optional()
        .describe(
          "Create the destination's associated token account first when it does not exist. Defaults to true"
        ),
    }),
  })
  .describe("Parameters for transferring or minting tokens");

// Validation for burn
export const solanaMintBurnSchema = solanaMintOperationOptionsSchema
  .extend({
    params: z.object({
      amount: bigNumberStringSchema.describe("The amount in base units"),
    }),
  })
  .describe("Parameters for burning tokens from the Wallet's token account");

// Validation for createAta
export const solanaMintCreateAtaSchema = solanaMintOperationOptionsSchema
  .extend({
    params: z.object({
      owner: solanaAccountAddressSchema.describe("The owner of the new associated token account"),
    }),
  })
  .describe("Parameters for creating an associated token account");

// Validation for freeze and thaw
export const solanaMintFreezeThawSchema = solanaMintOperationOptionsSchema
  .extend({
    params: z.object({
      tokenAccountOwner: solanaAccountAddressSchema.describe(
        "The owner of the associated token account to freeze or thaw"
      ),
    }),
  })
  .describe("Parameters for freezing or thawing a token account");
