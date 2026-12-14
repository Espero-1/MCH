import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export interface BuildsRow {
  id: string;
  name: string;
  blocks: Record<string, string>;
  created_at: string;
  updated_at: string;
}

type MchDatabase = {
  public: {
    Tables: {
      builds: {
        Row: BuildsRow;
        Insert: { id?: string; name: string; blocks?: Record<string, string>; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; blocks?: Record<string, string>; created_at?: string; updated_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let client: ReturnType<typeof createClient<MchDatabase>> | null = null;

/** Browser singleton for Build Studio persistence. Empty string URL → not configured. */
export function getSupabaseBrowserClient() {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!client) {
    client = createClient<MchDatabase>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });
  }
  return client;
}
