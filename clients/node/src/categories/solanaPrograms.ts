import { IOneShotClient } from "../types/client.js";
import { PagedResponse } from "../types/common.js";
import { SolanaInstruction } from "../types/solanaInstruction.js";
import {
  AddSolanaInstructionParams,
  AddSolanaProgramParams,
  ImportSolanaProgramParams,
  SolanaDecodedAccount,
  SolanaProgram,
  SolanaProgramImportResult,
  UpdateSolanaProgramParams,
} from "../types/solanaProgram.js";
import { withQuery } from "../utils/query.js";
import { solanaDeleteResultSchema } from "../validation/solana.js";
import { solanaInstructionSchema } from "../validation/solanaInstruction.js";
import {
  addSolanaInstructionSchema,
  addSolanaProgramSchema,
  importSolanaProgramSchema,
  listSolanaProgramsSchema,
  readSolanaAccountSchema,
  solanaDecodedAccountSchema,
  solanaProgramImportResultSchema,
  solanaProgramListSchema,
  solanaProgramSchema,
  updateSolanaProgramSchema,
} from "../validation/solanaProgram.js";

/** Solana programs: the on-chain programs whose instructions you call. Solana chains only. */
export class SolanaPrograms {
  constructor(private client: IOneShotClient) {}

  /**
   * Register a Solana program by address, without an IDL. Add its instructions with `addInstruction`.
   * @param businessId The business to add the program to
   * @param params The chain (-1 or -2), program address and name
   * @returns Promise<SolanaProgram>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async create(businessId: string, params: AddSolanaProgramParams): Promise<SolanaProgram> {
    const { businessId: validatedBusinessId, ...body } = addSolanaProgramSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<SolanaProgram>(
      "POST",
      `/business/${validatedBusinessId}/solana/programs`,
      body
    );
    return solanaProgramSchema.parse(response);
  }

  /**
   * Import a program from an Anchor IDL (0.30 or later), creating one instruction per IDL instruction.
   * Omit `idl` and pass `programAddress` to fetch the program's on-chain IDL instead.
   * @param businessId The business to add the program to
   * @param params The chain, default wallet, and either the IDL or the program address
   * @returns Promise<SolanaProgramImportResult> The program, its instructions and importer warnings
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async importIdl(
    businessId: string,
    params: ImportSolanaProgramParams
  ): Promise<SolanaProgramImportResult> {
    const { businessId: validatedBusinessId, ...body } = importSolanaProgramSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<SolanaProgramImportResult>(
      "POST",
      `/business/${validatedBusinessId}/solana/programs/idl`,
      body
    );
    return solanaProgramImportResultSchema.parse(response);
  }

  /**
   * List a business's Solana programs. Lists carry `hasIdl` but not the IDL itself.
   * @param businessId The business to list programs for
   * @param params Optional chain filter and paging
   * @returns Promise<PagedResponse<SolanaProgram>>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async list(
    businessId: string,
    params?: { chainId?: number; pageSize?: number; page?: number }
  ): Promise<PagedResponse<SolanaProgram>> {
    const { businessId: validatedBusinessId, ...query } = listSolanaProgramsSchema.parse({
      businessId,
      ...params,
    });
    const response = await this.client.request<PagedResponse<SolanaProgram>>(
      "GET",
      withQuery(`/business/${validatedBusinessId}/solana/programs`, query)
    );
    return solanaProgramListSchema.parse(response);
  }

  /**
   * Get a Solana program, including its stored IDL.
   * @param programId The program ID
   * @returns Promise<SolanaProgram>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async get(programId: string): Promise<SolanaProgram> {
    const response = await this.client.request<SolanaProgram>(
      "GET",
      `/solana/programs/${solanaProgramSchema.shape.id.parse(programId)}`
    );
    return solanaProgramSchema.parse(response);
  }

  /**
   * Update a Solana program's name or description.
   * @param programId The program ID
   * @param params The fields to change
   * @returns Promise<SolanaProgram>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async update(programId: string, params: UpdateSolanaProgramParams): Promise<SolanaProgram> {
    const { programId: validatedProgramId, ...body } = updateSolanaProgramSchema.parse({
      programId,
      ...params,
    });
    const response = await this.client.request<SolanaProgram>(
      "PUT",
      `/solana/programs/${validatedProgramId}`,
      body
    );
    return solanaProgramSchema.parse(response);
  }

  /**
   * Delete a Solana program and its instructions.
   * @param programId The program ID
   * @returns Promise<{ success: boolean }>
   * @throws {ZodError} If the ID or the response is invalid
   */
  async delete(programId: string): Promise<{ success: boolean }> {
    const response = await this.client.request<{ success: boolean }>(
      "DELETE",
      `/solana/programs/${solanaProgramSchema.shape.id.parse(programId)}`
    );
    return solanaDeleteResultSchema.parse(response);
  }

  /**
   * Add an instruction to a program by hand, with its account templates and argument layout.
   * @param programId The program ID
   * @param params The instruction definition
   * @returns Promise<SolanaInstruction>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async addInstruction(
    programId: string,
    params: AddSolanaInstructionParams
  ): Promise<SolanaInstruction> {
    const { programId: validatedProgramId, ...body } = addSolanaInstructionSchema.parse({
      programId,
      ...params,
    });
    const response = await this.client.request<SolanaInstruction>(
      "POST",
      `/solana/programs/${validatedProgramId}/instructions`,
      body
    );
    return solanaInstructionSchema.parse(response);
  }

  /**
   * Read an account owned by the program and decode it with the program's stored IDL.
   * @param programId The program ID (it must have an IDL)
   * @param address The account address
   * @param params Optional IDL account type; detected from the discriminator when omitted
   * @returns Promise<SolanaDecodedAccount>
   * @throws {ZodError} If the parameters or the response are invalid
   */
  async readAccount(
    programId: string,
    address: string,
    params?: { accountType?: string }
  ): Promise<SolanaDecodedAccount> {
    const validated = readSolanaAccountSchema.parse({ programId, address, ...params });
    const response = await this.client.request<SolanaDecodedAccount>(
      "GET",
      withQuery(`/solana/programs/${validated.programId}/accounts/${validated.address}`, {
        accountType: validated.accountType,
      })
    );
    return solanaDecodedAccountSchema.parse(response);
  }
}
