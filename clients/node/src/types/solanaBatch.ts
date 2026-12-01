import { z } from "zod";

import {
  executeSolanaBatchSchema,
  simulateSolanaBatchSchema,
  solanaBatchSchema,
  solanaDecodedInstructionSchema,
  solanaSignedSimulationResultSchema,
} from "../validation/solanaBatch.js";

/** Body of `solanaBatches.simulate`. */
export type SimulateSolanaBatchParams = z.input<typeof simulateSolanaBatchSchema>;

/** Body of `solanaBatches.execute`. */
export type ExecuteSolanaBatchParams = z.input<typeof executeSolanaBatchSchema>;

/** The outcome of simulating a client-built transaction, with its exact fee. */
export type SolanaSignedSimulationResult = z.infer<typeof solanaSignedSimulationResultSchema>;

/** One instruction of a client-built transaction. */
export type SolanaDecodedInstruction = z.infer<typeof solanaDecodedInstructionSchema>;

/** What a Solana batch Transaction ran (`Transaction.solanaBatch`). */
export type SolanaBatch = z.infer<typeof solanaBatchSchema>;
