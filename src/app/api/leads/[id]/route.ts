import { withApiKey } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { getLead, updateLead } from "@/lib/leads-service";
import { patchLeadSchema, readJson, validate } from "@/lib/validation";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ensureValidId(id: string): void {
  if (!uuidPattern.test(id)) {
    throw new ApiError(404, "NOT_FOUND", "Lead not found.");
  }
}

type RouteContext = { params: Promise<{ id: string }> };

export function GET(request: Request, context: RouteContext): Promise<Response> {
  return withApiKey(request, async () => {
    const { id } = await context.params;
    ensureValidId(id);
    const lead = await getLead(id);
    if (!lead) {
      throw new ApiError(404, "NOT_FOUND", "Lead not found.");
    }
    return Response.json({ data: lead });
  });
}

export function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return withApiKey(request, async () => {
    const { id } = await context.params;
    ensureValidId(id);
    const input = validate(patchLeadSchema, await readJson(request));
    const lead = await updateLead(id, input);
    if (!lead) {
      throw new ApiError(404, "NOT_FOUND", "Lead not found.");
    }
    return Response.json({ data: lead });
  });
}
