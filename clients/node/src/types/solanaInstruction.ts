import { z } from "zod";

import {
  solanaInstructionCallSchema,
  solanaInstructionSchema,
  updateSolanaInstructionSchema,
} from "../validation/solanaInstruction.js";

/** A callable instruction of a Solana Program, the Solana equivalent of a Contract Method. */
export type SolanaInstruction = z.infer<typeof solanaInstructionSchema>;

/** Body of simulate, estimate, encode and execute. */
export type SolanaInstructionCallParams = z.input<typeof solanaInstructionCallSchema>;

/** Body of `solanaInstructions.update`. */
export type UpdateSolanaInstructionParams = Omit<
  z.input<typeof updateSolanaInstructionSchema>,
  "instructionId"
>;
