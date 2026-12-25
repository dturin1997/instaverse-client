import { apiBase } from "./base";

const site = "https://instaverse.djturin.dev";
const railway = "https://instaverse-server-production.up.railway.app";

test("only the live site defaults to the confirmed Railway API", () => {
  expect(apiBase(site)).toBe(railway);
  expect(apiBase("http://localhost:3000")).toBe("");
  expect(apiBase("https://preview.example.org")).toBe("");
});

test("build settings take priority and trailing slashes are removed", () => {
  expect(apiBase(site, " https://api.example.org/ ", railway)).toBe(
    "https://api.example.org",
  );
  expect(apiBase(site, "", "https://legacy.example.org/")).toBe(
    "https://legacy.example.org",
  );
});

test("the live site sends both feed and signup requests to Railway", async () => {
  vi.stubGlobal("window", { location: { origin: site } });
  vi.stubEnv("VITE_API_URL", "");
  vi.stubEnv("REACT_APP_BASE_URL", "");
  const fetch = vi
    .fn()
    .mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
  vi.stubGlobal("fetch", fetch);
  try {
    const { fetchStories, authenticate } = await import("./index");
    await fetchStories(new AbortController().signal);
    await authenticate(true, {});
    expect(
      fetch.mock.calls.map(([url, options]) => [url, options.method]),
    ).toEqual([
      [railway + "/stories?limit=12", "GET"],
      [railway + "/user/signup", "POST"],
    ]);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
