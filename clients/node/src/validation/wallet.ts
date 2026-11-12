import { z } from "zod";

import { chainIdSchema, chainTechnologySchema } from "./common.js";

// Validation for account balance details
export const accountBalanceDetailsSchema = z
  .object({
    type: chainTechnologySchema,
    ticker: z.string().describe("Symbol of the token"),
    chainId: chainIdSchema.describe("ID of the blockchain network"),
    tokenAddress: z.string().describe("Address of the token contract (empty for native currency)"),
    accountAddress: z
      .string()
      .describe("Address of the wallet account. A base58 address on Solana chains"),
    balance: z
      .string()
      .describe(
        "Current balance of the token in the wallet, in base units (wei on EVM chains, lamports for SOL)"
      ),
    decimals: z.number().int().nonnegative().describe("Number of decimal places for the token"),
  })
  .describe("Details about a token balance in a wallet");

// Validation for wallet
export const walletSchema = z
  .object({
    id: z.uuid().describe("Internal ID of the wallet"),
    accountAddress: z
      .string()
      .describe("Blockchain address of the wallet. A base58 address on Solana chains"),
    businessId: z.uuid().nullable().describe("ID of the business that owns this wallet, if any"),
    userId: z.string().uuid().nullable().describe("ID of the user who owns this wallet, if any"),
    chainId: chainIdSchema.describe("ID of the blockchain network where this wallet exists"),
    name: z.string().describe("Name of the wallet"),
    description: z.string().describe("Description of the wallet"),
    isAdmin: z.boolean().describe("Whether this is an admin wallet with special privileges"),
    accountBalanceDetails: accountBalanceDetailsSchema
      .nullable()
      .describe("Current balance details of the wallet"),
    erc7702ContractAddress: z
      .string()
      .nullable()
      .describe("Address of the ERC-7702 contract that the Wallet has been upgraded to"),
    updated: z.number().describe("Unix timestamp of the last update to this wallet"),
    created: z.number().describe("Unix timestamp when this wallet was created"),
  })
  .describe("A wallet that can hold and manage funds");

// Validation for wallet list response
export const walletListSchema = z
  .object({
    response: z.array(walletSchema).describe("List of wallets"),
    page: z.number().int().positive().describe("Current page number in the paginated results"),
    pageSize: z.number().int().positive().describe("Number of items per page"),
    totalResults: z
      .number()
      .int()
      .nonnegative()
      .describe("Total number of results across all pages"),
  })
  .describe("Paginated list of wallets");

// Validation for wallet update parameters
export const walletUpdateSchema = z
  .object({
    name: z.string().optional().nullable().describe("New name for the wallet"),
    description: z.string().optional().nullable().describe("New description for the wallet"),
  })
  .describe("Parameters for updating a wallet");

// Validation for wallet creation parameters
export const walletCreateSchema = z
  .object({
    chainId: chainIdSchema.describe(
      "ID of the blockchain network where the wallet will be created. Use -1 or -2 for a Solana wallet"
    ),
    name: z.string().describe("Name for the new wallet"),
    description: z.string().optional().nullable().describe("Description for the new wallet"),
  })
  .describe("Parameters for creating a new wallet");

// Validation for list wallets parameters
export const listWalletsSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to list wallets for"),
    chainId: chainIdSchema
      .optional()
      .nullable()
      .describe("Filter wallets by blockchain network ID"),
    pageSize: z
      .number()
      .int()
      .positive()
      .optional()
      .nullable()
      .describe("Number of items per page"),
    page: z.number().int().positive().optional().nullable().describe("Page number to retrieve"),
    name: z.string().optional().nullable().describe("Filter wallets by name"),
  })
  .describe("Parameters for listing wallets");

// Validation for create wallet parameters
export const createWalletSchema = z
  .object({
    businessId: z.uuid().describe("ID of the business to create the wallet for"),
    chainId: chainIdSchema.describe(
      "ID of the blockchain network where the wallet will be created. Use -1 or -2 for a Solana wallet"
    ),
    name: z.string().describe("Name for the new wallet"),
    description: z.string().optional().nullable().describe("Description for the new wallet"),
  })
  .describe("Parameters for creating a new wallet");

// Validation for get wallet parameters
export const getWalletSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to retrieve"),
    includeBalances: z
      .boolean()
      .optional()
      .nullable()
      .describe("Whether to include balance information in the response"),
  })
  .describe("Parameters for retrieving a wallet");

// Validation for update wallet parameters
export const updateWalletSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to update"),
    name: z.string().optional().nullable().describe("New name for the wallet"),
    description: z.string().optional().nullable().describe("New description for the wallet"),
  })
  .describe("Parameters for updating a wallet");

// Validation for delete wallet parameters
export const deleteWalletSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to delete"),
  })
  .describe("Parameters for deleting a wallet");

// Validation for wallet transfer parameters
export const transferWalletSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to transfer funds from"),
    destinationAccountAddress: z
      .string()
      .describe(
        "The destination address to transfer funds to. A base58 address when the wallet is on a Solana chain"
      ),
    transferAmount: z
      .string()
      .optional()
      .nullable()
      .describe(
        "The amount of native token to transfer, in base units (wei on EVM chains, lamports on Solana chains). If omitted, 1Shot API will calculate the maximum amount that can be transferred, getting as close to zeroing out the wallet as possible"
      ),
    memo: z.string().optional().describe("An optional memo for the transfer"),
  })
  .describe("Parameters for transferring native tokens from a wallet");

// Validation for delegation
export const delegationSchema = z
  .object({
    id: z.uuid().describe("Internal ID of the delegation"),
    businessId: z.uuid().describe("ID of the business that owns this delegation"),
    walletId: z.uuid().describe("ID of the wallet that can execute transactions"),
    delegatorAddress: z.string().describe("The address of the delegator account"),
    startTime: z
      .number()
      .nullable()
      .describe("The start time for the delegation. If null, the delegation starts immediately"),
    endTime: z
      .number()
      .nullable()
      .describe("The end time for the delegation. If null, the delegation has no expiration"),
    contractAddresses: z
      .array(z.string())
      .optional()
      .nullable()
      .describe("Array of contract addresses that the wallet can execute transactions for"),
    methods: z
      .array(z.string())
      .optional()
      .nullable()
      .describe(
        "Array of method names that the wallet can execute. If empty, all methods are allowed"
      ),
    delegationData: z
      .array(z.string())
      .min(1)
      .describe(
        "Ordered chain of signed delegations; each element is one delegation as a JSON string"
      ),
    updated: z.number().describe("Unix timestamp of the last update to this delegation"),
    created: z.number().describe("Unix timestamp when this delegation was created"),
  })
  .describe(
    "A delegation allows a wallet to execute transactions on behalf of specified contract addresses and methods"
  );

// Validation for delegation list response
export const delegationListSchema = z
  .object({
    response: z.array(delegationSchema).describe("List of delegations"),
    page: z.number().int().positive().describe("Current page number in the paginated results"),
    pageSize: z.number().int().positive().describe("Number of items per page"),
    totalResults: z
      .number()
      .int()
      .nonnegative()
      .describe("Total number of results across all pages"),
  })
  .describe("Paginated list of delegations");

// Validation for list delegations parameters
export const listDelegationsSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to list delegations for"),
    pageSize: z
      .number()
      .int()
      .positive()
      .optional()
      .nullable()
      .describe("Number of items per page"),
    page: z.number().int().positive().optional().nullable().describe("Page number to retrieve"),
  })
  .describe("Parameters for listing delegations for a wallet");

// Validation for create delegation parameters
export const createDelegationSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to create the delegation for"),
    startTime: z
      .number()
      .optional()
      .nullable()
      .describe(
        "The start time for the delegation. If not provided, the delegation starts immediately"
      ),
    endTime: z
      .number()
      .optional()
      .nullable()
      .describe(
        "The end time for the delegation. If not provided, the delegation has no expiration"
      ),
    contractAddresses: z
      .array(z.string())
      .optional()
      .nullable()
      .describe(
        "Array of contract addresses that the wallet can execute transactions for. Leave this empty to allow all contracts"
      ),
    methods: z
      .array(z.string())
      .optional()
      .nullable()
      .describe(
        "Array of method names that the wallet can execute. If empty, all methods are allowed"
      ),
    delegationData: z
      .array(z.string())
      .min(1)
      .describe(
        "Ordered delegation chain; each item is one signed delegation serialized as a JSON string. BigInts must be encoded as strings"
      ),
  })
  .describe("Parameters for creating a new delegation for a wallet");

// Validation for delete delegation parameters
export const deleteDelegationSchema = z
  .object({
    delegationId: z.uuid().describe("ID of the delegation to delete"),
  })
  .describe("Parameters for deleting a delegation");

// Validation for get signature parameters
export const getSignatureSchema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to get a signature from"),
    type: z
      .enum(["erc3009", "permit2"])
      .describe("The type of signature to get. Currently, only erc3009 and permit2 are supported"),
    contractAddress: z
      .string()
      .describe(
        "The contract address of the token that you are getting a signature for, such as USDC"
      ),
    destinationAddress: z
      .string()
      .describe(
        "The address of the destination that the transfer will be sent to, such as a user's wallet address or another contract"
      ),
    amount: z
      .string()
      .optional()
      .nullable()
      .describe(
        "The amount of the token to transfer. This is in Wei, and depends on the number of decimals of the token. Make sure you know the details of the token you are transferring!"
      ),
    validUntil: z
      .number()
      .optional()
      .nullable()
      .describe(
        "The timestamp until which the signature is valid. This is in seconds since the Unix epoch. For Permit2 signatures, this is the 'deadline' value"
      ),
    validAfter: z
      .number()
      .optional()
      .nullable()
      .describe(
        "The timestamp after which the signature is valid. This is in seconds since the Unix epoch. This is used for Permit2 signatures and will produce an error if it is provided for ERC-3009"
      ),
    fromAddress: z
      .string()
      .optional()
      .nullable()
      .describe(
        "Optional. When set, the ERC-3009 authorization is created with this address as the 'from' (token holder) instead of the server wallet. The server wallet still signs on behalf of this address. Only applicable for erc3009 signature type; ignored for permit2"
      ),
  })
  .describe("Parameters for getting a signature from a wallet");

// EIP-712 typed data for POST /wallets/{walletId}/signature/erc712
export const signTypedDataBodySchema = z
  .object({
    domain: z
      .record(z.string(), z.unknown())
      .describe(
        "EIP-712 domain object (e.g. name, version, chainId, verifyingContract), same as the first argument to eth_signTypedData_v4"
      ),
    types: z
      .record(z.string(), z.unknown())
      .describe(
        "Types map for signTypedData. Do not include EIP712Domain if your library adds it automatically; the API strips it before signing"
      ),
    message: z
      .object({
        primaryType: z.string().describe("Root struct name; must match a key in types"),
        message: z.record(z.string(), z.unknown()).describe("Struct field values for primaryType"),
      })
      .describe(
        "Typed-data root passed to signTypedData: primaryType plus struct message (API body field name is message)"
      ),
  })
  .describe(
    "Body for EIP-712 / erc712 signature via POST (avoids URL length limits for large payloads)"
  );

export const signTypedDataSchema = signTypedDataBodySchema.extend({
  walletId: z.uuid().describe("ID of the wallet that will sign"),
});

// EIP-191 personal message for POST /wallets/{walletId}/signature/erc191
export const signMessageBodySchema = z
  .object({
    message: z
      .string()
      .describe(
        "EIP-191 / personal_sign input. Plain UTF-8 text, or MetaMask-style hex (0x + even-length hex digits) for raw bytes (e.g. a 32-byte keccak digest). Use POST for long messages."
      ),
  })
  .describe("Body for EIP-191 message signature via POST");

export const signMessageSchema = signMessageBodySchema.extend({
  walletId: z.uuid().describe("ID of the wallet that will sign"),
});

// Validation for signature response
export const signatureResponseSchema = z
  .object({
    signature: z.string().describe("The signature of the transfer"),
    data: z.string().describe("The actual data that was signed"),
  })
  .describe("The signature and the data that was signed");

// Validation for authorize Permit2 parameters
export const authorizePermit2Schema = z
  .object({
    walletId: z.uuid().describe("ID of the wallet to authorize Permit2 for"),
    contractAddress: z
      .string()
      .describe("The contract address of the token to authorize Permit2 for"),
  })
  .describe("Parameters for authorizing Permit2 for a wallet");

// Validation for authorize Permit2 response
export const authorizePermit2ResponseSchema = z
  .object({
    success: z.boolean().describe("Whether the authorization was successful"),
  })
  .describe("Response from authorizing Permit2 for a wallet");

// Validation for redelegate parameters
export const redelegateSchema = z
  .object({
    delegationId: z.uuid().describe("The internal uuid of the delegation to redelegate from"),
    delegateAddress: z
      .string()
      .describe("The new delegate address (recipient of the redelegation)"),
  })
  .describe("Parameters for creating a redelegation from an existing delegation");

// Validation for redelegate response
export const redelegateResponseSchema = z
  .object({
    parent: z
      .string()
      .describe(
        "The parent delegation serialized as JSON. Include this and the redelegation (in order) in delegationData when redeeming"
      ),
    redelegation: z.string().describe("The signed redelegation serialized as JSON"),
  })
  .describe("The parent and redelegation as serialized JSON strings (DelegationData)");

// Validation for redelegate with delegation data (variant that accepts parent delegation in body)
export const redelegateWithDelegationDataSchema = z
  .object({
    walletId: z
      .uuid()
      .describe(
        "The internal uuid of the wallet that is the delegate of the passed-in delegation and will sign the redelegation"
      ),
    delegationData: z
      .string()
      .describe(
        "The parent delegation (to this wallet) serialized as a JSON string. BigInts must be encoded as strings"
      ),
    delegateAddress: z.string().describe("The address of the new delegate to redelegate to"),
  })
  .describe(
    "Parameters for redelegation variant that signs a passed-in delegation instead of looking one up by ID"
  );
