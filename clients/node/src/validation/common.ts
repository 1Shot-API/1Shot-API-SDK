import { z } from "zod";

export const pagedResponseSchema = <T>(itemSchema: z.ZodType<T>) =>
  z.object({
    response: z.array(itemSchema),
    page: z
      .number()
      .int()
      .min(1)
      .describe("Which page to return. This is 1 indexed, and defaults to the first page, 1"),
    pageSize: z.number().int().min(1).describe("The size of the page to return. Defaults to 25"),
    totalResults: z
      .number()
      .int()
      .min(0)
      .describe("The total number of results returned by a paged response"),
  });

/**
 * The ChainId of a supported chain on 1Shot API. EVM chains use their EVM chain id; Solana chains, which have
 * none, use negative values (-1 for Solana mainnet, -2 for Solana devnet). Routes that only work on EVM chains
 * keep a positive-only check instead.
 */
export const chainIdSchema = z
  .number()
  .int()
  .refine((val) => val !== 0, { message: "chainId must be a supported, non-zero chain id" })
  .describe(
    "The ChainId of a supported chain on 1Shot API. Solana chains use negative values: -1 for Solana mainnet, -2 for Solana devnet"
  );

/** The technology of a chain: 0 for EVM, 1 for Solana. */
export const chainTechnologySchema = z
  .union([z.literal(0), z.literal(1)])
  .describe("The technology of the chain, either EVM (0) or Solana (1)");
