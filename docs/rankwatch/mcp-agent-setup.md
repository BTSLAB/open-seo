# MCP & Agent Setup

RankWatch exposes its tools over the Model Context Protocol (MCP), so an
AI agent can run research, pull reports, and check AI answers on
command. A self-hosted instance serves **106 tools** covering projects,
keywords, competitors, backlinks, audits, rank tracking, and AI
visibility.

## Connecting an agent

Point your MCP client at the instance's MCP endpoint:

```
https://<your-rankwatch-host>/mcp
```

On a private deployment the endpoint is reachable only where the
instance is — for example inside the tailnet. Agents that run outside
that network need a publicly reachable HTTPS address, which is a
deliberate deployment decision, not a default.

Authentication depends on how the instance is configured: local
no-auth mode trusts the network boundary; password mode issues API keys
from Settings. Never paste an API key into a chat or a repository —
enter it in the client's secret settings.

## ChatGPT

ChatGPT (web or desktop) connects to MCP servers as custom connectors.
Add the RankWatch MCP endpoint under connector settings, approve the
sign-in if prompted, then start a new chat so the tools load. ChatGPT
needs a publicly reachable HTTPS URL; a tailnet-only instance will not
connect until it has one.

## Codex and Claude Code

Coding agents connect through their MCP configuration. Add the RankWatch
endpoint as an MCP server in the agent's config, restart the agent, and
confirm the RankWatch tools appear before asking for research. The
shipped [skills](skills.html) give these agents ready-made workflows —
keyword research, audits, competitor analysis — on top of the raw tools.

## Update your skills

When skills are updated, refresh the installed copies so the agent runs
current instructions:

- **Plugin installs:** start a new chat or session to load the latest
  tools and skills; reconnect only if sign-in needs attention.
- **Custom MCP connections:** use the client's refresh action, then
  start a new chat. Refreshing updates tools, not skill files — re-copy
  updated skill files separately.
- **ChatGPT web:** refresh the connector and start a new chat; do not
  run local commands for a web client.

## Guardrails for agents

- Check the data balance before and after paid calls; report the spend.
- Draft client-facing output for approval. Agents prepare; a human
  approves before anything sends.
- Label unmeasured sections as unmeasured.
