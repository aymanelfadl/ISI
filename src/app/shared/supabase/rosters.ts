import type { SupabaseClient } from '@supabase/supabase-js';
import { signMedia, type Asset } from './media';

interface Roster {
  id: string; start_year: number; end_year: number; volume: string | null; published: boolean;
  students: {
    id: string; name: string; quote: string | null; linkedin_url: string | null; position: number;
    photo_position: string | null; photo: Asset | null; published: boolean
  }[];
}

export async function readRosters(db: SupabaseClient) {
  const { data, error } = await db.from('promotions').select(`
    id,start_year,end_year,volume,published,
    students(id,name,quote,linkedin_url,position,photo_position,photo:assets(id,path,name),published)
  `).order('start_year', { ascending: false }).returns<Roster[]>();
  if (error) throw error;
  const url = await signMedia(db, data.flatMap(g => g.students.map(s => s.photo)));
  return data.map(g => ({
    id: g.id, year: g.start_year + '–' + g.end_year, volume: g.volume, published: g.published,
    students: g.students.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'fr')).map(s => ({
      id: s.id, name: s.name, rosterName: s.name, quote: s.quote ?? '', linkedin: s.linkedin_url ?? undefined,
      published: s.published, photoId: s.photo?.id,
      photo: s.photo && url(s.photo) ? { src: url(s.photo), position: s.photo_position ?? '50% 50%' } : undefined,
    })),
  }));
}
