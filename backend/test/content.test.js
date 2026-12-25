const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const { start, PNG, PDF, MP4 } = require('./helpers');

let api;
let token;
before(async () => {
  api = await start();
  token = (await api.login()).accessToken;
});
after(() => api.stop());

const admin = (method, url, body) => api.call(method, `/admin${url}`, body, token);
const site = (url) => api.call('GET', `/public${url}`);
const png = async (module, count = 1) =>
  (await api.upload(module, token, ...Array.from({ length: count }, (_, i) => [PNG, `${i}.png`]))).data;

const base = { title: 'Test record', year: 2027, eventDate: '2027-02-05' };

// One valid record per module, using a file uploaded to that module
const MODULES = {
  activities: { slug: '2027_test_record', build: (f) => ({ ...base, gallery: [f] }) },
  camps: { slug: '2027_test_record', build: (f) => ({ ...base, endDate: '2027-02-11', gallery: [f] }) },
  'school-teaching': { slug: '2027_week_1', build: (f) => ({ ...base, weekLabel: 'Week 1', gallery: [f] }) },
  gallery: { build: (f) => ({ ...base, category: 'General', image: f }) },
  magazines: { slug: 'mag-2027', build: (f) => ({ ...base, pages: [{ type: 'title', title: 'Cover', image: f }] }) },
  blogs: { slug: '2027_test_record', build: (f) => ({ ...base, author: 'A Student', description: 'Text', gallery: [f] }) },
  team: {
    slug: '2027_test_record',
    date: '2027-28',
    build: (f) => ({ title: base.title, year: 2027, role: 'Head', group: 'Core Team', photo: f })
  }
};

for (const [name, { slug, build, date }] of Object.entries(MODULES)) {
  describe(name, () => {
    test('needs a signed-in admin', async () => {
      assert.equal((await api.call('GET', `/admin/${name}`)).status, 401);
      assert.equal((await api.call('POST', `/admin/${name}`, base)).status, 401);
      assert.equal((await api.upload(name, null, [PNG, 'a.png'])).status, 401);
    });

    test('create, show, update and delete', async () => {
      const filesBefore = api.storedFiles();
      const [file] = await png(name);
      const created = await admin('POST', `/${name}`, { ...build(file), notAField: 1 });
      assert.equal(created.status, 201, created.message);
      const { id, form } = created.data;
      if (slug) assert.equal(id, slug);
      assert.equal(form.notAField, undefined);
      assert.equal(form.eventDate, date ? '2027-07-01' : '2027-02-05');

      // The new year shows up by itself, and storage details stay private
      assert.ok((await site(`/${name}/years`)).data.includes(2027));
      const shown = await site(`/${name}?year=2027`);
      assert.equal(shown.data.total, 1);
      assert.ok(!JSON.stringify(shown.data).includes('publicId'));

      // What the admin form loads can be sent straight back
      const saved = await admin('PATCH', `/${name}/${id}`, { ...form, title: 'Renamed' });
      assert.equal(saved.status, 200, saved.message);
      assert.deepEqual({ ...saved.data.form, title: form.title }, form);
      assert.equal(saved.data.id, id);

      if (name !== 'gallery') {
        const again = await admin('POST', `/${name}`, build(file));
        assert.equal(again.data.id, `${slug}_2`);
        await admin('DELETE', `/${name}/${again.data.id}`);
        assert.equal(api.storedFiles(), filesBefore + 1, 'a file still in use must be kept');
      }

      await admin('PATCH', `/${name}/${id}`, { isPublished: false });
      assert.equal((await site(`/${name}/${id}`)).status, 404);
      assert.equal((await site(`/${name}?year=2027`)).data.total, 0);

      assert.equal((await admin('DELETE', `/${name}/${id}`)).status, 200);
      assert.equal((await admin('GET', `/${name}/${id}`)).status, 404);
      assert.equal(api.storedFiles(), filesBefore, 'unused files must be removed');
    });

    test('delete by title and date', async () => {
      const [file] = await png(name);
      const first = await admin('POST', `/${name}`, build(file));
      const second = await admin('POST', `/${name}`, build(file));
      const target = { title: 'test RECORD', date: date || '2027-02-05' };

      assert.equal((await admin('DELETE', `/${name}/by-title-date`, { ...target, title: 'Nope' })).status, 404);
      const conflict = await admin('DELETE', `/${name}/by-title-date`, target);
      assert.equal(conflict.status, 409);
      assert.deepEqual(conflict.errors.sort(), [first.data.id, second.data.id].sort());

      await admin('DELETE', `/${name}/${second.data.id}`);
      // The date as shown on the site works too
      const byShownDate = { title: 'Test record', date: first.data.date };
      assert.equal((await admin('DELETE', `/${name}/by-title-date`, byShownDate)).status, 200);
    });

    test('rejects bad input', async () => {
      const [file] = await png(name);
      const send = (changes) => admin('POST', `/${name}`, { ...build(file), ...changes });
      assert.equal((await send({ title: 'x' })).status, 400);
      if (!date) assert.equal((await send({ eventDate: '2027-02-31' })).status, 400);
      if (name !== 'blogs') assert.equal((await send({ year: 'abc' })).status, 400);
      assert.equal((await admin('POST', `/${name}`, build({ url: 'https://a.test/b.png', publicId: 'other/x' }))).status, 400);
      assert.equal((await admin('POST', `/${name}`, build({ url: 'javascript:alert(1)' }))).status, 400);
      assert.equal((await admin('POST', `/${name}`, build({ url: '//evil.test/a.png' }))).status, 400);
    });
  });
}

test('uploads are checked by content, not by name', async () => {
  const bad = await api.upload('activities', token, [Buffer.from('<svg onload=alert(1)>'), 'photo.png']);
  assert.equal(bad.status, 400);
  assert.equal((await api.upload('activities', token, [MP4, 'a.mp4'])).status, 400);
  assert.equal((await api.upload('activities', token, [PDF, 'a.pdf'])).status, 400);
  assert.equal((await api.upload('school-teaching', token, [MP4, 'a.mp4'])).data[0].resourceType, 'video');
  assert.match((await api.upload('magazines', token, [PDF, 'a.pdf'])).data[0].url, /\.pdf$/);
  const big = Buffer.concat([PNG, Buffer.alloc(10 * 1024 * 1024)]);
  assert.match((await api.upload('school-teaching', token, [big, 'a.png'])).message, /10 MB/);
});

test('camps show a readable date range and check it', async () => {
  const camp = await admin('POST', '/camps', { ...base, title: 'Range camp', eventDate: '2028-01-30', endDate: '2028-02-05', year: 2028 });
  assert.equal(camp.data.dates, '30 January – 5 February 2028');
  assert.equal((await admin('PATCH', `/camps/${camp.data.id}`, { endDate: '2028-01-01' })).status, 400);
});

test('several photos can be added at once', async () => {
  const images = await png('gallery', 3);
  const added = await admin('POST', '/gallery/bulk', { ...base, title: 'Batch', category: 'Activities', images });
  assert.equal(added.data.length, 3);
  assert.equal((await site('/gallery?category=Activities&year=2027')).data.total, 3);
  assert.equal((await admin('POST', '/gallery/bulk', { ...base, category: 'Activities', images: [] })).status, 400);

  // Pages do not overlap, and only what is on the website can be chosen as a filter
  const pages = await Promise.all([1, 2].map((page) => site(`/gallery?category=Activities&year=2027&limit=2&page=${page}`)));
  assert.deepEqual(pages.map(({ data }) => data.items.length), [2, 1]);
  assert.equal(new Set(pages.flatMap(({ data }) => data.items.map(({ id }) => id))).size, 3);
  await admin('POST', '/gallery', { ...base, year: 2031, category: 'NSS Camp', image: images[0], isPublished: false });
  const { data: choices } = await site('/gallery/filters');
  assert.ok(choices.year.includes(2027) && !choices.year.includes(2031));
  assert.ok(choices.category.includes('Activities') && !choices.category.includes('NSS Camp'));
  assert.equal(choices.total, (await site('/gallery')).data.total);
  assert.equal(choices.counts.category.Activities, (await site('/gallery?category=Activities')).data.total);
});

test('a blog takes its year from its date', async () => {
  const blog = { ...base, title: 'Dated', author: 'A', description: 'Text' };
  const { data } = await admin('POST', '/blogs', blog);
  const moved = await admin('PATCH', `/blogs/${data.id}`, { eventDate: '2029-01-01' });
  assert.equal(moved.data.year, 2029);
  assert.equal((await admin('POST', '/blogs', { ...blog, author: '' })).status, 400);
});

test('team members are ordered, and links are checked', async () => {
  const member = { year: 2030, role: 'Head', group: 'Core Team' };
  await admin('POST', '/team', { ...member, title: 'Second', order: 2 });
  await admin('POST', '/team', { ...member, title: 'First', order: 1 });
  const { items } = (await site('/team?year=2030')).data;
  assert.deepEqual(items.map((item) => item.title), ['First', 'Second']);
  assert.equal(items[0].date, '2030–31');
  assert.equal((await admin('POST', '/team', { ...member, title: 'Bad', linkedin: 'javascript:alert(1)' })).status, 400);
  assert.equal((await admin('POST', '/team', { ...member, title: 'Bad', group: 'Nobody' })).status, 400);
});

test('magazines need a PDF or pages before they are shown', async () => {
  assert.equal((await admin('POST', '/magazines', { ...base, year: 2028 })).status, 400);
  assert.equal((await admin('POST', '/magazines', { ...base, year: 2028, isPublished: false })).status, 201);
  assert.equal((await admin('POST', '/magazines', { ...base, pages: [{ type: 'unknown', title: 'x' }] })).status, 400);
});

test('every change is recorded for the super admin', async () => {
  const { data } = await admin('GET', '/audit-logs');
  const batch = data.items.filter((item) => item.recordTitle === 'Batch');
  assert.equal(batch.length, 3);
  assert.deepEqual([batch[0].action, batch[0].module, batch[0].adminEmail], ['create', 'gallery', 'admin@example.test']);
});

test('importing the bundled content keeps ids and never runs twice', async () => {
  const modules = require('../src/modules');
  await Promise.all(modules.map(({ Model }) => Model.deleteMany({})));
  const seedAll = require('../src/seeds/seed.all');
  await seedAll();
  await seedAll();

  const total = async (name) => (await site(`/${name}`)).data.total;
  assert.deepEqual(
    [await total('activities'), await total('camps'), await total('school-teaching'), await total('gallery')],
    [16, 1, 26, 248]
  );
  assert.deepEqual([await total('blogs'), await total('team')], [1, 20]
  );
  assert.equal((await site('/activities/2025_rakhi_making_rakshabandhan')).data.date, 'July 26 & August 09 2025');
  assert.equal((await site('/camps/2026')).data.dates, '23 January – 29 January 2026');
  assert.equal((await site('/school-teaching/2026_week_26')).data.date, 'April 04, 2026');

  // Every imported record can be opened and saved in the admin form
  for (const { name } of modules) {
    for (const { id, form } of (await admin('GET', `/${name}`)).data.slice(0, 30)) {
      const saved = await admin('PATCH', `/${name}/${id}`, form);
      assert.equal(saved.status, 200, `${name}/${id}: ${saved.message}`);
    }
  }
});
