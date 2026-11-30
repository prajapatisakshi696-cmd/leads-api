import { withApiKey } from "@/lib/auth";
import { createLead, listLeads } from "@/lib/leads-service";
import { parsePagination } from "@/lib/pagination";
import { createLeadSchema, leadFiltersSchema, readJson, validate } from "@/lib/validation";

export function POST(request: Request): Promise<Response> {
  return withApiKey(request, async () => {
    const input = validate(createLeadSchema, await readJson(request));
    const lead = await createLead(input);
    return Response.json({ data: lead }, { status: 201 });
  });
}

export function GET(request: Request): Promise<Response> {
  return withApiKey(request, async () => {
    const { searchParams } = new URL(request.url);
    const pagination = parsePagination(searchParams);
    const filters = validate(leadFiltersSchema, {
      status: searchParams.get("status") ?? undefined,
      source: searchParams.get("source") ?? undefined,
    });
    const result = await listLeads(filters, pagination.limit, pagination.cursor);
    return Response.json({
      data: result.data,
      pagination: { limit: pagination.limit, next_cursor: result.next_cursor },
    });
  });
}
