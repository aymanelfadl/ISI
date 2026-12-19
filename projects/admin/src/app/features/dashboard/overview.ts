import type { NewsStore } from '../news/news-store';
export async function readOverview(news: NewsStore) {
  const db = await news.connect();
  async function count(table: string) {
    const result = await db.from(table).select('id', { head: true, count: 'exact' });
    if (result.error || result.count === null) throw result.error ?? new Error(table);
    return result.count;
  }
  const [loaded, modules, teachers, promotions] = await Promise.all([
    news.load(),
    count('modules'),
    count('teachers'),
    count('promotions'),
  ]);
  if (!loaded) throw Error(news.warning());
  return { modules, teachers, promotions };
}
