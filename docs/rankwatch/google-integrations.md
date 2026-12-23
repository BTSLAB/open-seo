# Google Integrations

RankWatch can connect Google Search Console and Google Analytics so
measured market data sits next to your own first-party numbers.

## Search Console

Search Console shows the queries Google already credits to your site:
impressions, clicks, average position. Connect it from the project's
Search Console section and pick the property that matches the project
domain — the exact host matters, including www versus bare domain.

Use it to answer: which queries are we close on (positions 8–20 with
real impressions), and which pages earn clicks today. That is the
cheapest growth list a site has.

## Analytics

Analytics adds behavior after the click: sessions, engagement,
conversions by landing page. Pair it with rank data before judging a
page — a keyword that ranks and converts is worth defending; one that
ranks and bounces is aimed at the wrong intent.

## Setup notes

- The Google account connecting must have access to the property.
- Self-hosted instances register their own Google OAuth application;
  redirect URLs hang off the instance's public address. See
  [Admin & Self-Hosting](admin-self-hosting.html).
- If a property does not appear, check you are signed into the Google
  account that owns it before debugging anything else.
