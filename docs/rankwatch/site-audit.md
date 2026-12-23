# Site Audit

The site audit crawls a website the way a search engine's crawler
would and reports structural problems: missing titles and headings,
thin or duplicate content, broken links, slow pages, and indexing
blockers.

## Running an audit

Start an audit from the project and let the crawl finish. Audits run
locally against the live site, so they cost nothing in data fees.
Review issues by severity: errors first, warnings second, notices when
time allows.

## The crawler

RankWatch's crawler fetches pages and reads their HTML. Two
consequences to know:

- **JavaScript-heavy sites can false-alarm.** If a site renders its
  content in the browser, a plain crawl may see empty shells and report
  missing titles, headings, and duplicate content on every page. When
  an audit flags *everything*, suspect rendering before believing it.
  Enable rendered crawling where available, or verify a flagged page by
  viewing its source before reporting the issue to a client.
- **Intentional blocks are not errors.** A preview site set to
  `noindex` will be flagged. That is the setting working as intended —
  note it and move on.

## What to fix first

1. Pages that cannot be indexed at all (robots blocks, noindex on money
   pages, broken canonicals).
2. Missing or duplicated titles and meta descriptions on service and
   location pages.
3. Broken internal links and redirect chains.
4. Thin pages that target a keyword with two sentences of content.

Cosmetic notices (a meta description a few characters long) go last.
