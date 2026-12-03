// Pipes are a PROPOSED extension. Keep the status wording in the title, the
// description (it is the meta description) and the first section.
export const pipes = {
  slug: 'pipes',
  title: 'Pipes (proposed extension)',
  description: 'Proposed, in development, not released: OpenFlange pipes as the TugQL extension mechanism. Draft syntax, the closed-query rule, pushdown and limits.',
  sections: [
    {
      heading: 'Status: proposed, in development',
      html: `<p class="docs-status"><strong>Proposed &middot; in development.</strong> Pipes are not released. Nothing on this page is part of the published TugQL specification, and the syntax may change before it is. A query that uses pipes runs only where a host supplies a pipe runner; everywhere else it is refused. <a href="https://datatug.app">DataTug</a> is the first host, and that work is in development too.</p>`,
    },
    {
      heading: 'Why pipes',
      html: `<p>A query language can't do everything, and shouldn't. Statistics in R, masking an email, calling a model: until now that meant exporting rows and writing glue code around the query.</p>
<p>TugQL does not grow a built-in function library to cover those cases. It hands the rows to a <strong>pipe</strong>: a named, versioned unit of work with a declared contract for its inputs, outputs and parameters. Pipes are defined by <a href="https://openflange.org/">OpenFlange</a>, an open standard, so the same pipe runs from a query, the command line, HTTP or a visual pipeline.</p>`,
    },
    {
      heading: 'Declare pipes, then use them after a bar',
      html: `<pre><code>pipes (
  lower = 'openflange/lowercase@^0.1'
  stats = 'openflange/r-summary@^0.1'
)
with Stat as (
  from Customers as c
  where c.Country = 'IE'
  select c.Id, c.Total
) | stats
from Stat as s
select s.mean</code></pre>
<p>The <code>pipes (</code> block sits in the query header, like <code>databases (</code>. Each line binds an alias to a pipe reference with a version range. The rest of the query uses the alias only. The host pins every pipe it resolves by version and integrity, so a saved query keeps running the same pipe.</p>
<p>A bar, <code>|</code>, sends the rows of the query before it into the pipe named after it. Here the name <code>Stat</code> binds to the output of <code>stats</code>, not to the rows of the query in the parentheses.</p>`,
    },
    {
      heading: 'The closed-query rule',
      html: `<p>A bar chain follows a complete, closed query. It never appears between the clauses of an open query. There are two places for it:</p>
<ul>
<li>after the closing parenthesis of a common table expression body, as above;</li>
<li>after the last clause of the top-level query.</li>
</ul>
<p>The rule answers the question of what runs before the pipe and what runs after it. Everything inside the parentheses runs first. Everything outside sees the pipe's output.</p>`,
    },
    {
      heading: 'Chains, arguments and output ports',
      html: `<pre><code>) | lower | stats(digits = 2)</code></pre>
<p>Stages chain left to right: the output of one stage is the input of the next. A stage takes named scalar arguments in parentheses. A pipe with more than one output has a default; <code>.port</code> after the alias selects another one.</p>
<pre><code>pipes (
  lower = 'openflange/lowercase@^0.1'
  mask  = 'openflange/mask-email@^0.1'
)
with Masked as (
  from Customers as c
  where c.Country = 'IE'
  select c.Email
) | lower | mask
from Masked as m
select m.email</code></pre>
<p>With this chain the value <code>Alice@Example.COM</code> comes back as <code>a***e@example.com</code>.</p>`,
    },
    {
      heading: 'What is pushed down',
      html: `<p>Everything inside the parentheses is pushed down to the database as usual: the <code>from</code>, the <code>where</code>, the projection. A pipe changes nothing about that part of the query.</p>
<p>Everything after the bar sees the pipe's output. It is not pushed down, because the database never sees those rows. Filter inside the parentheses, so that the pipe receives only the rows it needs.</p>`,
    },
    {
      heading: 'Output columns',
      html: `<p>The pipe's declared output schema becomes the columns of the result. In the first example <code>s.mean</code> is a column because the pipe declares it, not because the query selected it from <code>Customers</code>.</p>`,
    },
    {
      heading: 'Limits',
      html: `<ul>
<li><strong>One input per bar.</strong> A bar feeds one stream of rows into one pipe. A pipe that needs several inputs cannot be fed by a bar.</li>
<li><strong>Typed outputs are required.</strong> A pipe whose selected output declares no schema has no columns to resolve, so the query is refused.</li>
<li><strong>No pipes inside scalar subqueries.</strong> A bar chain belongs to a common table expression or to the top-level query.</li>
<li><strong>A pipe runner is required.</strong> Without one, a query that uses pipes is refused. It is never run with the pipe silently skipped.</li>
</ul>`,
    },
    {
      heading: 'Where to read more',
      html: `<p><a href="https://openflange.org/">OpenFlange</a> defines what a pipe is: its manifest, ports, parameters, versions and permissions. Pipes are an open standard and are not specific to TugQL. For the released language, start with the <a href="/docs/syntax/">TugQL syntax cheat sheet</a>.</p>`,
    },
  ],
};
