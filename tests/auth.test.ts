import { afterEach, describe, expect, it, vi } from "vitest";
import { withApiKey } from "../src/lib/auth";

const originalApiKey = process.env.API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.API_KEY;
  } else {
    process.env.API_KEY = originalApiKey;
  }
});

function request(key?: string): Request {
  return new Request("http://localhost/api/leads", {
    headers: key ? { "x-api-key": key } : {},
  });
}

describe("API key authentication", () => {
  it("rejects a missing key", async () => {
    process.env.API_KEY = "test-key";
    const response = await withApiKey(request(), async () => Response.json({ ok: true }));
    expect(response.status).toBe(401);
  });

  it("rejects a wrong key, including a different-length value", async () => {
    process.env.API_KEY = "test-key";
    const response = await withApiKey(request("wrong"), async () => Response.json({ ok: true }));
    expect(response.status).toBe(401);
  });

  it("accepts a correct key and runs the handler", async () => {
    process.env.API_KEY = "test-key";
    const handler = vi.fn(async () => Response.json({ ok: true }));
    const response = await withApiKey(request("test-key"), handler);
    expect(response.status).toBe(200);
    expect(handler).toHaveBeenCalledOnce();
  });

  it("fails closed when API_KEY is not configured", async () => {
    delete process.env.API_KEY;
    const response = await withApiKey(request("test-key"), async () => Response.json({ ok: true }));
    expect(response.status).toBe(401);
  });
});
