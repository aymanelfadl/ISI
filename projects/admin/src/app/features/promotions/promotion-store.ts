import { RemoteStore } from '../../data/remote';
import type { SupabaseClient } from '@supabase/supabase-js';
import { readRosters } from '@shared/supabase/rosters';
import { uploadMedia } from '@shared/supabase/media';
import { Injectable, signal } from '@angular/core';
export interface Person {
  id: string;
  name: string;
  quote: string;
  linkedin?: string;
  published?: boolean;
  photoId?: string;
  rosterName?: string;
  photo?: { src: string; position?: string } | null;
}
export interface Promotion {
  year: string;
  id?: string;
  volume?: string | null;
  published?: boolean;
  students: Person[];
}

@Injectable({ providedIn: 'root' })
export class PromotionStore extends RemoteStore {
  readonly groups = signal<Promotion[]>([]);
  constructor() {
    super();
    void this.load();
  }
  async read(db: SupabaseClient) {
    this.groups.set(await readRosters(db));
  }
  toggle(group: Promotion) {
    return this.write(async (db) => {
      const { error } = await db
        .from('promotions')
        .update({ published: !group.published })
        .eq('id', group.id)
        .select('id')
        .single();
      if (error) throw error;
    });
  }
  save(group: Promotion, person?: Person) {
    return this.write(async (db) => {
      if (!person) {
        const table = db.from('promotions');
        const values = {
          start_year: Number(group.year.slice(0, 4)),
          published: !!group.published,
          volume: group.volume || null,
        };
        const { error } = await (
          group.id ? table.update(values).eq('id', group.id) : table.insert(values)
        )
          .select('id')
          .single();
        if (error) throw error;
        return;
      }
      const photo_id =
        person.photo === null
          ? null
          : person.photo?.src.startsWith('data:')
            ? await uploadMedia('students', person.photo.src)
            : (person.photoId ?? null);
      const values = {
        name: person.name,
        quote: person.quote,
        linkedin_url: person.linkedin || null,
        published: !!person.published,
        photo_id,
        photo_position: person.photo?.position ?? '50% 50%',
        promotion_id: group.id,
      };
      const table = db.from('students');
      const { error } = await (
        person.id
          ? table.update(values).eq('id', person.id)
          : table.insert({ ...values, position: group.students.length })
      )
        .select('id')
        .single();
      if (error) throw error;
    });
  }
}
