import { z } from "zod";

import {
  createSolanaMintSchema,
  registerSolanaMintSchema,
  solanaMintBurnSchema,
  solanaMintCreateAtaSchema,
  solanaMintCreateResultSchema,
  solanaMintFreezeThawSchema,
  solanaMintInfoSchema,
  solanaMintSchema,
  solanaMintTransferSchema,
  solanaTokenAccountSchema,
  solanaTokenBalanceSchema,
  updateSolanaMintSchema,
} from "../validation/solanaMint.js";

/** An SPL Token or Token-2022 mint registered with 1Shot. */
export type SolanaMint = z.infer<typeof solanaMintSchema>;

/** The new mint and the Transaction that creates it. */
export type SolanaMintCreateResult = z.infer<typeof solanaMintCreateResultSchema>;

/** On-chain information about a mint. */
export type SolanaMintInfo = z.infer<typeof solanaMintInfoSchema>;

/** An SPL token account. */
export type SolanaTokenAccount = z.infer<typeof solanaTokenAccountSchema>;

/** The owner's associated token account for a mint, if it exists. */
export type SolanaTokenBalance = z.infer<typeof solanaTokenBalanceSchema>;

/** Body of `solanaMints.register`. */
export type RegisterSolanaMintParams = Omit<z.input<typeof registerSolanaMintSchema>, "businessId">;

/** Body of `solanaMints.create`. */
export type CreateSolanaMintParams = Omit<z.input<typeof createSolanaMintSchema>, "businessId">;

/** Body of `solanaMints.update`. */
export type UpdateSolanaMintParams = Omit<z.input<typeof updateSolanaMintSchema>, "mintId">;

/** Body of `solanaMints.transfer` and `solanaMints.mintTo`. */
export type SolanaMintTransferParams = z.input<typeof solanaMintTransferSchema>;

/** Body of `solanaMints.burn`. */
export type SolanaMintBurnParams = z.input<typeof solanaMintBurnSchema>;

/** Body of `solanaMints.createAta`. */
export type SolanaMintCreateAtaParams = z.input<typeof solanaMintCreateAtaSchema>;

/** Body of `solanaMints.freeze` and `solanaMints.thaw`. */
export type SolanaMintFreezeThawParams = z.input<typeof solanaMintFreezeThawSchema>;
