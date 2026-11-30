import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../src/lib/errors";

const service = vi.hoisted(() => ({
  createLead: vi.fn(),
  listLeads: vi.fn(),
  getLead: vi.fn(),
  updateLead: vi.fn(),
}));

vi.mock("@/lib/leads-service", () => service);

import { GET as listRoute, POST } from "../src/app/api/leads/route";
import { GET as getRoute, PATCH } from "../src/app/api/leads/[id]/route";

const id = "123e4567-e89b-12d3-a456-426614174000";

function apiRequest(path: string, key = "test-key", body?: string): Request {
  return new Request(`http://localhost${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "x-api-key": key, "content-type": "application/json" },
    body,
  });
}

async function responseBody(response: Response): Promise<Record<string, unknown>> {
  return response.json() as Promise<Record<string, unknown>>;
}

beforeEach(() => {
  process.env.API_KEY = "test-key";
  vi.resetAllMocks();
  service.createLead.mockResolvedValue({ id, notes: [] });
  service.listLeads.mockResolvedValue({ data: [], next_cursor: null });
  service.getLead.mockResolvedValue({ id, notes: [] });
  service.updateLead.mockResolvedValue({ id, notes: [] });
});

describe("leads routes", () => {
  it("authenticates before parsing or validating a request", async () => {
    const response = await POST(
      new Request("http://localhost/api/leads", { method: "POST", body: "{" }),
    );
    expect(response.status).toBe(401);
    expect(service.createLead).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(apiRequest("/api/leads", "test-key", "{"));
    expect(response.status).toBe(400);
    expect(await responseBody(response)).toMatchObject({
      error: { code: "INVALID_JSON" },
    });
  });

  it("creates a lead and ignores client-supplied status and timestamps", async () => {
    const response = await POST(
      apiRequest(
        "/api/leads",
        "test-key",
        JSON.stringify({
          name: "Alex Smith",
          phone: "416-555-1234",
          source: "website",
          status: "closed_won",
          created_at: "2000-01-01",
        }),
      ),
    );
    const body = await responseBody(response);
    expect(response.status).toBe(201);
    expect(service.createLead).toHaveBeenCalledOnce();
    expect(service.createLead.mock.calls[0]?.[0]).not.toHaveProperty("status");
    expect(service.createLead.mock.calls[0]?.[0]).not.toHaveProperty("created_at");
    expect(body).toHaveProperty("data");
  });

  it("returns a duplicate conflict with an existing id", async () => {
    service.createLead.mockRejectedValue(
      new ApiError(409, "DUPLICATE_LEAD", "Duplicate.", undefined, id),
    );
    const response = await POST(
      apiRequest(
        "/api/leads",
        "test-key",
        JSON.stringify({ name: "Alex", phone: "416-555-1234", source: "website" }),
      ),
    );
    expect(response.status).toBe(409);
    expect(await responseBody(response)).toMatchObject({
      error: { code: "DUPLICATE_LEAD", existing_id: id },
    });
  });

  it("validates list filters and applies pagination", async () => {
    const invalid = await listRoute(apiRequest("/api/leads?status=unknown"));
    expect(invalid.status).toBe(400);
    expect(service.listLeads).not.toHaveBeenCalled();

    const invalidSource = await listRoute(apiRequest("/api/leads?source=other"));
    expect(invalidSource.status).toBe(400);
    expect(service.listLeads).not.toHaveBeenCalled();

    const valid = await listRoute(
      apiRequest("/api/leads?status=contacted&source=website&limit=35"),
    );
    expect(valid.status).toBe(200);
    expect(service.listLeads).toHaveBeenCalledWith(
      { status: "contacted", source: "website" },
      35,
      undefined,
    );
    expect(await responseBody(valid)).toMatchObject({
      data: [],
      pagination: { limit: 35, next_cursor: null },
    });
  });

  it("returns 400 for invalid cursors", async () => {
    const response = await listRoute(apiRequest("/api/leads?cursor=invalid"));
    expect(response.status).toBe(400);
    expect(service.listLeads).not.toHaveBeenCalled();
  });

  it("returns 404 for malformed and unknown ids", async () => {
    const malformed = await getRoute(apiRequest("/api/leads/nope"), {
      params: Promise.resolve({ id: "nope" }),
    });
    expect(malformed.status).toBe(404);
    expect(service.getLead).not.toHaveBeenCalled();

    service.getLead.mockResolvedValueOnce(null);
    const unknown = await getRoute(apiRequest(`/api/leads/${id}`), {
      params: Promise.resolve({ id }),
    });
    expect(unknown.status).toBe(404);
  });

  it("returns 400 when PATCH has neither a status nor a note", async () => {
    const response = await PATCH(
      new Request(`http://localhost/api/leads/${id}`, {
        method: "PATCH",
        headers: { "x-api-key": "test-key", "content-type": "application/json" },
        body: "{}",
      }),
      { params: Promise.resolve({ id }) },
    );
    expect(response.status).toBe(400);
    expect(service.updateLead).not.toHaveBeenCalled();
  });

  it("turns unexpected service errors into generic JSON 500 responses", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    service.getLead.mockRejectedValue(new Error("sensitive database detail"));
    const response = await getRoute(apiRequest(`/api/leads/${id}`), {
      params: Promise.resolve({ id }),
    });
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("sensitive database detail");
    errorSpy.mockRestore();
  });
});
