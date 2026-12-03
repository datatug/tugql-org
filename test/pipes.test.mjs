import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]));
  }
  return typeof value;
}

describe('pipes: a proposed extension, labelled as such everywhere', () => {
  it('keeps every locale structurally complete against English', async () => {
    const { langs } = await import('../tools/languages.mjs');
    const { translations } = await import('../tools/translations.mjs');
    const english = shape(translations.en);
    for (const lang of langs) {
      assert.deepEqual(shape(translations[lang.code]), english, `${lang.code} translation keys differ from en`);
    }
  });

  it('translates the pipes copy instead of reusing the English text', async () => {
    const { langs } = await import('../tools/languages.mjs');
    const { translations } = await import('../tools/translations.mjs');
    const en = translations.en.pipes;
    for (const lang of langs.filter((l) => l.code !== 'en')) {
      const p = translations[lang.code].pipes;
      for (const key of ['status', 'title', 'kicker', 'rule', 'noteTitle', 'noteText', 'ctaOpenFlange', 'ctaDataTug']) {
        assert.notEqual(p[key], en[key], `${lang.code} pipes.${key} is untranslated`);
      }
      p.cards.forEach((card, i) => assert.notEqual(card.body, en.cards[i].body, `${lang.code} pipes card ${i}`));
      assert.match(p.ctaOpenFlange, /OpenFlange/);
      assert.match(p.ctaDataTug, /DataTug/);
    }
  });

  it('ships the section on every localized homepage with its status label', async () => {
    const { langs } = await import('../tools/languages.mjs');
    const { translations } = await import('../tools/translations.mjs');
    const { PIPES_QUERY } = await import('../tools/pipes.mjs');
    const { highlightTugQL } = await import('../tools/hero.mjs');
    for (const lang of langs) {
      const html = read(lang.code === 'en' ? 'public/index.html' : `public/${lang.code}/index.html`);
      const p = translations[lang.code].pipes;
      const section = html.match(/<section class="section" id="pipes">[\s\S]*?<\/section>/)?.[0];
      assert.ok(section, `${lang.code} has no pipes section`);
      assert.ok(html.includes(`<a href="#pipes">${translations[lang.code].nav.pipes}</a>`), `${lang.code} nav link`);

      // Status honesty: the label and the "not released" note are always rendered.
      assert.ok(section.includes(`<span class="status-pill">${p.status}</span>`), `${lang.code} status label`);
      assert.ok(section.includes(`<strong>${p.noteTitle}</strong> ${p.noteText}`), `${lang.code} status note`);

      // The code sample is the same English text in every locale.
      assert.ok(section.includes(highlightTugQL(PIPES_QUERY)), `${lang.code} code sample`);
      assert.ok(section.includes(') | lower | mask'));

      assert.ok(section.includes(`<a class="btn btn-primary" href="https://openflange.org/" rel="noopener">${p.ctaOpenFlange}</a>`));
      assert.ok(section.includes(`href="https://datatug.app" rel="noopener">${p.ctaDataTug}</a>`));
      assert.equal(section.includes('href="/docs/pipes/"'), lang.code === 'en', `${lang.code} docs link`);

      // No new scripts and no new third-party requests come with the section.
      assert.doesNotMatch(section, /<script|<img|<link|<iframe|src=/);

      // Search snippets describe the released language only.
      const head = html.slice(0, html.indexOf('</head>'));
      assert.doesNotMatch(head, /pipe|openflange/i, `${lang.code} head mentions the unreleased extension`);
    }
  });

  it('uses the proposed surface syntax exactly', async () => {
    const { PIPES_QUERY } = await import('../tools/pipes.mjs');
    assert.match(PIPES_QUERY, /^pipes \(\n  lower = 'openflange\/lowercase@\^0\.1'\n/);
    assert.match(PIPES_QUERY, /\n\) \| lower \| mask\n/);
    const docs = read('public/docs/pipes/index.html');
    assert.ok(docs.includes(`pipes (
  lower = 'openflange/lowercase@^0.1'
  stats = 'openflange/r-summary@^0.1'
)
with Stat as (
  from Customers as c
  where c.Country = 'IE'
  select c.Id, c.Total
) | stats
from Stat as s
select s.mean</code>`));
    assert.ok(docs.includes(') | lower | stats(digits = 2)'));
  });

  it('labels the docs page, its meta description and llms.txt as proposed and unreleased', async () => {
    const { docPages } = await import('../tools/docs.mjs');
    const page = docPages.find((candidate) => candidate.slug === 'pipes');
    assert.ok(page, 'docs page missing');
    assert.match(page.title, /proposed/i);
    assert.match(page.description, /^Proposed, in development, not released/);
    assert.ok(page.description.length >= 120 && page.description.length <= 160, `description is ${page.description.length} chars`);

    const docs = read('public/docs/pipes/index.html');
    assert.ok(docs.includes(`<meta name="description" content="${page.description}" />`));
    assert.match(docs, /<strong>Proposed &middot; in development\.<\/strong> Pipes are not released\./);
    assert.match(docs, /syntax may change/);
    assert.match(docs, /href="https:\/\/openflange\.org\/"/);
    // No availability claim for any engine or for OpenVaultDB.
    assert.doesNotMatch(docs, /OpenVaultDB|PostgreSQL|SQLite|Firestore|inGitDB/i);

    assert.ok(read('public/docs/index.html').includes('<a href="/docs/pipes/">Pipes (proposed extension)</a>'));
    assert.ok(read('public/sitemap.xml').includes('<loc>https://tugql.org/docs/pipes/</loc>'));

    const llms = read('public/llms.txt');
    assert.match(llms, /## Proposed extensions \(in development, not released\)\n\n- \[Pipes\]\(https:\/\/tugql\.org\/docs\/pipes\/\)/);
    assert.match(llms, /\[OpenFlange\]\(https:\/\/openflange\.org\/\)/);
  });
});
