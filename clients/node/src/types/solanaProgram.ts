import { z } from "zod";

import {
  addSolanaInstructionSchema,
  addSolanaProgramSchema,
  importSolanaProgramSchema,
  solanaDecodedAccountSchema,
  solanaProgramImportResultSchema,
  solanaProgramSchema,
  updateSolanaProgramSchema,
} from "../validation/solanaProgram.js";

/** An on-chain Solana program registered with 1Shot. */
export type SolanaProgram = z.infer<typeof solanaProgramSchema>;

/** The program and instructions created from an Anchor IDL. */
export type SolanaProgramImportResult = z.infer<typeof solanaProgramImportResultSchema>;

/** A program account decoded with the program's stored IDL. */
export type SolanaDecodedAccount = z.infer<typeof solanaDecodedAccountSchema>;

/** Body of `solanaPrograms.create`. */
export type AddSolanaProgramParams = Omit<z.input<typeof addSolanaProgramSchema>, "businessId">;

/** Body of `solanaPrograms.importIdl`. */
export type ImportSolanaProgramParams = Omit<
  z.input<typeof importSolanaProgramSchema>,
  "businessId"
>;

/** Body of `solanaPrograms.update`. */
export type UpdateSolanaProgramParams = Omit<
  z.input<typeof updateSolanaProgramSchema>,
  "programId"
>;

/** Body of `solanaPrograms.addInstruction`. */
export type AddSolanaInstructionParams = Omit<
  z.input<typeof addSolanaInstructionSchema>,
  "programId"
>;
