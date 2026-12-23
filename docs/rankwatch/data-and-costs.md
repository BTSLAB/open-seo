# Data & Costs

RankWatch does not crawl the whole web itself. Market data — keyword
volumes, search results, backlinks, AI answers — comes from a data
provider (DataForSEO, reached through the treg relay on the BTS
deployment) and is billed **per call**. There is no per-seat data fee;
you pay for what you pull.

## Measured costs

From BTS testing in December 2026, through the app:

| Action | Measured cost |
| --- | --- |
| Domain overview | ~$0.012 |
| Backlinks overview | ~$0.07 |
| Keyword research, 3 seeds | ~$0.11 |
| SERP competitors, 3 keywords | ~$0.01–$0.02 |
| Live rank check | ~$0.0012 / keyword |
| AI visibility prompt, 1 model | ~$0.012 |
| Site audit | $0 (local crawl) |
| Full first report | ~$0.28–$0.40 |
| Monthly refresh | ~$0.19 |

Prices are provider rates and can change; the table is a planning
guide, not a quote.

## How billing behaves

- The relay keeps its own ledger. Check the balance before and after a
  batch of calls when cost matters.
- Failed calls can still be billed by the provider. If a section errors,
  check the balance before retrying blindly.
- Creating projects, reading saved data, and running site audits do not
  spend data credit.

## Keeping spend sane

- Research one service at a time instead of re-running blended seeds.
- Track a tight keyword list; every tracked term is a recurring check.
- Monthly refreshes re-pull only what changes. The full first report is
  the expensive one, and it still costs less than a coffee.
