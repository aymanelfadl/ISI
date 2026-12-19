// Exercise the deployed Data API, Auth, RPC and private bucket on a disposable local stack.
// Supply LOCAL_SUPABASE_KEY, LOCAL_ADMIN_EMAIL and LOCAL_ADMIN_PASSWORD to the process.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const key = process.env.LOCAL_SUPABASE_KEY;
const email = process.env.LOCAL_ADMIN_EMAIL;
const password = process.env.LOCAL_ADMIN_PASSWORD;
if (!key || !email || !password) throw Error('Missing local test credentials.');
const client = () =>
  createClient('http://127.0.0.1:54321', key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
const visitor = client();
const admin = client();
const cleanup = [];
const run = randomUUID();

async function checked(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.code + ' ' + error.message);
  return data;
}
async function insert(table, row) {
  const saved = await checked(admin.from(table).insert(row).select().single());
  cleanup.push(() => checked(admin.from(table).delete().eq('id', saved.id)));
  return saved.id;
}
const visible = async (table, id) =>
  checked(visitor.from(table).select().eq('id', id).maybeSingle());
const update = (table, id, patch) =>
  checked(admin.from(table).update(patch).eq('id', id).select().single());
const path = 'library/' + run + '.pdf';
const file = Buffer.from('%PDF-1.4\n%local storage test\n%%EOF');
const bucket = admin.storage.from('isi-media');
const sign = () => visitor.storage.from('isi-media').createSignedUrl(path, 60);

try {
  await checked(admin.auth.signInWithPassword({ email, password }));
  assert.equal(await checked(admin.rpc('is_admin')), true);
  const forbidden = await visitor
    .from('admission_faq')
    .update({ question: 'Denied' })
    .eq('id', run);
  assert(forbidden.error, 'Visitors must not have write privileges');
  const faq = await insert('admission_faq', { question: run, answer: 'A' });
  assert.equal(await visible('admission_faq', faq), null);
  await update('admission_faq', faq, { published: true, answer: 'B' });
  assert.equal((await visible('admission_faq', faq)).answer, 'B');
  await update('admission_faq', faq, { published: false });
  assert.equal(await visible('admission_faq', faq), null);
  console.log('PASS session, visitor grants, FAQ publication and withdrawal');

  await checked(bucket.upload(path, file, { contentType: 'application/pdf' }));
  cleanup.push(() => checked(bucket.remove([path])));
  const asset = await insert('assets', { name: run + '.pdf', path, mime_type: 'application/pdf' });
  assert((await sign()).error, 'Unlinked private object could be signed');
  await insert('news_categories', { name: run });
  const story = {
    id: randomUUID(),
    slug: run,
    title: run,
    headline: 'Short',
    author: 'Test',
    category: run,
    body: '<p>Test</p><ul><li data-icon="books">Point</li></ul>',
    state: 'draft',
    lead: false,
    homepage: false,
    display_date: '2025-03-01',
    date_precision: 'month',
    position: 10,
    home_position: 3,
  };
  const save = (patch) =>
    checked(admin.rpc('save_article', { story: { ...story, ...patch }, files: [asset] }));
  await save({});
  cleanup.push(() => checked(admin.from('articles').delete().eq('id', story.id)));
  assert.equal(await visible('articles', story.id), null);
  await save({ state: 'published', publish_at: '2999-01-01T00:00:00Z' });
  assert.equal(await visible('articles', story.id), null);
  assert((await sign()).error);
  for (const homepage of [true, false]) {
    await save({ state: 'published', homepage, slug: 'should-not-change' });
    const row = await visible('articles', story.id);
    assert.equal(row.slug, run);
    assert.equal(row.homepage, homepage);
    assert.equal(row.body_html, story.body);
    assert.equal(row.date_precision, 'month');
    const files = await checked(
      visitor.from('article_attachments').select('asset_id').eq('article_id', story.id),
    );
    assert.deepEqual(files, [{ asset_id: asset }]);
  }
  const signed = await checked(sign());
  const response = await fetch(signed.signedUrl);
  assert.equal(response.status, 200);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), file);
  await save({ state: 'archived' });
  assert.equal(await visible('articles', story.id), null);
  assert.equal(await visible('assets', asset), null);
  assert((await sign()).error, 'Archived article still authorizes new URLs');
  console.log(
    'PASS draft, schedule, save_article, homepage toggle, stable slug, file download and archive',
  );

  const years = await checked(admin.from('promotions').select('start_year'));
  const year = Array.from({ length: 99 }, (_, i) => 2900 + i).find(
    (y) => !years.some((p) => p.start_year === y),
  );
  assert(year);
  const promotion = await insert('promotions', { start_year: year });
  const student = await insert('students', { promotion_id: promotion, name: run, published: true });
  const company = await insert('employers', { name: run, published: true, home_position: 99 });
  const review = await insert('testimonials', {
    student_id: student,
    employer_id: company,
    review: run,
    homepage: true,
    published: true,
  });
  const independent = await insert('testimonials', {
    byline_name: run,
    byline_year: year,
    review: run,
    published: true,
  });
  assert.equal(await visible('students', student), null);
  assert.equal(await visible('testimonials', review), null);
  assert.equal((await visible('testimonials', independent)).student_id, null);
  await update('promotions', promotion, { published: true });
  assert.equal((await visible('testimonials', review)).student_id, student);
  await update('students', student, { published: false });
  assert.equal(await visible('testimonials', review), null);
  await update('employers', company, { home_position: null });
  assert.equal((await visible('employers', company)).home_position, null);
  console.log(
    'PASS private cohort, published cohort, private student, independent byline and partner selection',
  );

  const teacher = await insert('teachers', { name: run, role: 'Test', published: true });
  const course = await insert('modules', {
    teacher_id: teacher,
    name: run,
    semester_id: 1,
    published: true,
    anchor: 'module-' + run,
    legacy_anchors: ['alias-' + run],
  });
  await checked(
    admin.from('module_lessons').insert({
      module_id: course,
      heading: run,
      definition: 'Test',
      diagram_key: 'steps',
      labels: ['A', 'B', 'C'],
      published: true,
    }),
  );
  const lesson = () =>
    checked(visitor.from('module_lessons').select().eq('module_id', course).maybeSingle());
  await update('modules', course, { name: 'Edited ' + run });
  assert.equal((await lesson()).heading, run);
  assert.equal((await visible('modules', course)).anchor, 'module-' + run);
  await update('teachers', teacher, { published: false });
  assert.equal(await lesson(), null);
  console.log('PASS lesson after rename and teacher withdrawal');
} finally {
  const errors = [];
  for (const remove of cleanup.reverse()) {
    try {
      await remove();
    } catch (e) {
      errors.push(e);
    }
  }
  await admin.auth.signOut({ scope: 'local' });
  if (errors.length) throw new AggregateError(errors, 'Failed to remove temporary test records');
}
