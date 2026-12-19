import type { SupabaseClient } from '@supabase/supabase-js';
import type { Row } from './fields';

export function homeSelection(articles: Row[], reviews: Row[], partners: Row[], now = Date.now()) {
  const order = (a: Row, b: Row) =>
    (a['home_position'] ?? Infinity) - (b['home_position'] ?? Infinity);
  return {
    'home.news': articles
      .filter(
        (a) =>
          a['homepage'] &&
          a['state'] === 'published' &&
          Date.parse(a['publish_at']) <= now &&
          (!a['archive_at'] || Date.parse(a['archive_at']) > now),
      )
      .sort(order)
      .map((a) => a['headline'] || a['title']),
    'home.reviews': reviews
      .filter(
        (r) =>
          r['homepage'] &&
          r['published'] &&
          (!r['student_id'] || (r['student']?.published && r['student']?.promotion?.published)),
      )
      .sort(order)
      .map((r) => r['byline_name'] || r['student']?.name),
    'home.partners': partners
      .filter((p) => p['published'] && p['home_position'] != null)
      .sort(order)
      .map((p) => p['name']),
  };
}

export async function readHomeSelection(db: SupabaseClient) {
  const [articles, reviews, partners] = await Promise.all([
    db.from('articles').select('title,headline,homepage,state,publish_at,archive_at,home_position'),
    db
      .from('testimonials')
      .select(
        'student_id,byline_name,homepage,published,home_position,student:students(name,published,promotion:promotions(published))',
      ),
    db.from('employers').select('name,published,home_position'),
  ]);
  if (articles.error || reviews.error || partners.error) return null;
  return homeSelection(articles.data, reviews.data, partners.data);
}
