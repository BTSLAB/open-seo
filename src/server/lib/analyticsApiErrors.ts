// What an analytics provider's API client throws. Each provider's reports map
// these onto the shared AnalyticsReportError codes (apiKeyProviderErrors.ts).

export class AnalyticsApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "AnalyticsApiError";
  }
}

export class AnalyticsMalformedResponseError extends Error {
  constructor(providerName: string) {
    super(`${providerName} returned a response BTS RankWatch couldn't read.`);
    this.name = "AnalyticsMalformedResponseError";
  }
}

/**
 * A self-hosted instance on the Docker edition: its DNS-pinning gateway carries
 * crawler GETs only, without the Authorization header an analytics API needs.
 */
export class SelfHostedUnavailableError extends Error {
  constructor(providerName: string) {
    super(`This BTS RankWatch install can connect ${providerName} Cloud only.`);
    this.name = "SelfHostedUnavailableError";
  }
}

/** A self-hosted address BTS RankWatch refuses to call (private, reserved or not https). */
export class SelfHostedAddressRejectedError extends Error {
  constructor(providerName: string) {
    super(
      `BTS RankWatch can't reach that ${providerName} address. Use the public https address of your ${providerName} instance.`,
    );
    this.name = "SelfHostedAddressRejectedError";
  }
}
