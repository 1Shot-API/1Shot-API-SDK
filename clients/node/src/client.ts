import { Chains } from "./categories/chains.js";
import { ContractEvents } from "./categories/contractEvents.js";
import { ContractMethods } from "./categories/contractMethods.js";
import { SolanaBatches } from "./categories/solanaBatches.js";
import { SolanaInstructions } from "./categories/solanaInstructions.js";
import { SolanaMints } from "./categories/solanaMints.js";
import { SolanaPrograms } from "./categories/solanaPrograms.js";
import { Structs } from "./categories/structs.js";
import { Transactions } from "./categories/transactions.js";
import { Wallets } from "./categories/wallets.js";
import { Webhooks } from "./categories/webhooks.js";
import { OneShotApiError } from "./errors.js";
import { IOneShotClient } from "./types/client.js";
import { ClientConfig, TokenResponse } from "./types.js";

/** Serialize `bigint` (e.g. viem/ethers uint256) as decimal strings for JSON bodies. */
function jsonReplacer(_key: string, value: unknown): unknown {
  return typeof value === "bigint" ? value.toString() : value;
}

export class OneShotClient implements IOneShotClient {
  private config: ClientConfig;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  public readonly transactions: Transactions;
  public readonly contractMethods: ContractMethods;
  public readonly wallets: Wallets;
  public readonly structs: Structs;
  public readonly chains: Chains;
  public readonly contractEvents: ContractEvents;
  public readonly webhooks: Webhooks;
  public readonly solanaPrograms: SolanaPrograms;
  public readonly solanaInstructions: SolanaInstructions;
  public readonly solanaMints: SolanaMints;
  public readonly solanaBatches: SolanaBatches;

  constructor(config: ClientConfig) {
    this.config = {
      ...config,
      baseUrl: config.baseUrl || "https://api.1shotapi.com/v0",
    };
    this.transactions = new Transactions(this);
    this.contractMethods = new ContractMethods(this);
    this.wallets = new Wallets(this);
    this.structs = new Structs(this);
    this.chains = new Chains(this);
    this.contractEvents = new ContractEvents(this);
    this.webhooks = new Webhooks(this);
    this.solanaPrograms = new SolanaPrograms(this);
    this.solanaInstructions = new SolanaInstructions(this);
    this.solanaMints = new SolanaMints(this);
    this.solanaBatches = new SolanaBatches(this);
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && this.tokenExpiry > new Date()) {
      return this.accessToken;
    }

    const response = await fetch(`${this.config.baseUrl}/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: this.config.apiKey,
        client_secret: this.config.apiSecret,
      }),
    });

    if (!response.ok) {
      throw await OneShotApiError.fromResponse(response, "Failed to get access token");
    }

    const data: TokenResponse = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = new Date(Date.now() + data.expires_in * 1000);
    return this.accessToken;
  }

  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const token = await this.getAccessToken();
    const response = await fetch(`${this.config.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body, jsonReplacer) : undefined,
    });

    if (!response.ok) {
      throw await OneShotApiError.fromResponse(response, "API request failed");
    }

    return response.json();
  }
}
