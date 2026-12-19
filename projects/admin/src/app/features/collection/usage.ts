import type { SupabaseClient } from '@supabase/supabase-js';
import { publicClient } from '@shared/supabase/client';
import { sections } from '../editorial/fields';

// Keep visitor checks independent of the signed-in administrator's RLS privileges.
export async function mediaUsage(db: SupabaseClient) {
  const references = new Map<string, Set<string>>();
  async function read(table: string, column: string, label: string, optional = false) {
    const { data, error } = await db
      .from(table)
      .select(table === 'site_sections' ? 'image_id,key' : column);
    if (error) {
      if (optional && ['PGRST205', '42P01'].includes(error.code)) return;
      throw error;
    }
    for (const row of data as unknown as Record<string, string>[]) {
      const id = row[column];
      if (!id) continue;
      const uses = references.get(id) ?? new Set<string>();
      uses.add(table === 'site_sections' ? (sections[row['key']] ?? label) : label);
      references.set(id, uses);
    }
  }
  const [visible] = await Promise.all([
    publicClient().then((client) => client.from('assets').select('id')),
    read('students', 'photo_id', 'Portrait étudiant'),
    read('employers', 'logo_id', 'Partenaire'),
    read('articles', 'cover_id', 'Actualité'),
    read('article_attachments', 'asset_id', 'Pièce jointe'),
    read('site_sections', 'image_id', 'Rubrique', true),
    read('notebook_entries', 'portrait_id', 'Carnet', true),
  ]);
  const ids = new Set(visible.data?.map((r) => r.id));
  return (id: string) => ({
    visibility: visible.error ? 'Visibilité inconnue' : ids.has(id) ? 'Public' : 'Privé',
    usage: [...(references.get(id) ?? [])].join(' · ') || 'Aucun usage détecté',
  });
}
