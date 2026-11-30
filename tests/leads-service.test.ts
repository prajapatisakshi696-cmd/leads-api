import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../src/lib/errors";
import { createLead } from "../src/lib/leads-service";
import { getSupabaseClient } from "../src/lib/supabase";
import { validate, createLeadSchema } from "../src/lib/validation";

vi.mock("server-only", () => ({}));
vi.mock("../src/lib/supabase", () => ({ getSupabaseClient: vi.fn() }));

type QueryResult = {
  data: unknown;
  error: { code?: string; message: string } | null;
};

function makeQuery(result: QueryResult) {
  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    insert: vi.fn(() => query),
    maybeSingle: vi.fn(async () => result),
    single: vi.fn(async () => result),
  };
  return query;
}

const leadInput = validate(createLeadSchema, {
  name: "Alex Smith",
  phone: "416-555-1234",
  source: "website",
});

describe("createLead duplicate protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the existing id when the phone was already present", async () => {
    const existing = makeQuery({
      data: { id: "123e4567-e89b-12d3-a456-426614174000" },
      error: null,
    });
    const client = { from: vi.fn(() => existing) };
    vi.mocked(getSupabaseClient).mockReturnValue(client as never);

    await expect(createLead(leadInput)).rejects.toMatchObject({
      status: 409,
      code: "DUPLICATE_LEAD",
      existingId: "123e4567-e89b-12d3-a456-426614174000",
    });
    expect(existing.insert).not.toHaveBeenCalled();
  });

  it("maps a Postgres unique violation race to the same duplicate response", async () => {
    const noDuplicate = makeQuery({ data: null, error: null });
    const uniqueViolation = makeQuery({
      data: null,
      error: { code: "23505", message: "duplicate key value violates unique constraint" },
    });
    const racedLead = makeQuery({
      data: { id: "123e4567-e89b-12d3-a456-426614174000" },
      error: null,
    });
    const queries = [noDuplicate, uniqueViolation, racedLead];
    const client = { from: vi.fn(() => queries.shift() ?? noDuplicate) };
    vi.mocked(getSupabaseClient).mockReturnValue(client as never);

    await expect(createLead(leadInput)).rejects.toMatchObject({
      status: 409,
      code: "DUPLICATE_LEAD",
      existingId: "123e4567-e89b-12d3-a456-426614174000",
    });
    expect(client.from).toHaveBeenCalledTimes(3);
  });

  it("preserves unexpected database errors for generic server handling", async () => {
    const failedLookup = makeQuery({
      data: null,
      error: { code: "XX000", message: "database unavailable" },
    });
    vi.mocked(getSupabaseClient).mockReturnValue({ from: vi.fn(() => failedLookup) } as never);

    await expect(createLead(leadInput)).rejects.toBeInstanceOf(Error);
    await expect(createLead(leadInput)).rejects.not.toBeInstanceOf(ApiError);
  });
});
