import type { SupabaseClient } from '@supabase/supabase-js';

export interface Semester {
  id: number;
  subtitle?: string | null;
  description?: string | null;
  name: string;
}
export interface Track {
  code: string;
  name: string;
  icon: string;
}

export async function readSemesters(db: SupabaseClient) {
  const { data, error } = await db.from('semesters').select('*').order('id').returns<Semester[]>();
  if (error) throw error;
  return data;
}

export async function readTracks(db: SupabaseClient) {
  const { data, error } = await db
    .from('tracks')
    .select('code,name,icon')
    .order('code')
    .returns<Track[]>();
  if (error) throw error;
  return data;
}

export const admissionKeys = ['eligibility', 'documents', 'selection'] as const;
