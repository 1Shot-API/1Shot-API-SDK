/// <reference types="jest" />

import { ZodError } from "zod";

import { Chains } from "../src/categories/chains.js";
import { SolanaBatches } from "../src/categories/solanaBatches.js";
import { SolanaInstructions } from "../src/categories/solanaInstructions.js";
import { SolanaMints } from "../src/categories/solanaMints.js";
import { SolanaPrograms } from "../src/categories/solanaPrograms.js";
import { Transactions } from "../src/categories/transactions.js";
import { Wallets } from "../src/categories/wallets.js";
import { IOneShotClient } from "../src/types/client.js";
import { chainInfoSchema } from "../src/validation/chain.js";
import { chainIdSchema } from "../src/validation/common.js";
import { executeSolanaBatchSchema } from "../src/validation/solanaBatch.js";
import { solanaInstructionCallSchema } from "../src/validation/solanaInstruction.js";
import { transactionSchema } from "../src/validation/transaction.js";
import { walletSchema } from "../src/validation/wallet.js";

/** Records each request and answers with the next queued response. */
class FakeClient implements IOneShotClient {
  public calls: Array<{ method: string; path: string; body?: unknown }> = [];
  public constructor(private response: unknown) {}

  public async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    this.calls.push({ method, path, body });
    return this.response as T;
  }
}

const businessId = "466fcc2c-0000-4000-8000-000000000001";
const walletId = "57c3ffef-0000-4000-8000-000000000002";
const programId = "3c9a1d4e-5b2f-4e8a-9c71-0d6f2a8b4e13";
const instructionId = "7e2b9f30-1c4d-4a6e-8f5b-2d9c0a7e6b41";
const mintId = "9b4f6a12-3e8d-4c7b-a1f0-5e2d8c9b7a36";
const executionId = "8a6e0804-2bd0-4672-b79d-d97027f90720";
const owner = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
const programAddress = "11111111111111111111111111111111";
const mintAddress = "So11111111111111111111111111111111111111112";
const signature =
  "5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW";
const bookkeeping = { updated: 1762400000, created: 1762400000, deleted: false };

const receipt = {
  signature,
  slot: 519522573,
  blockTime: 1762400000,
  feeLamports: "5010",
  computeUnitsConsumed: 737,
  confirmationStatus: "confirmed",
  err: null,
  programLogs: ["Program 11111111111111111111111111111111 success"],
};

const evmTransaction = {
  id: executionId,
  contractMethodIds: ["f4e3d951-85ad-42fa-8e21-75545145c7cb"],
  apiCredentialId: null,
  apiKey: null,
  userId: null,
  status: "Completed",
  transactionHash: "0xabc",
  contractAddress: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
  name: "Transfer",
  functionName: "transfer",
  chainId: 8453,
  memo: null,
  completed: 1762400000,
  walletId,
  failureReason: null,
  from: "0x1234567890123456789012345678901234567890",
  to: null,
  gasPrice: "1",
  gasLimit: "21000",
  maxFeePerGas: null,
  maxPriorityFeePerGas: null,
  gasUsed: "21000",
  logs: [],
  ...bookkeeping,
};

const solanaTransaction = {
  ...evmTransaction,
  contractMethodIds: [instructionId],
  transactionHash: signature,
  contractAddress: programAddress,
  functionName: "transfer",
  chainId: -2,
  from: owner,
  to: owner,
  gasPrice: null,
  gasLimit: null,
  gasUsed: null,
  chainTechnology: 1,
  solana: receipt,
};

const wireTransaction = "AQIDBAUGBwg=";
const webhookEndpointId = "5a6d4da1-8d6f-4d81-8c6f-4e5f60718293";
const batchTransaction = {
  ...solanaTransaction,
  contractMethodIds: [],
  contractAddress: owner,
  name: "Solana Batch",
  functionName: "batch",
  to: null,
  solanaBatch: {
    version: "V0",
    messageHash: "47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=",
    instructionCount: 1,
    usesLookupTables: false,
    lookupTableAddresses: [],
    instructions: [
      {
        programAddress: "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
        programName: "Memo",
        accountIndices: [1],
        dataLength: 5,
      },
    ],
  },
  webhookEndpointId,
};

const program = {
  id: programId,
  businessId,
  chainId: -2,
  programAddress,
  name: "System",
  description: "",
  hasIdl: false,
  ...bookkeeping,
};

const instruction = {
  id: instructionId,
  programId,
  businessId,
  chainId: -2,
  walletId,
  name: "Transfer SOL",
  description: "",
  instructionName: "transfer",
  accounts: [
    { name: "from", isSigner: true, isWritable: true, source: { kind: "FeePayer" } },
    {
      name: "to",
      isSigner: false,
      isWritable: true,
      source: { kind: "Param", paramName: "to" },
    },
  ],
  argLayout: {
    encoding: "RawBorsh",
    discriminator: [2, 0, 0, 0],
    args: [{ name: "lamports", type: "u64" }],
    types: [],
  },
  computeBudget: null,
  callbackUrl: null,
  publicKey: null,
  ...bookkeeping,
};

const mint = {
  id: mintId,
  businessId,
  chainId: -2,
  walletId,
  mintAddress,
  tokenProgram: "Token",
  decimals: 6,
  name: "Test token",
  description: "",
  callbackUrl: null,
  publicKey: null,
  ...bookkeeping,
};

const page = (items: unknown[]) => ({
  response: items,
  page: 1,
  pageSize: 25,
  totalResults: items.length,
});

const call = { params: { to: owner, lamports: "1000" } };
const transferParams = { params: { destinationOwner: owner, amount: "1000000" } };

type Case = {
  name: string;
  response: unknown;
  invoke: (client: IOneShotClient) => Promise<unknown>;
  method: string;
  path: string;
  body?: unknown;
};

const cases: Case[] = [
  // Programs
  {
    name: "solanaPrograms.create",
    response: program,
    invoke: (c) =>
      new SolanaPrograms(c).create(businessId, { chainId: -2, programAddress, name: "System" }),
    method: "POST",
    path: `/business/${businessId}/solana/programs`,
    body: { chainId: -2, programAddress, name: "System" },
  },
  {
    name: "solanaPrograms.importIdl",
    response: { program, instructions: [instruction], warnings: [] },
    invoke: (c) =>
      new SolanaPrograms(c).importIdl(businessId, { chainId: -2, walletId, programAddress }),
    method: "POST",
    path: `/business/${businessId}/solana/programs/idl`,
    body: { chainId: -2, walletId, programAddress },
  },
  {
    name: "solanaPrograms.list",
    response: page([program]),
    invoke: (c) => new SolanaPrograms(c).list(businessId, { chainId: -2, page: 2 }),
    method: "GET",
    path: `/business/${businessId}/solana/programs?chainId=-2&page=2`,
  },
  {
    name: "solanaPrograms.get",
    response: {
      ...program,
      hasIdl: true,
      idl: {
        address: programAddress,
        metadata: { name: "p", version: "0.1.0", spec: "0.1.0" },
        instructions: [],
      },
    },
    invoke: (c) => new SolanaPrograms(c).get(programId),
    method: "GET",
    path: `/solana/programs/${programId}`,
  },
  {
    name: "solanaPrograms.update",
    response: program,
    invoke: (c) => new SolanaPrograms(c).update(programId, { name: "Renamed" }),
    method: "PUT",
    path: `/solana/programs/${programId}`,
    body: { name: "Renamed" },
  },
  {
    name: "solanaPrograms.delete",
    response: { success: true },
    invoke: (c) => new SolanaPrograms(c).delete(programId),
    method: "DELETE",
    path: `/solana/programs/${programId}`,
  },
  {
    name: "solanaPrograms.addInstruction",
    response: instruction,
    invoke: (c) =>
      new SolanaPrograms(c).addInstruction(programId, {
        walletId,
        name: instruction.name,
        instructionName: instruction.instructionName,
        accounts: instruction.accounts as never,
        argLayout: instruction.argLayout as never,
      }),
    method: "POST",
    path: `/solana/programs/${programId}/instructions`,
  },
  {
    name: "solanaPrograms.readAccount",
    response: {
      address: owner,
      owner: programAddress,
      lamports: "1000",
      slot: 1,
      accountType: "Counter",
      data: { count: "1" },
    },
    invoke: (c) => new SolanaPrograms(c).readAccount(programId, owner, { accountType: "Counter" }),
    method: "GET",
    path: `/solana/programs/${programId}/accounts/${owner}?accountType=Counter`,
  },
  // Batches
  {
    name: "solanaBatches.simulate",
    response: {
      success: true,
      err: null,
      logs: [],
      unitsConsumed: 813,
      returnData: null,
      feeLamports: "10020",
    },
    invoke: (c) => new SolanaBatches(c).simulate({ walletId, transaction: wireTransaction }),
    method: "POST",
    path: "/solana/batches/simulate",
    body: { walletId, transaction: wireTransaction },
  },
  {
    name: "solanaBatches.execute",
    response: batchTransaction,
    invoke: (c) =>
      new SolanaBatches(c).execute({
        walletId,
        transaction: wireTransaction,
        webhookEndpointId,
        sponsorOnly: true,
      }),
    method: "POST",
    path: "/solana/batches/execute",
    body: { walletId, transaction: wireTransaction, webhookEndpointId, sponsorOnly: true },
  },
  // Instructions
  {
    name: "solanaInstructions.list",
    response: page([instruction]),
    invoke: (c) => new SolanaInstructions(c).list(businessId, { programId }),
    method: "GET",
    path: `/business/${businessId}/solana/instructions?programId=${programId}`,
  },
  {
    name: "solanaInstructions.get",
    response: instruction,
    invoke: (c) => new SolanaInstructions(c).get(instructionId),
    method: "GET",
    path: `/solana/instructions/${instructionId}`,
  },
  {
    name: "solanaInstructions.update",
    response: instruction,
    invoke: (c) => new SolanaInstructions(c).update(instructionId, { computeBudget: null }),
    method: "PUT",
    path: `/solana/instructions/${instructionId}`,
    body: { computeBudget: null },
  },
  {
    name: "solanaInstructions.delete",
    response: { success: true },
    invoke: (c) => new SolanaInstructions(c).delete(instructionId),
    method: "DELETE",
    path: `/solana/instructions/${instructionId}`,
  },
  {
    name: "solanaInstructions.simulate",
    response: { success: true, err: null, logs: [], unitsConsumed: 150, returnData: null },
    invoke: (c) => new SolanaInstructions(c).simulate(instructionId, call),
    method: "POST",
    path: `/solana/instructions/${instructionId}/simulate`,
    body: call,
  },
  {
    name: "solanaInstructions.estimate",
    response: {
      baseFeeLamports: "5000",
      priorityFeeLamports: "10",
      rentLamports: "0",
      totalLamports: "5010",
      computeUnitLimit: 200,
      computeUnitPrice: "1000",
    },
    invoke: (c) => new SolanaInstructions(c).estimate(instructionId, call),
    method: "POST",
    path: `/solana/instructions/${instructionId}/estimate`,
    body: call,
  },
  {
    name: "solanaInstructions.encode",
    response: {
      feePayer: owner,
      instructions: [
        {
          programId: programAddress,
          accounts: [{ kind: "Static", address: owner, isSigner: true, isWritable: true }],
          data: "AgAAAA==",
        },
      ],
      ephemeralSigners: [],
      target: { kind: "Instruction", programId, instructionId },
    },
    invoke: (c) => new SolanaInstructions(c).encode(instructionId, call),
    method: "POST",
    path: `/solana/instructions/${instructionId}/encode`,
    body: call,
  },
  {
    name: "solanaInstructions.execute",
    response: solanaTransaction,
    invoke: (c) => new SolanaInstructions(c).execute(instructionId, call),
    method: "POST",
    path: `/solana/instructions/${instructionId}/execute`,
    body: call,
  },
  // Mints
  {
    name: "solanaMints.register",
    response: mint,
    invoke: (c) =>
      new SolanaMints(c).register(businessId, { chainId: -2, mintAddress, walletId, name: "T" }),
    method: "POST",
    path: `/business/${businessId}/solana/mints`,
    body: { chainId: -2, mintAddress, walletId, name: "T" },
  },
  {
    name: "solanaMints.create",
    response: { mint: { ...mint, mintAddress: null }, transaction: solanaTransaction },
    invoke: (c) =>
      new SolanaMints(c).create(businessId, {
        chainId: -2,
        walletId,
        name: "T",
        decimals: 6,
        tokenProgram: "Token",
        freezeAuthority: owner,
      }),
    method: "POST",
    path: `/business/${businessId}/solana/mints/create`,
  },
  {
    name: "solanaMints.list",
    response: page([mint]),
    invoke: (c) => new SolanaMints(c).list(businessId),
    method: "GET",
    path: `/business/${businessId}/solana/mints`,
  },
  {
    name: "solanaMints.get",
    response: mint,
    invoke: (c) => new SolanaMints(c).get(mintId),
    method: "GET",
    path: `/solana/mints/${mintId}`,
  },
  {
    name: "solanaMints.update",
    response: mint,
    invoke: (c) => new SolanaMints(c).update(mintId, { callbackUrl: null }),
    method: "PUT",
    path: `/solana/mints/${mintId}`,
    body: { callbackUrl: null },
  },
  {
    name: "solanaMints.delete",
    response: { success: true },
    invoke: (c) => new SolanaMints(c).delete(mintId),
    method: "DELETE",
    path: `/solana/mints/${mintId}`,
  },
  {
    name: "solanaMints.transfer",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).transfer(mintId, transferParams),
    method: "POST",
    path: `/solana/mints/${mintId}/transfer`,
    body: transferParams,
  },
  {
    name: "solanaMints.mintTo",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).mintTo(mintId, transferParams),
    method: "POST",
    path: `/solana/mints/${mintId}/mintTo`,
    body: transferParams,
  },
  {
    name: "solanaMints.burn",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).burn(mintId, { params: { amount: "1" }, memo: "burn" }),
    method: "POST",
    path: `/solana/mints/${mintId}/burn`,
    body: { params: { amount: "1" }, memo: "burn" },
  },
  {
    name: "solanaMints.createAta",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).createAta(mintId, { params: { owner } }),
    method: "POST",
    path: `/solana/mints/${mintId}/createAta`,
    body: { params: { owner } },
  },
  {
    name: "solanaMints.freeze",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).freeze(mintId, { params: { tokenAccountOwner: owner } }),
    method: "POST",
    path: `/solana/mints/${mintId}/freeze`,
    body: { params: { tokenAccountOwner: owner } },
  },
  {
    name: "solanaMints.thaw",
    response: solanaTransaction,
    invoke: (c) => new SolanaMints(c).thaw(mintId, { params: { tokenAccountOwner: owner } }),
    method: "POST",
    path: `/solana/mints/${mintId}/thaw`,
    body: { params: { tokenAccountOwner: owner } },
  },
  {
    name: "solanaMints.info",
    response: {
      address: mintAddress,
      decimals: 6,
      supply: "1000000",
      mintAuthority: owner,
      freezeAuthority: null,
      tokenProgram: "Token",
      isInitialized: true,
    },
    invoke: (c) => new SolanaMints(c).info(mintId),
    method: "GET",
    path: `/solana/mints/${mintId}/info`,
  },
  {
    name: "solanaMints.balance",
    response: { tokenAccount: null },
    invoke: (c) => new SolanaMints(c).balance(mintId, owner),
    method: "GET",
    path: `/solana/mints/${mintId}/balance/${owner}`,
  },
];

describe("Solana categories", () => {
  it("cover all 32 Solana operations", () => {
    expect(cases).toHaveLength(32);
  });

  test.each(cases)("$name sends $method $path and parses the response", async (testCase) => {
    // Arrange
    const client = new FakeClient(testCase.response);

    // Act
    const result = await testCase.invoke(client);

    // Assert
    expect(client.calls).toHaveLength(1);
    expect(client.calls[0].method).toBe(testCase.method);
    expect(client.calls[0].path).toBe(testCase.path);
    if (testCase.body !== undefined) {
      expect(client.calls[0].body).toEqual(testCase.body);
    }
    expect(result).toBeDefined();
  });

  it("rejects a malformed instruction ID before sending anything", async () => {
    // Arrange
    const client = new FakeClient(instruction);

    // Act
    const act = new SolanaInstructions(client).get("not-a-uuid");

    // Assert
    await expect(act).rejects.toBeInstanceOf(ZodError);
    expect(client.calls).toHaveLength(0);
  });
});

describe("Chain ids", () => {
  it("accept the Solana chains -1 and -2 and reject 0", () => {
    expect(chainIdSchema.parse(-1)).toBe(-1);
    expect(chainIdSchema.parse(-2)).toBe(-2);
    expect(() => chainIdSchema.parse(0)).toThrow(ZodError);
  });

  it("let a chain list with Solana chains parse", async () => {
    // Arrange
    const client = new FakeClient(
      page([
        {
          name: "Solana Devnet",
          chainId: -2,
          chainTechnology: 1,
          averageBlockMiningTime: 0.4,
          nativeCurrency: { name: "Solana", symbol: "SOL", decimals: 9 },
          type: "Testnet",
        },
      ])
    );

    // Act
    const chains = await new Chains(client).list();

    // Assert
    expect(chains.response[0].chainId).toBe(-2);
    expect(chains.response[0].chainTechnology).toBe(1);
  });

  it("default chainTechnology to EVM for servers that predate Solana", () => {
    const chain = chainInfoSchema.parse({
      name: "Base",
      chainId: 8453,
      averageBlockMiningTime: 2,
      nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
      type: "Mainnet",
    });
    expect(chain.chainTechnology).toBe(0);
  });

  it("keep the EVM-only gas fee route positive-only", async () => {
    // Arrange
    const client = new FakeClient({});

    // Act
    const act = new Chains(client).getFees(-2);

    // Assert
    await expect(act).rejects.toBeInstanceOf(ZodError);
    expect(client.calls).toHaveLength(0);
  });

  it("let a Solana wallet with balances parse", () => {
    const wallet = walletSchema.parse({
      id: walletId,
      accountAddress: owner,
      businessId,
      userId: null,
      chainId: -2,
      name: "Devnet",
      description: "",
      isAdmin: false,
      accountBalanceDetails: {
        type: 1,
        ticker: "SOL",
        chainId: -2,
        tokenAddress: "",
        accountAddress: owner,
        balance: "1000000000",
        decimals: 9,
      },
      erc7702ContractAddress: null,
      updated: 1762400000,
      created: 1762400000,
    });
    expect(wallet.accountBalanceDetails?.type).toBe(1);
  });

  it("send a Solana chain filter when listing wallets and transactions", async () => {
    // Arrange
    const walletClient = new FakeClient(page([]));
    const transactionClient = new FakeClient(page([solanaTransaction]));

    // Act
    await new Wallets(walletClient).list(businessId, { chainId: -2 });
    const transactions = await new Transactions(transactionClient).list(businessId, {
      chainId: -2,
    });

    // Assert
    expect(walletClient.calls[0].path).toContain("chainId=-2");
    expect(transactionClient.calls[0].path).toContain("chainId=-2");
    expect(transactions.response[0].solana?.signature).toBe(signature);
  });
});

describe("Transactions", () => {
  it("parse a Solana execution with its receipt", () => {
    const parsed = transactionSchema.parse(solanaTransaction);
    expect(parsed.chainTechnology).toBe(1);
    expect(parsed.solana?.feeLamports).toBe("5010");
  });

  it("default the new fields when a server predates Solana", () => {
    const parsed = transactionSchema.parse(evmTransaction);
    expect(parsed.chainTechnology).toBe(0);
    expect(parsed.solana).toBeNull();
    expect(parsed.solanaBatch).toBeNull();
    expect(parsed.webhookEndpointId).toBeNull();
  });

  it("parse a Solana batch execution with its summary and webhook endpoint", () => {
    const parsed = transactionSchema.parse(batchTransaction);
    expect(parsed.solanaBatch?.instructionCount).toBe(1);
    expect(parsed.solanaBatch?.instructions[0].programName).toBe("Memo");
    expect(parsed.webhookEndpointId).toBe(webhookEndpointId);
  });
});

describe("Solana instruction calls", () => {
  it("reject an extra account with an unknown field", () => {
    expect(() =>
      solanaInstructionCallSchema.parse({
        params: {},
        extraAccounts: [{ address: owner, isWritable: true, isSigner: true }],
      })
    ).toThrow(ZodError);
  });

  it("reject an extra account with a non-base58 address", () => {
    expect(() =>
      solanaInstructionCallSchema.parse({
        params: {},
        extraAccounts: [
          { address: "0x1234567890123456789012345678901234567890", isWritable: false },
        ],
      })
    ).toThrow(ZodError);
  });
});

describe("Solana batches", () => {
  it("reject a transaction that is not Base64", () => {
    expect(() => executeSolanaBatchSchema.parse({ walletId, transaction: "not base64!" })).toThrow(
      ZodError
    );
  });

  it("reject a webhookEndpointId that is not a UUID", () => {
    expect(() =>
      executeSolanaBatchSchema.parse({
        walletId,
        transaction: wireTransaction,
        webhookEndpointId: "endpoint",
      })
    ).toThrow(ZodError);
  });
});
