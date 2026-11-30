import { ApiError } from "@/lib/errors";

export type LeadCursor = {
  created_at: string;
  id: string;
};

export type PaginationOptions = {
  limit: number;
  cursor?: LeadCursor;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const timestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export function encodeCursor(cursor: LeadCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeCursor(value: string): LeadCursor {
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(value)) {
      throw new Error("Invalid base64url cursor.");
    }

    const decoded = Buffer.from(value, "base64url").toString("utf8");
    if (Buffer.from(decoded, "utf8").toString("base64url") !== value) {
      throw new Error("Non-canonical cursor.");
    }

    const parsed: unknown = JSON.parse(decoded);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("created_at" in parsed) ||
      !("id" in parsed) ||
      typeof parsed.created_at !== "string" ||
      typeof parsed.id !== "string" ||
      !timestampPattern.test(parsed.created_at) ||
      Number.isNaN(Date.parse(parsed.created_at)) ||
      !uuidPattern.test(parsed.id)
    ) {
      throw new Error("Invalid cursor fields.");
    }

    return { created_at: parsed.created_at, id: parsed.id };
  } catch {
    throw new ApiError(400, "VALIDATION_ERROR", "Cursor is invalid.", [
      { field: "cursor", message: "Provide a valid pagination cursor." },
    ]);
  }
}

export function parsePagination(searchParams: URLSearchParams): PaginationOptions {
  const rawLimit = searchParams.get("limit");
  let limit = 20;

  if (rawLimit !== null) {
    if (!/^\d+$/.test(rawLimit) || Number(rawLimit) < 1) {
      throw new ApiError(400, "VALIDATION_ERROR", "Request validation failed.", [
        { field: "limit", message: "Limit must be a positive integer." },
      ]);
    }
    limit = Math.min(Number(rawLimit), 100);
  }

  const cursorValue = searchParams.get("cursor");
  return {
    limit,
    ...(cursorValue !== null ? { cursor: decodeCursor(cursorValue) } : {}),
  };
}
