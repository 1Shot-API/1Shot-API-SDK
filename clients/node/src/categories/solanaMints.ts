import { z } from "zod";

import { IOneShotClient } from "../types/client.js";
import { PagedResponse } from "../types/common.js";
import {
  CreateSolanaMintParams,
  RegisterSolanaMintParams,
  SolanaMint,
  SolanaMintBurnParams,
  SolanaMintCreateAtaParams,
  SolanaMintCreateResult,
  SolanaMintFreezeThawParams,
  SolanaMintInfo,
  SolanaMintTransferParams,
  SolanaTokenBalance,
  UpdateSolanaMintParams,
} from "../types/solanaMint.js";
import { Transaction } from "../types/transaction.js";
import { withQuery } from "../utils/query.js";
import { solanaAccountAddressSchema, solanaDeleteResultSchema } from "../validation/solana.js";
import {
  createSolanaMintSchema,
  listSolanaMintsSchema,
  registerSolanaMintSchema,
  solanaMintBurnSchema,
  solanaMintCreateAtaSchema,
  solanaMintCreateResultSchema,
  solanaMintFreezeThawSchema,
  solanaMintInfoSchema,
  solanaMintListSchema,
  solanaMintSchema,
  solanaMintTransferSchema,
  solanaTokenBalanceSchema,
  updateSolanaMintSchema,
} from "../validation/solanaMint.js";
import { transactionSchema } from "../validation/transaction.js";

/**
 * Solana mints: SPL Token and Token-2022 mints, with built-in token operations. Amounts are strings in the
 * mint's base units. Solana chains only.
 */
export class SolanaMints {
  constructor(private client: IOneShotClient) {}

  /**
   * Register an existing mint by address.
   * @param businessId The business to register the mint with
   * @param params The chain, mint address, default wallet and name
   * @returns Promise<SolanaMint>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async register(businessId: string, params: RegisterSolanaMintParams): Promise<SolanaMint> {
    const { businessId: validatedBusinessId, ...body } = registerSolanaMintSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<SolanaMint>(
      "POST",
      `/business/${validatedBusinessId}/solana/mints`,
      body
    );
    return solanaMintSchema.parse(response);
  }

  /**
   * Create a new mint on chain. The wallet pays for it and becomes its mint authority. `mint.mintAddress` is
   * null until `transaction` is confirmed.
   * @param businessId The business to create the mint for
   * @param params The chain, wallet, name, decimals, token program and optional freeze authority
   * @returns Promise<SolanaMintCreateResult> The mint and the Transaction that creates it
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async create(
    businessId: string,
    params: CreateSolanaMintParams
  ): Promise<SolanaMintCreateResult> {
    const { businessId: validatedBusinessId, ...body } = createSolanaMintSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<SolanaMintCreateResult>(
      "POST",
      `/business/${validatedBusinessId}/solana/mints/create`,
      body
    );
    return solanaMintCreateResultSchema.parse(response);
  }

  /**
   * List a business's Solana mints.
   * @param businessId The business to list mints for
   * @param params Optional chain filter and paging
   * @returns Promise<PagedResponse<SolanaMint>>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async list(
    businessId: string,
    params?: { chainId?: number; pageSize?: number; page?: number }
  ): Promise<PagedResponse<SolanaMint>> {
    const { businessId: validatedBusinessId, ...query } = listSolanaMintsSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<PagedResponse<SolanaMint>>(
      "GET",
      withQuery(`/business/${validatedBusinessId}/solana/mints`, query)
    );
    return solanaMintListSchema.parse(response);
  }

  /**
   * Get a Solana mint.
   * @param mintId The mint ID
   * @returns Promise<SolanaMint>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async get(mintId: string): Promise<SolanaMint> {
    const response = await this.client.request<SolanaMint>(
      "GET",
      `/solana/mints/${mintIdOf(mintId)}`
    );
    return solanaMintSchema.parse(response);
  }

  /**
   * Update a Solana mint. Omitted fields are left unchanged; `callbackUrl: null` removes the webhook.
   * @param mintId The mint ID
   * @param params The fields to change
   * @returns Promise<SolanaMint>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async update(mintId: string, params: UpdateSolanaMintParams): Promise<SolanaMint> {
    const { mintId: validatedMintId, ...body } = updateSolanaMintSchema.parse({
      mintId,
      ...params,
    });
    const response = await this.client.request<SolanaMint>(
      "PUT",
      `/solana/mints/${validatedMintId}`,
      body
    );
    return solanaMintSchema.parse(response);
  }

  /**
   * Delete a Solana mint from 1Shot. The on-chain mint is unaffected.
   * @param mintId The mint ID
   * @returns Promise<{ success: boolean }>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async delete(mintId: string): Promise<{ success: boolean }> {
    const response = await this.client.request<{ success: boolean }>(
      "DELETE",
      `/solana/mints/${mintIdOf(mintId)}`
    );
    return solanaDeleteResultSchema.parse(response);
  }

  /**
   * Transfer tokens from the wallet's token account to `params.destinationOwner`'s associated token account,
   * creating it first by default.
   * @param mintId The mint ID
   * @param params `params.destinationOwner`, `params.amount` in base units, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async transfer(mintId: string, params: SolanaMintTransferParams): Promise<Transaction> {
    return this.operate(mintId, "transfer", solanaMintTransferSchema, params);
  }

  /**
   * Mint new tokens to `params.destinationOwner`. The wallet must be the mint authority.
   * @param mintId The mint ID
   * @param params `params.destinationOwner`, `params.amount` in base units, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async mintTo(mintId: string, params: SolanaMintTransferParams): Promise<Transaction> {
    return this.operate(mintId, "mintTo", solanaMintTransferSchema, params);
  }

  /**
   * Burn tokens from the wallet's token account.
   * @param mintId The mint ID
   * @param params `params.amount` in base units, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async burn(mintId: string, params: SolanaMintBurnParams): Promise<Transaction> {
    return this.operate(mintId, "burn", solanaMintBurnSchema, params);
  }

  /**
   * Create the associated token account of `params.owner` for this mint, paid for by the wallet.
   * @param mintId The mint ID
   * @param params `params.owner`, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async createAta(mintId: string, params: SolanaMintCreateAtaParams): Promise<Transaction> {
    return this.operate(mintId, "createAta", solanaMintCreateAtaSchema, params);
  }

  /**
   * Freeze `params.tokenAccountOwner`'s token account. The wallet must be the freeze authority.
   * @param mintId The mint ID
   * @param params `params.tokenAccountOwner`, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async freeze(mintId: string, params: SolanaMintFreezeThawParams): Promise<Transaction> {
    return this.operate(mintId, "freeze", solanaMintFreezeThawSchema, params);
  }

  /**
   * Thaw `params.tokenAccountOwner`'s frozen token account. The wallet must be the freeze authority.
   * @param mintId The mint ID
   * @param params `params.tokenAccountOwner`, and operation options
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async thaw(mintId: string, params: SolanaMintFreezeThawParams): Promise<Transaction> {
    return this.operate(mintId, "thaw", solanaMintFreezeThawSchema, params);
  }

  /**
   * Read the mint's on-chain information: supply, decimals and authorities.
   * @param mintId The mint ID
   * @returns Promise<SolanaMintInfo>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async info(mintId: string): Promise<SolanaMintInfo> {
    const response = await this.client.request<SolanaMintInfo>(
      "GET",
      `/solana/mints/${mintIdOf(mintId)}/info`
    );
    return solanaMintInfoSchema.parse(response);
  }

  /**
   * Read an owner's associated token account for this mint. `tokenAccount` is null when it does not exist.
   * @param mintId The mint ID
   * @param owner The owner's base58 address
   * @returns Promise<SolanaTokenBalance>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async balance(mintId: string, owner: string): Promise<SolanaTokenBalance> {
    const response = await this.client.request<SolanaTokenBalance>(
      "GET",
      `/solana/mints/${mintIdOf(mintId)}/balance/${solanaAccountAddressSchema.parse(owner)}`
    );
    return solanaTokenBalanceSchema.parse(response);
  }

  private async operate<S extends z.ZodType>(
    mintId: string,
    operation: "transfer" | "mintTo" | "burn" | "createAta" | "freeze" | "thaw",
    schema: S,
    params: z.input<S>
  ): Promise<Transaction> {
    const validatedId = mintIdOf(mintId);
    const body = schema.parse(params);
    const response = await this.client.request<Transaction>(
      "POST",
      `/solana/mints/${validatedId}/${operation}`,
      body
    );
    return transactionSchema.parse(response);
  }
}

function mintIdOf(mintId: string): string {
  return solanaMintSchema.shape.id.parse(mintId);
}
