import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

let client: ReturnType<typeof createClient<MchDatabase>> | null = null;

function getClient() {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!client) {
    client = createClient<MchDatabase>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });
  }
  return client;
}

export interface SavedBuild {
  id: string;
  name: string;
  blocks: Record<string, string>;
  updated_at: string;
}

export interface BuildListResult {
  builds: SavedBuild[];
  error: string | null;
}

export async function listBuilds(): Promise<BuildListResult> {
  const supabase = getClient();
  if (!supabase) return { builds: [], error: 'Database is not configured in this environment.' };
  const { data, error } = await supabase
    .from('builds')
    .select('id, name, blocks, updated_at')
    .order('updated_at', { ascending: false })
    .limit(50);
  if (error) return { builds: [], error: error.message };
  return { builds: (data ?? []).map((r) => ({ id: r.id, name: r.name, blocks: r.blocks, updated_at: r.updated_at })), error: null };
}

export async function createBuild(
  name: string,
  blocks: Record<string, string>
): Promise<{ id: string | null; error: string | null }> {
  const supabase = getClient();
  if (!supabase) return { id: null, error: 'Database is not configured in this environment.' };
  const { data, error } = await supabase
    .from('builds')
    .insert({ name, blocks })
    .select('id')
    .single();
  if (error) return { id: null, error: error.message };
  return { id: data.id, error: null };
}

export async function updateBuild(
  id: string,
  name: string,
  blocks: Record<string, string>
): Promise<{ error: string | null }> {
  const supabase = getClient();
  if (!supabase) return { error: 'Database is not configured in this environment.' };
  const { error } = await supabase
    .from('builds')
    .update({ name, blocks, updated_at: new Date().toISOString() })
    .eq('id', id);
  return { error: error ? error.message : null };
}

export async function deleteBuildById(id: string): Promise<{ error: string | null }> {
  const supabase = getClient();
  if (!supabase) return { error: 'Database is not configured in this environment.' };
  const { error } = await supabase.from('builds').delete().eq('id', id);
  return { error: error ? error.message : null };
}

type MchDatabase = {
  public: {
    Tables: {
      builds: {
        Row: {
          id: string;
          name: string;
          blocks: Record<string, string>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          blocks?: Record<string, string>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          blocks?: Record<string, string>;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
