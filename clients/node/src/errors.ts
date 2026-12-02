/**
 * A non-2xx response from the 1Shot API. `status` is the HTTP status: 4xx means the request itself is wrong
 * (retrying the same request will not help), 5xx means the API failed. `type` and `data` come from the
 * API's error body (`{ type, message, data }`) when it has one.
 */
export class OneShotApiError extends Error {
  public constructor(
    message: string,
    public readonly status: number,
    public readonly type: string | null = null,
    public readonly data: unknown = null
  ) {
    super(message);
    this.name = "OneShotApiError";
  }

  /** True for a 4xx response: the request was refused and sending it again unchanged will fail again. */
  public get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /** Builds the error from a failed response, reading the API's error body when it is JSON. */
  public static async fromResponse(response: Response, fallback: string): Promise<OneShotApiError> {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // Not JSON (a proxy page, an empty body): keep the status and the fallback message.
    }
    const fields =
      typeof body === "object" && body != null ? (body as Record<string, unknown>) : {};
    const message =
      typeof fields.message === "string" && fields.message !== ""
        ? fields.message
        : `${fallback}: ${response.status} ${response.statusText}`.trim();
    return new OneShotApiError(
      message,
      response.status,
      typeof fields.type === "string" ? fields.type : null,
      fields.data ?? null
    );
  }
}
