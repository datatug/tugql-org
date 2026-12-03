import { highlightTugQL } from './hero.mjs';

// Pipes are a PROPOSED TugQL extension (OpenFlange pipes as the extension
// mechanism). Nothing here is released: every place this section or its docs
// page appears must carry the status label. Code samples stay in English.
export const OPENFLANGE_URL = 'https://openflange.org/';
export const DATATUG_URL = 'https://datatug.app';

export const PIPES_QUERY = `pipes (
  lower = 'openflange/lowercase@^0.1'
  mask  = 'openflange/mask-email@^0.1'
)
with Masked as (
  from Customers as c
  where c.Country = 'IE'
  select c.Email
) | lower | mask
from Masked as m
select m.email`;

// Illustrative rows for the sample above. The last input row is filtered out
// by the query's own where clause, before any pipe runs.
export const PIPES_INPUT_ROWS = [
  { country: 'IE', email: 'Alice@Example.COM', kept: true },
  { country: 'IE', email: 'BRIAN@example.com', kept: true },
  { country: 'US', email: 'carol@example.com', kept: false },
];
export const PIPES_OUTPUT_ROWS = ['a***e@example.com', 'b***n@example.com'];

export function renderPipesSection(lang, t) {
  const p = t.pipes;
  const inputRows = PIPES_INPUT_ROWS.map((r) =>
    `            <tr${r.kept ? '' : ' class="pipes-row-skipped"'}><td>${r.country}</td><td><code>${r.email}</code></td></tr>`).join('\n');
  const outputRows = PIPES_OUTPUT_ROWS.map((email) => `            <tr><td><code>${email}</code></td></tr>`).join('\n');
  const cards = p.cards.map((c) => `      <div class="Box why-card">
        <h3>${c.title}</h3>
        <p>${c.body}</p>
      </div>`).join('\n');
  // The documentation is English only, like the header's Docs link.
  const docsLink = lang.code === 'en' ? '\n      <a class="btn btn-default" href="/docs/pipes/">Read the pipes docs</a>' : '';

  return `<!-- ============================ PIPES (proposed extension) ============================ -->
<section class="section" id="pipes">
  <div class="container">
    <div class="section-head">
      <span class="section-eyebrow">${p.eyebrow}</span>
      <span class="status-pill">${p.status}</span>
      <h2 class="section-title">${p.title}</h2>
      <p class="section-kicker">${p.kicker}</p>
    </div>

    <div class="pipes-demo">
      <div class="pipes-step">
        <div class="tugql-table-wrap Box">
          <table class="tugql-table">
            <caption>${p.inLabel}</caption>
            <thead><tr><th scope="col">Country</th><th scope="col">Email</th></tr></thead>
            <tbody>
${inputRows}
            </tbody>
          </table>
        </div>
      </div>

      <div class="pipes-step">
        <div class="codeblock" role="figure" aria-label="${p.codeSampleAria}">
          <div class="codeblock-head">
            <span class="codeblock-dot" style="background:#ff5f57"></span>
            <span class="codeblock-dot" style="background:#febc2e"></span>
            <span class="codeblock-dot" style="background:#28c840"></span>
            <span class="codeblock-name">masked-emails.tugql</span>
            <span class="codeblock-lang">TugQL</span>
          </div>
<pre><code>${highlightTugQL(PIPES_QUERY)}</code></pre>
        </div>
      </div>

      <div class="pipes-step">
        <div class="tugql-table-wrap Box">
          <table class="tugql-table">
            <caption>${p.outLabel}</caption>
            <thead><tr><th scope="col">email</th></tr></thead>
            <tbody>
${outputRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <p class="pipes-rule">${p.rule}</p>

    <div class="why-grid">
${cards}
    </div>

    <div class="Flash pipes-status" role="note">
      <svg class="octicon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0M9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/></svg>
      <span><strong>${p.noteTitle}</strong> ${p.noteText}</span>
    </div>

    <div class="pipes-cta">
      <a class="btn btn-primary" href="${OPENFLANGE_URL}" rel="noopener">${p.ctaOpenFlange}</a>
      <a class="btn btn-default" href="${DATATUG_URL}" rel="noopener">${p.ctaDataTug}</a>${docsLink}
    </div>
  </div>
</section>`;
}
