import { afterEach, expect, mock, test } from "bun:test";
import { Effect } from "effect";

const secrets = { twitterAlternateApiKey: "legacy", blipbirdApiKey: "" };
mock.module("../../../../Configuration/secrets", () => ({ default: secrets }));
mock.module("../../../../Configuration/config", () => ({
  channelIDs: { topfeed: {} },
  roles: { topfeed: { selectable: {} } },
}));
const { fetchTwitterUnofficialApi } = await import("./unofficial");
const originalFetch = globalThis.fetch;
const query = "from:demo OR #music";
const search = () => Effect.runPromise(fetchTwitterUnofficialApi(query));

afterEach(() => {
  globalThis.fetch = originalFetch;
  secrets.blipbirdApiKey = "";
});

test("a separate Blipbird key selects only its own search endpoint", async () => {
  secrets.blipbirdApiKey = " new ";
  const tweet = {
    id: "123",
    url: "https://x.com/demo/status/123",
    author: { userName: "demo", name: "Demo" },
    text: "hello",
    createdAt: "2026-01-01",
    quoted_tweet: null,
    retweeted_tweet: null,
    extendedEntities: null,
  };
  globalThis.fetch = (async (input, options) => {
    const url = new URL(String(input));
    expect(url.origin + url.pathname).toBe("https://api.blipbird.com/twitter/tweet/advanced_search");
    expect(url.searchParams.get("query")).toBe(query);
    expect(url.searchParams.get("queryType")).toBe("Latest");
    expect(options?.redirect).toBe("error");
    expect(new Headers(options?.headers).get("x-api-key")).toBe("new");
    return Response.json({ tweets: [tweet] });
  }) as typeof fetch;
  expect((await search()).parsedResult.tweets).toEqual([tweet]);
});

test("a blank new key leaves the original host and key paired", async () => {
  secrets.blipbirdApiKey = " ";
  globalThis.fetch = (async (input, options) => {
    expect(new URL(String(input)).hostname).toBe("api.twitterapi.io");
    expect(new Headers(options?.headers).get("x-api-key")).toBe("legacy");
    return Response.json({ tweets: [] });
  }) as typeof fetch;
  expect((await search()).parsedResult.tweets).toEqual([]);
});

test("a failed search cannot become an empty successful poll", async () => {
  for (const status of [410, 200]) {
    globalThis.fetch = Object.assign(async () => Response.json({ tweets: [], status: "error" }, { status }), {
      preconnect: originalFetch.preconnect,
    });
    await expect(search()).rejects.toThrow();
  }
});
