import type { PublicContent } from '@shared/supabase/published';
export type Scientist = PublicContent['notebook'][number];
export interface NotebookContent {
  entries: Scientist[];
  name: string;
  title: string;
  subtitle: string;
  faculty: string;
}
