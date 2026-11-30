import { describe, expect, it } from "vitest";
import { decodeCursor, encodeCursor, parsePagination } from "../src/lib/pagination";

const cursor = {
  created_at: "2026-01-02T03:04:05.123Z",
  id: "123e4567-e89b-12d3-a456-426614174000",
};

describe("cursor pagination", () => {
  it("defaults the limit to 20", () => {
    expect(parsePagination(new URLSearchParams())).toEqual({ limit: 20 });
  });

  it("caps the limit at 100", () => {
    expect(parsePagination(new URLSearchParams("limit=500")).limit).toBe(100);
  });

  it.each(["0", "-1", "1.5", "abc"])("rejects invalid limit %s", (limit) => {
    expect(() => parsePagination(new URLSearchParams(`limit=${limit}`))).toThrow(
      expect.objectContaining({ status: 400 }),
    );
  });

  it("encodes and decodes a cursor", () => {
    expect(decodeCursor(encodeCursor(cursor))).toEqual(cursor);
  });

  it("rejects an invalid cursor", () => {
    expect(() => decodeCursor("not-a-cursor")).toThrow(
      expect.objectContaining({ status: 400, code: "VALIDATION_ERROR" }),
    );
  });
});
