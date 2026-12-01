import { IOneShotClient } from "../types/client.js";
import {
  ExecuteSolanaBatchParams,
  SimulateSolanaBatchParams,
  SolanaSignedSimulationResult,
} from "../types/solanaBatch.js";
import { Transaction } from "../types/transaction.js";
import {
  executeSolanaBatchSchema,
  simulateSolanaBatchSchema,
  solanaSignedSimulationResultSchema,
} from "../validation/solanaBatch.js";
import { transactionSchema } from "../validation/transaction.js";

/**
 * Client-built Solana transactions with a Wallet as fee payer. You build the transaction (fee payer = the
 * Wallet's address), your users sign it, and 1Shot adds only the fee payer signature: the message is never changed.
 */
export class SolanaBatches {
  constructor(private client: IOneShotClient) {}

  /**
   * Simulate a client-built transaction exactly as given. Signatures may still be missing, so this works before
   * the user signs. Nothing is recorded.
   * @param params The Wallet and the Base64 wire transaction
   * @returns Promise<SolanaSignedSimulationResult> The result, with the exact fee in `feeLamports`
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async simulate(params: SimulateSolanaBatchParams): Promise<SolanaSignedSimulationResult> {
    const body = simulateSolanaBatchSchema.parse(params);
    const response = await this.client.request<unknown>("POST", "/solana/batches/simulate", body);
    return solanaSignedSimulationResultSchema.parse(response);
  }

  /**
   * Execute a client-built transaction that every signer except the fee payer has signed. It is not rebroadcast
   * after its blockhash expires, and the same message cannot be executed twice. The returned Transaction moves to
   * Completed or Failed; its `solanaBatch` summarizes the instructions.
   * @param params The Wallet, the transaction, and optional memo, webhookEndpointId and sponsorOnly
   * @returns Promise<Transaction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async execute(params: ExecuteSolanaBatchParams): Promise<Transaction> {
    const body = executeSolanaBatchSchema.parse(params);
    const response = await this.client.request<unknown>("POST", "/solana/batches/execute", body);
    return transactionSchema.parse(response);
  }
}
