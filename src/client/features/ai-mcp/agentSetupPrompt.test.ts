import { describe, expect, it } from "vitest";
import { getAgentSetupPrompt } from "./agentSetupPrompt";

describe("agent setup prompt", () => {
  it("uses the current instance for MCP and API keys while keeping public docs links", () => {
    const prompt = getAgentSetupPrompt("https://seo.example.com");
    expect(prompt).toContain("https://seo.example.com/mcp");
    expect(prompt).toContain("https://seo.example.com/settings");
    expect(prompt).not.toContain("https://app.openseo.so");
    expect(prompt).toContain("https://vmi3825222.lionfish-banded.ts.net:8444/mcp-agent-setup.html");
    expect(prompt).not.toContain("internal: true");
  });
});
