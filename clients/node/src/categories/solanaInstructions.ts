import { IOneShotClient } from "../types/client.js";
import { PagedResponse } from "../types/common.js";
import {
  SolanaFeeEstimate,
  SolanaInstructionPlan,
  SolanaSimulationResult,
} from "../types/solana.js";
import {
  SolanaInstruction,
  SolanaInstructionCallParams,
  UpdateSolanaInstructionParams,
} from "../types/solanaInstruction.js";
import { Transaction } from "../types/transaction.js";
import { withQuery } from "../utils/query.js";
import {
  solanaDeleteResultSchema,
  solanaFeeEstimateSchema,
  solanaInstructionPlanSchema,
  solanaSimulationResultSchema,
} from "../validation/solana.js";
import {
  listSolanaInstructionsSchema,
  solanaInstructionCallSchema,
  solanaInstructionListSchema,
  solanaInstructionSchema,
  updateSolanaInstructionSchema,
} from "../validation/solanaInstruction.js";
import { transactionSchema } from "../validation/transaction.js";

/**
 * Solana instructions: the callable definitions of a Solana program, the Solana equivalent of Contract
 * Methods. Solana chains only.
 */
export class SolanaInstructions {
  constructor(private client: IOneShotClient) {}

  /**
   * List a business's Solana instructions.
   * @param businessId The business to list instructions for
   * @param params Optional program and chain filters and paging
   * @returns Promise<PagedResponse<SolanaInstruction>>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async list(
    businessId: string,
    params?: { programId?: string; chainId?: number; pageSize?: number; page?: number }
  ): Promise<PagedResponse<SolanaInstruction>> {
    const { businessId: validatedBusinessId, ...query } = listSolanaInstructionsSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<PagedResponse<SolanaInstruction>>(
      "GET",
      withQuery(`/business/${validatedBusinessId}/solana/instructions`, query)
    );
    return solanaInstructionListSchema.parse(response);
  }

  /**
   * Get a Solana instruction.
   * @param instructionId The instruction ID
   * @returns Promise<SolanaInstruction>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async get(instructionId: string): Promise<SolanaInstruction> {
    const response = await this.client.request<SolanaInstruction>(
      "GET",
      `/solana/instructions/${solanaInstructionSchema.shape.id.parse(instructionId)}`
    );
    return solanaInstructionSchema.parse(response);
  }

  /**
   * Update a Solana instruction. Omitted fields are left unchanged; `computeBudget: null` clears the budget
   * and `callbackUrl: null` removes the webhook.
   * @param instructionId The instruction ID
   * @param params The fields to change
   * @returns Promise<SolanaInstruction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async update(
    instructionId: string,
    params: UpdateSolanaInstructionParams
  ): Promise<SolanaInstruction> {
    const { instructionId: validatedInstructionId, ...body } = updateSolanaInstructionSchema.parse({
      instructionId,
      ...params,
    });
    const response = await this.client.request<SolanaInstruction>(
      "PUT",
      `/solana/instructions/${validatedInstructionId}`,
      body
    );
    return solanaInstructionSchema.parse(response);
  }

  /**
   * Delete a Solana instruction.
   * @param instructionId The instruction ID
   * @returns Promise<{ success: boolean }>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async delete(instructionId: string): Promise<{ success: boolean }> {
    const response = await this.client.request<{ success: boolean }>(
      "DELETE",
      `/solana/instructions/${solanaInstructionSchema.shape.id.parse(instructionId)}`
    );
    return solanaDeleteResultSchema.parse(response);
  }

  /**
   * Simulate the instruction on chain without sending it.
   * @param instructionId The instruction ID
   * @param params The call: `params` by name, plus optional wallet, extra accounts, compute budget and memo
   * @returns Promise<SolanaSimulationResult>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async simulate(
    instructionId: string,
    params: SolanaInstructionCallParams
  ): Promise<SolanaSimulationResult> {
    return solanaSimulationResultSchema.parse(await this.call(instructionId, "simulate", params));
  }

  /**
   * Estimate the cost of the instruction in lamports (base fee, priority fee and rent).
   * @param instructionId The instruction ID
   * @param params The call, as for `simulate`
   * @returns Promise<SolanaFeeEstimate>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async estimate(
    instructionId: string,
    params: SolanaInstructionCallParams
  ): Promise<SolanaFeeEstimate> {
    return solanaFeeEstimateSchema.parse(await this.call(instructionId, "estimate", params));
  }

  /**
   * Resolve accounts and encode the instruction into an unsigned plan, without sending it.
   * @param instructionId The instruction ID
   * @param params The call, as for `simulate`
   * @returns Promise<SolanaInstructionPlan>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async encode(
    instructionId: string,
    params: SolanaInstructionCallParams
  ): Promise<SolanaInstructionPlan> {
    return solanaInstructionPlanSchema.parse(await this.call(instructionId, "encode", params));
  }

  /**
   * Execute the instruction. The returned Transaction moves to Completed once the chain confirms it, with the
   * on-chain result in `solana`.
   * @param instructionId The instruction ID
   * @param params The call, as for `simulate`
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async execute(instructionId: string, params: SolanaInstructionCallParams): Promise<Transaction> {
    return transactionSchema.parse(await this.call(instructionId, "execute", params));
  }

  private async call(
    instructionId: string,
    action: "simulate" | "estimate" | "encode" | "execute",
    params: SolanaInstructionCallParams
  ): Promise<unknown> {
    const validatedId = solanaInstructionSchema.shape.id.parse(instructionId);
    const body = solanaInstructionCallSchema.parse(params);
    return this.client.request<unknown>(
      "POST",
      `/solana/instructions/${validatedId}/${action}`,
      body
    );
  }
}
