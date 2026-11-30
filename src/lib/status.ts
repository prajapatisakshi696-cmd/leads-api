import { ApiError } from "@/lib/errors";

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "closed_won",
  "closed_lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

const transitions: Record<LeadStatus, readonly LeadStatus[]> = {
  new: ["contacted", "closed_lost"],
  contacted: ["qualified", "closed_lost"],
  qualified: ["closed_won", "closed_lost"],
  closed_won: [],
  closed_lost: [],
};

export function getAllowedNextStatuses(status: LeadStatus): readonly LeadStatus[] {
  return transitions[status];
}

export function assertStatusTransition(current: LeadStatus, next: LeadStatus): void {
  const allowed = getAllowedNextStatuses(current);

  if (!allowed.includes(next)) {
    const choices = allowed.length > 0 ? allowed.join(", ") : "none";
    throw new ApiError(
      422,
      "INVALID_STATUS_TRANSITION",
      `Cannot change status from "${current}" to "${next}". Allowed next statuses: ${choices}.`,
    );
  }
}
