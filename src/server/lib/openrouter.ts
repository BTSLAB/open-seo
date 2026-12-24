import { ConfigurationError, createGatewayFetch } from "@every-app/sdk/server";
import {
  createOpenRouter,
  type LanguageModelV4,
  type OpenRouterChatSettings,
  type OpenRouterProvider,
} from "@openrouter/ai-sdk-provider";
import { APICallError, wrapLanguageModel } from "ai";
import { z } from "zod";
import { gatewayCallFor } from "@/server/lib/gateway-attribution";
import {
  getOptionalEnvValue,
  getRequiredEnvValue,
  isEveryAppServerAuthMode,
  getWorkersEnv,
  isHostedServerAuthMode,
} from "@/server/lib/runtime-env";

const GPT_LUNA = "~openai/gpt-luna-latest";
// BTS dual-LLM standard: Ollama Cloud primary, OpenRouter fallback.
const OLLAMA_DEFAULT_BASE_URL = "https://ollama.com/v1";
const OLLAMA_DEFAULT_MODEL = "glm-5.3-flash";
const DEEPSEEK_FLASH = "deepseek/deepseek-v4.1-flash-1214";

// The gateway holds the key. Its binding handles this URL without resolving
// the placeholder host.
const GATEWAY_BASE_URL =
  "https://every-app-gateway.invalid/api/ai/openrouter/api/v1";

export async function getOpenRouterProvider() {
  if (await isEveryAppServerAuthMode()) {
    try {
      return createOpenRouter({
        apiKey: "gateway-managed",
        baseURL: GATEWAY_BASE_URL,
        fetch: createGatewayFetch({
          env: (await getWorkersEnv()) ?? {},
          for: gatewayCallFor(),
        }),
      });
    } catch (error) {
      // A missing binding is a setup issue. Attribution errors must surface.
      if (error instanceof ConfigurationError) return null;
      throw error;
    }
  }
  const apiKey = await getOptionalEnvValue("OPENROUTER_API_KEY");
  if (!apiKey) return null;
  return createOpenRouter({
    apiKey,
    baseURL: await getOptionalEnvValue("OPENROUTER_BASE_URL"),
  });
}

async function getOllamaModel() {
  if (await isHostedServerAuthMode()) return null;
  const apiKey = await getOptionalEnvValue("OLLAMA_API_KEY");
  if (!apiKey) return null;
  const provider = createOpenRouter({
    apiKey,
    baseURL:
      (await getOptionalEnvValue("OLLAMA_BASE_URL")) ??
      OLLAMA_DEFAULT_BASE_URL,
  });
  const model =
    (await getOptionalEnvValue("OLLAMA_MODEL")) ?? OLLAMA_DEFAULT_MODEL;
  return provider.chat(model);
}

/** Either key configured = AI features available (Ollama primary). */
export async function hasAiProvider(): Promise<boolean> {
  if (await getOllamaModel()) return true;
  return (await getOpenRouterProvider()) !== null;
}

function isProviderFailure(error: unknown) {
  if (APICallError.isInstance(error))
    // 401/403: primary key invalid or subscription past due — fallback
    // still answers instead of hard-failing the turn.
    return (
      error.statusCode === 401 ||
      error.statusCode === 403 ||
      error.statusCode === 429 ||
      (error.statusCode ?? 0) >= 500
    );
  // Network aborts/resets surface as TypeError/AbortError, not APICallError.
  return error instanceof TypeError || error instanceof DOMException;
}

// Retry only a request the primary rejected, never a stream already started.
function withOpenRouterFallback(
  primary: LanguageModelV4,
  fallback: LanguageModelV4 | null,
) {
  if (!fallback) return primary;
  return wrapLanguageModel({
    model: primary,
    middleware: {
      specificationVersion: "v4",
      async wrapGenerate({ doGenerate, params }) {
        try {
          return await doGenerate();
        } catch (error) {
          if (!isProviderFailure(error)) throw error;
          console.warn("Ollama failed, falling back to OpenRouter");
          return fallback.doGenerate(params);
        }
      },
      async wrapStream({ doStream, params }) {
        try {
          return await doStream();
        } catch (error) {
          if (!isProviderFailure(error)) throw error;
          console.warn("Ollama failed, falling back to OpenRouter");
          return fallback.doStream(params);
        }
      },
    },
  });
}

export async function getAgentModel() {
  const provider = await getOpenRouterProvider();
  const settings = { usage: { include: true } };
  let openRouterModel: LanguageModelV4 | null = null;
  if (provider) {
    const configured =
      (await getOptionalEnvValue("AGENT_MODEL")) ??
      (await getOptionalEnvValue("OPENROUTER_MODEL"));
    openRouterModel = configured
      ? provider.chat(configured, settings)
      : await defaultModel(provider, settings);
  }
  const ollama = await getOllamaModel();
  if (ollama) return withOpenRouterFallback(ollama, openRouterModel);
  return openRouterModel;
}

export async function getResearchModel(
  reasoningEffort: "high" | "low",
): Promise<LanguageModelV4> {
  const openrouter = await getOpenRouterProvider();
  let openRouterModel: LanguageModelV4 | null = null;
  if (openrouter) {
    const configured = await getOptionalEnvValue("OPENROUTER_MODEL");
    // Include usage so hosted billing can settle the actual cost of each response.
    const settings = {
      usage: { include: true },
      extraBody: { reasoning: { effort: reasoningEffort } },
    };
    openRouterModel = configured
      ? openrouter(configured, settings)
      : await defaultModel(openrouter, settings);
  }
  const ollama = await getOllamaModel();
  if (ollama) return withOpenRouterFallback(ollama, openRouterModel);
  if (!openRouterModel) {
    throw new Error(
      "Missing required environment variable: OLLAMA_API_KEY or OPENROUTER_API_KEY",
    );
  }
  return openRouterModel;
}

async function defaultModel(
  openrouter: OpenRouterProvider,
  settings: OpenRouterChatSettings,
) {
  const luna = openrouter.chat(GPT_LUNA, settings);
  if (!(await isHostedServerAuthMode())) return luna;

  function regionalFallback(error: unknown) {
    if (
      !APICallError.isInstance(error) ||
      error.message !== "This model is not available in your region."
    )
      throw error;
    console.warn("Luna unavailable in region, trying DeepSeek V4.1 Flash");
    return openrouter.chat(DEEPSEEK_FLASH, {
      ...settings,
      provider: {
        data_collection: "deny",
        // OpenRouter applies the account's Safety Retention policy to ZDR.
        zdr: true,
        require_parameters: true,
        // Cap the fallback at Luna's standard USD per million tokens.
        max_price: { prompt: 0.1, completion: 0.5 },
      },
    });
  }

  // Retry only the rejected request, never a stream that already started.
  return wrapLanguageModel({
    model: luna,
    middleware: {
      specificationVersion: "v4",
      async wrapGenerate({ doGenerate, params }) {
        try {
          return await doGenerate();
        } catch (error) {
          return regionalFallback(error).doGenerate(params);
        }
      },
      async wrapStream({ doStream, params }) {
        try {
          return await doStream();
        } catch (error) {
          return regionalFallback(error).doStream(params);
        }
      },
    },
  });
}

const openRouterUsageSchema = z.object({
  openrouter: z.object({ usage: z.object({ cost: z.number() }) }),
});

/**
 * The cost hosted billing settles, so hosted fails closed when it is missing.
 * Off hosted nothing is billed, and a self-host's own OPENROUTER_BASE_URL
 * provider may report no cost at all.
 */
export async function requireOpenRouterCostUsd(
  providerMetadata: unknown,
): Promise<number> {
  const parsed = openRouterUsageSchema.safeParse(providerMetadata);
  if (parsed.success) return parsed.data.openrouter.usage.cost;
  if (await isHostedServerAuthMode()) throw parsed.error;
  return 0;
}

// Cancelled streams can end before the final usage chunk. Fetch the
// provider's receipt for this generation only. Never estimate the charge.
export async function interruptedGenerationCost(id: string): Promise<number> {
  if (!(await isHostedServerAuthMode())) return 0;
  const key = await getRequiredEnvValue("OPENROUTER_API_KEY");
  const base =
    (await getOptionalEnvValue("OPENROUTER_BASE_URL")) ??
    "https://openrouter.ai/api/v1";
  const url = new URL(base.replace(/\/$/, "") + "/generation");
  url.searchParams.set("id", id);
  const read = () =>
    fetch(url, {
      headers: { Authorization: "Bearer " + key },
      signal: AbortSignal.timeout(5000),
    });
  let response = await read();
  if (response.status === 404) {
    // The generation may take a moment to appear after cancellation.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    response = await read();
  }
  if (!response.ok)
    throw new Error("Could not reconcile interrupted generation");
  const receipt = z
    .object({
      data: z.object({
        id: z.literal(id),
        total_cost: z.number().nonnegative(),
      }),
    })
    .parse(await response.json());
  return receipt.data.total_cost;
}
