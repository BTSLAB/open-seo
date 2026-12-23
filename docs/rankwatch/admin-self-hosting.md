# Admin & Self-Hosting

BTS RankWatch runs as a self-hosted Docker deployment. This page is the
operator's summary; the repository's `docs/` folder carries the full
self-hosting guides.

## Deployment shape

- **Containers:** web (static shell + proxy), runtime (the app),
  crawl gateway, storage, and an init step that applies migrations.
- **Data:** projects, trackers, audits, and reports persist in the
  deployment's database volume. Back up the volume; it is the product's
  memory.
- **Image:** BTS builds its own image from the fork so local patches
  (for example, tolerating the treg relay's stripped cost field) ship
  with the app.

## Authentication modes

- **Local no-auth** — no sign-in; one admin user. Only acceptable where
  the network already controls access, such as a private tailnet. Never
  expose a no-auth instance to the public internet: anyone who reaches
  it can spend your data credit.
- **Password accounts** — email and password sign-in, first visitor
  creates the administrator, teammates join by invitation. Required
  before any public address.
- The instance's trusted URL must match the address users actually open.
  A mismatch breaks data calls — see
  [FAQ & Troubleshooting](faq-troubleshooting.html).

## Configuration that matters

- **Data provider key** — the treg/DataForSEO credential, stored in the
  deployment environment, never in chat or in the repo.
- **Trusted/base URL** — the exact HTTPS address of the instance.
- **Google OAuth** — self-hosted instances register their own Google
  application for Search Console and Analytics; redirect URLs hang off
  the instance address.

## Updating

Pull the fork, rebuild the image, recreate the containers, and verify:
shell loads, a project's saved data reads back, and the data balance is
unchanged by the update itself. Migrations run in the init step; a
failed migration means stop and read the init log before retrying.

## Licensing

RankWatch is built on open-source software under the MIT license.
Copyright and license notices stay in the codebase. The BTS RankWatch
name, wordmark, and skin are BTS's.
