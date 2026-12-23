# FAQ & Troubleshooting

## The dashboard loads but data never fills in

The shell renders, cards sit on loading skeletons, and nothing errors
visibly. This is almost always the **trusted-address mismatch**: the app
only accepts data calls from its configured URL, and you opened it at a
different address (an IP, a different hostname, http instead of https).
The server logs show the data calls returning **403 Forbidden**.

Fix: open RankWatch at its assigned address exactly as configured. If
the address changed, update the instance's base/trusted URL to match
and restart. Do not debug the data provider first — the calls never
reach it.

## The audit says every page is missing titles and headings

Suspect JavaScript rendering. If the site builds its pages in the
browser, a plain crawl sees empty shells and flags everything. Verify
one flagged page by viewing its rendered source before reporting the
issue. When an audit flags *all* pages identically, it is usually the
crawler's view, not the site.

## A keyword shows no volume or no competitors

The provider has not measured that phrase — common for niche local
terms and new categories. Unmeasured is not unsearched. Read the live
search results directly and judge the category from who shows up.

## An AI prompt errored but the balance dropped

Provider calls can bill even when the model errors or returns nothing
usable. Check the balance, note the spend, then retry once. Repeated
retries against a failing model just repeat the charge. See
[Data & Costs](data-and-costs.html).

## ChatGPT cannot connect to the MCP endpoint

ChatGPT needs a publicly reachable HTTPS URL. A tailnet-only instance
is deliberately unreachable from the public internet, so the connector
will fail until the instance gets a public address with password
accounts enabled. Local agents inside the network connect fine. See
[MCP & Agent Setup](mcp-agent-setup.html).

## Is client data shared between projects?

No. Research, trackers, audits, and reports are project-scoped. Keep
one project per client site and the separation holds.

## Who do I ask?

BTS RankWatch is operated by Business Technology Systems. Support:
reggie@btsystems.io.
