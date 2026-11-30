import { ApiError } from "@/lib/errors";
import { encodeCursor, type LeadCursor } from "@/lib/pagination";
import { assertStatusTransition, type LeadStatus } from "@/lib/status";
import type { CreateLeadInput, LeadSource, PatchLeadInput } from "@/lib/validation";
import { getSupabaseClient } from "@/lib/supabase";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  budget: number | null;
  looking_for: string | null;
  status: LeadStatus;
  created_at: string;
  updated_at: string;
};

type LeadNote = {
  id: string;
  lead_id: string;
  note: string;
  created_at: string;
};

export type LeadWithNotes = Lead & { notes: LeadNote[] };

export type ListLeadFilters = {
  status?: LeadStatus;
  source?: LeadSource;
};

export type LeadListResult = {
  data: Lead[];
  next_cursor: string | null;
};

function throwDatabaseError(error: { message: string; code?: string }): never {
  throw new Error(`Supabase request failed (${error.code ?? "unknown"}): ${error.message}`);
}

async function findExistingLeadId(phone: string): Promise<string | null> {
  const { data, error } = await getSupabaseClient()
    .from("leads")
    .select("id")
    .eq("phone", phone)
    .maybeSingle();

  if (error) {
    throwDatabaseError(error);
  }

  return data?.id ?? null;
}

function duplicateLead(id: string): ApiError {
  return new ApiError(409, "DUPLICATE_LEAD", "A lead with this phone number already exists.", [
    { field: "phone", message: "A lead with this phone number already exists." },
  ], id);
}

export async function createLead(input: CreateLeadInput): Promise<LeadWithNotes> {
  const client = getSupabaseClient();
  const existingId = await findExistingLeadId(input.phone);
  if (existingId) {
    throw duplicateLead(existingId);
  }

  const { notes, ...fields } = input;
  const { data: lead, error } = await client
    .from("leads")
    .insert({
      name: fields.name,
      phone: fields.phone,
      email: fields.email ?? null,
      source: fields.source,
      budget: fields.budget ?? null,
      looking_for: fields.looking_for ?? null,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      const racedId = await findExistingLeadId(input.phone);
      if (racedId) {
        throw duplicateLead(racedId);
      }
    }
    throwDatabaseError(error);
  }

  let createdNotes: LeadNote[] = [];
  if (notes) {
    const { data, error: noteError } = await client
      .from("lead_notes")
      .insert({ lead_id: lead.id, note: notes })
      .select("*")
      .single();
    if (noteError) {
      throwDatabaseError(noteError);
    }
    createdNotes = [data];
  }

  return { ...lead, notes: createdNotes };
}

export async function listLeads(
  filters: ListLeadFilters,
  limit: number,
  cursor?: LeadCursor,
): Promise<LeadListResult> {
  const client = getSupabaseClient();
  let query = client.from("leads").select("*");

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.source) {
    query = query.eq("source", filters.source);
  }
  if (cursor) {
    query = query.or(
      `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`,
    );
  }

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit + 1);

  if (error) {
    throwDatabaseError(error);
  }

  const page = data.slice(0, limit);
  const hasMore = data.length > limit;
  const last = page.at(-1);
  return {
    data: page,
    next_cursor: hasMore && last ? encodeCursor({ created_at: last.created_at, id: last.id }) : null,
  };
}

export async function getLead(id: string): Promise<LeadWithNotes | null> {
  const client = getSupabaseClient();
  const { data: lead, error } = await client.from("leads").select("*").eq("id", id).maybeSingle();

  if (error) {
    throwDatabaseError(error);
  }
  if (!lead) {
    return null;
  }

  const { data: notes, error: notesError } = await client
    .from("lead_notes")
    .select("*")
    .eq("lead_id", id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (notesError) {
    throwDatabaseError(notesError);
  }

  return { ...lead, notes };
}

export async function updateLead(
  id: string,
  input: PatchLeadInput,
): Promise<LeadWithNotes | null> {
  const client = getSupabaseClient();
  const { data: current, error: currentError } = await client
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (currentError) {
    throwDatabaseError(currentError);
  }
  if (!current) {
    return null;
  }

  if (input.status) {
    assertStatusTransition(current.status, input.status);
    const { error } = await client
      .from("leads")
      .update({ status: input.status })
      .eq("id", id);
    if (error) {
      throwDatabaseError(error);
    }
  }

  if (input.note) {
    const { error } = await client.from("lead_notes").insert({ lead_id: id, note: input.note });
    if (error) {
      throwDatabaseError(error);
    }
  }

  return getLead(id);
}
