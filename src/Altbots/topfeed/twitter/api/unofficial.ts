import { Data, Effect } from "effect";
import secrets from "../../../../Configuration/secrets";
import { type Response, responseSchema } from "../constants";

class TwitterUnofficialApiError extends Data.TaggedError("TwitterUnofficialApiError") {}
class UnableToParseResponseError extends Data.TaggedError("UnableToParseResponseError") {}

export const fetchTwitterUnofficialApi = (query: string) =>
  Effect.gen(function* () {
    const blipbirdKey = secrets.blipbirdApiKey?.trim();
    const key = blipbirdKey || secrets.twitterAlternateApiKey;
    if (!key) {
      return yield* Effect.fail("Unable to handle webhook: MISSING_TWITTER_API_KEY");
    }

    const origin = blipbirdKey ? "https://api.blipbird.com" : "https://api.twitterapi.io";
    const url = new URL("/twitter/tweet/advanced_search", origin);
    url.searchParams.append("query", query);
    url.searchParams.append("queryType", "Latest");

    yield* Effect.log(`Fetching tweets with query: ${url.toString()}`);

    const options: RequestInit = {
      redirect: "error",
      method: "GET",
      headers: {
        "X-API-Key": key,
        "Content-Type": "application/json",
      },
    };

    const result = yield* Effect.tryPromise({
      try: async () => {
        const response = await fetch(url.toString(), options);
        if (!response.ok) throw new Error(`Search returned HTTP ${response.status}`);
        const body = await response.json();
        if (body?.status === "error" || body?.error) throw new Error("Search failed");
        return body;
      },
      catch: () => new TwitterUnofficialApiError(),
    });
    const fetchedAt = Date.now();

    return yield* Effect.try({
      try: () => responseSchema.parse(result),
      catch: () => new UnableToParseResponseError(),
    }).pipe(Effect.map((parsedResult) => ({ fetchedAt, query, parsedResult }) satisfies Response));
  });
