import { describe, expect, it } from "vitest";
import { normalizePhone } from "../src/lib/phone";

describe("normalizePhone", () => {
  it.each([
    "416-555-1234",
    "(416) 555 1234",
    "+1 416 555 1234",
    "1-416-555-1234",
    "416.555.1234",
    "4165551234",
  ])("normalizes %s to Canadian E.164", (phone) => {
    expect(normalizePhone(phone)).toBe("+14165551234");
  });

  it("rejects invalid numbers", () => {
    expect(() => normalizePhone("123")).toThrow("valid Canadian");
  });

  it("rejects valid non-Canadian numbers", () => {
    expect(() => normalizePhone("+44 20 7946 0958")).toThrow("must be Canadian");
  });
});
