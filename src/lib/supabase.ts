import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { LeadStatus } from "@/lib/status";

type LeadRow = {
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

type LeadNoteRow = {
  id: string;
  lead_id: string;
  note: string;
  created_at: string;
};

type Database = {
  public: {
    Tables: {
      leads: {
        Row: LeadRow;
        Insert: Omit<LeadRow, "id" | "created_at" | "updated_at" | "status"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          status?: string;
        };
        Update: Partial<LeadRow>;
        Relationships: [];
      };
      lead_notes: {
        Row: LeadNoteRow;
        Insert: Omit<LeadNoteRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<LeadNoteRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let client: ReturnType<typeof createClient<Database>> | undefined;

export function getSupabaseClient(): ReturnType<typeof createClient<Database>> {
  if (client) {
    return client;
  }

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server configuration is missing.");
  }

  client = createClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return client;
}
