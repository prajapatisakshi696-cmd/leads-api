import { z } from "zod";
import { ApiError, type ErrorDetail } from "@/lib/errors";
import { normalizePhone } from "@/lib/phone";
import { LEAD_STATUSES } from "@/lib/status";

export const LEAD_SOURCES = [
  "website",
  "instagram",
  "facebook",
  "phone",
  "referral",
] as const;

export const createLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(200, "Name must be at most 200 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required.")
    .transform((value, context) => {
      try {
        return normalizePhone(value);
      } catch (error) {
        context.addIssue({
          code: "custom",
          message: error instanceof Error ? error.message : "Enter a valid Canadian phone number.",
        });
        return z.NEVER;
      }
    }),
  email: z.preprocess(
    (value) =>
      value === null
        ? undefined
        : typeof value === "string"
          ? value.trim().toLowerCase() || undefined
          : value,
    z.email("Enter a valid email address.").optional(),
  ),
  source: z.enum(LEAD_SOURCES, "Choose a valid lead source."),
  budget: z
    .number()
    .min(0, "Budget cannot be negative.")
    .max(100_000_000, "Budget exceeds the supported maximum of 100,000,000 CAD.")
    .nullable()
    .optional(),
  looking_for: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().max(1000, "Looking for must be at most 1000 characters.").nullable().optional(),
  ),
  notes: z.string().trim().min(1, "Note cannot be empty.").optional(),
});

export const patchLeadSchema = z
  .object({
    status: z.enum(LEAD_STATUSES, "Choose a valid lead status.").optional(),
    note: z.string().trim().min(1, "Note cannot be empty.").optional(),
  })
  .refine((value) => value.status !== undefined || value.note !== undefined, {
    message: "Provide a status change, a note, or both.",
    path: ["status"],
  });

export const sourceSchema = z.enum(LEAD_SOURCES);
export const statusSchema = z.enum(LEAD_STATUSES);
export const leadFiltersSchema = z.object({
  status: statusSchema.optional(),
  source: sourceSchema.optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type PatchLeadInput = z.infer<typeof patchLeadSchema>;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must contain valid JSON.");
  }
}

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const details: ErrorDetail[] = result.error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));
  throw new ApiError(400, "VALIDATION_ERROR", "Request validation failed.", details);
}
