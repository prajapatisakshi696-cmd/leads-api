import { describe, expect, it } from "vitest";
import { ApiError } from "../src/lib/errors";
import { createLeadSchema, validate } from "../src/lib/validation";

const validLead = {
  name: "Alex Smith",
  phone: "416-555-1234",
  source: "website",
};

function expectFieldError(input: unknown, field: string): void {
  try {
    validate(createLeadSchema, input);
    throw new Error("Expected validation to fail.");
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
      details: expect.arrayContaining([expect.objectContaining({ field })]),
    });
  }
}

describe("create lead validation", () => {
  it("rejects missing name and phone", () => {
    expectFieldError({ phone: validLead.phone, source: validLead.source }, "name");
    expectFieldError({ name: validLead.name, source: validLead.source }, "phone");
  });

  it("rejects invalid email and source", () => {
    expectFieldError({ ...validLead, email: "not-an-email" }, "email");
    expectFieldError({ ...validLead, source: "tiktok" }, "source");
  });

  it("rejects negative and non-numeric budgets", () => {
    expectFieldError({ ...validLead, budget: -1 }, "budget");
    expectFieldError({ ...validLead, budget: "abc" }, "budget");
    expectFieldError({ ...validLead, budget: 100_000_001 }, "budget");
  });

  it("normalizes optional email and ignores API-controlled creation fields", () => {
    const result = validate(createLeadSchema, {
      ...validLead,
      name: "  Alex Smith  ",
      email: "  ALEX@EXAMPLE.COM ",
      status: "closed_won",
      created_at: "2000-01-01",
    });

    expect(result).toMatchObject({
      name: "Alex Smith",
      email: "alex@example.com",
      phone: "+14165551234",
    });
    expect(result).not.toHaveProperty("status");
    expect(result).not.toHaveProperty("created_at");
  });

  it("treats a null or blank email as not provided", () => {
    expect(validate(createLeadSchema, { ...validLead, email: null }).email).toBeUndefined();
    expect(validate(createLeadSchema, { ...validLead, email: "  " }).email).toBeUndefined();
  });
});
