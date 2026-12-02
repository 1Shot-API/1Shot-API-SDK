/// <reference types="jest" />

import { OneShotClient } from "../src/client.js";
import { OneShotApiError } from "../src/errors.js";

const token = { access_token: "token", expires_in: 3600 };

function respond(status: number, body: unknown, statusText = ""): Response {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    statusText,
    headers: { "Content-Type": "application/json" },
  });
}

/** A client whose fetch answers the token request, then `response`. */
function clientAnswering(response: Response): OneShotClient {
  const responses = [respond(200, token), response];
  globalThis.fetch = (async () => responses.shift()!) as unknown as typeof fetch;
  return new OneShotClient({ apiKey: "key", apiSecret: "secret" });
}

describe("OneShotApiError", () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("carries the status and the API's error body on a 4xx", async () => {
    const client = clientAnswering(
      respond(400, {
        type: "ERR_BLOCKHASH_EXPIRED",
        message: "The transaction's blockhash has expired",
        data: { chain: -2 },
      })
    );

    const error = (await client
      .request("POST", "/solana/batches/execute", {})
      .catch((e: OneShotApiError) => e)) as OneShotApiError;

    expect(error).toBeInstanceOf(OneShotApiError);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(400);
    expect(error.isClientError).toBe(true);
    expect(error.type).toBe("ERR_BLOCKHASH_EXPIRED");
    expect(error.message).toBe("The transaction's blockhash has expired");
    expect(error.data).toEqual({ chain: -2 });
  });

  it("falls back to the status line when the body is not JSON", async () => {
    const client = clientAnswering(respond(502, "<html>Bad gateway</html>", "Bad Gateway"));

    const error = (await client
      .request("GET", "/chains")
      .catch((e: OneShotApiError) => e)) as OneShotApiError;

    expect(error).toBeInstanceOf(OneShotApiError);
    expect(error.status).toBe(502);
    expect(error.isClientError).toBe(false);
    expect(error.type).toBeNull();
    expect(error.message).toBe("API request failed: 502 Bad Gateway");
  });

  it("is thrown when the token request fails", async () => {
    globalThis.fetch = (async () =>
      respond(401, {
        type: "ERR_UNAUTHORIZED",
        message: "Invalid credentials",
      })) as unknown as typeof fetch;
    const client = new OneShotClient({ apiKey: "key", apiSecret: "wrong" });

    const error = (await client
      .request("GET", "/chains")
      .catch((e: OneShotApiError) => e)) as OneShotApiError;

    expect(error).toBeInstanceOf(OneShotApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe("Invalid credentials");
  });
});
