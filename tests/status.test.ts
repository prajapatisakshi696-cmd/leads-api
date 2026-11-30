import { describe, expect, it } from "vitest";
import { assertStatusTransition, LEAD_STATUSES, type LeadStatus } from "../src/lib/status";

const validTransitions: Record<LeadStatus, LeadStatus[]> = {
  new: ["contacted", "closed_lost"],
  contacted: ["qualified", "closed_lost"],
  qualified: ["closed_won", "closed_lost"],
  closed_won: [],
  closed_lost: [],
};

describe("lead status transitions", () => {
  it("allows every configured transition", () => {
    for (const [current, nextStatuses] of Object.entries(validTransitions) as [
      LeadStatus,
      LeadStatus[],
    ][]) {
      for (const next of nextStatuses) {
        expect(() => assertStatusTransition(current, next)).not.toThrow();
      }
    }
  });

  it.each([
    ["new", "closed_won"],
    ["contacted", "new"],
    ["closed_won", "closed_won"],
    ["closed_lost", "contacted"],
    ["new", "new"],
  ] as [LeadStatus, LeadStatus][])("rejects %s -> %s with 422", (current, next) => {
    expect(() => assertStatusTransition(current, next)).toThrowError(
      expect.objectContaining({ status: 422, code: "INVALID_STATUS_TRANSITION" }),
    );
    expect(LEAD_STATUSES).toContain(current);
  });
});
