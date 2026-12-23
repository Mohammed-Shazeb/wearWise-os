export function visionProviders() {
  const providers: { name: string; url: string; model: string; key: string }[] = [];
  const base = process.env.AGENTROUTER_BASE_URL?.trim();
  const primary = process.env.AGENTROUTER_API_KEY?.trim();
  if (primary && base && URL.canParse(base)) {
    const url = new URL(base);
    if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash) {
      providers.push({
        name: "AgentRouter",
        url: `${url.href.replace(/\/+$/, "")}/chat/completions`,
        model: process.env.AGENTROUTER_VISION_MODEL?.trim() || "deepseek-v4.1-flash",
        key: primary,
      });
    }
  }
  const fallback = process.env.GROQ_API_KEY?.trim();
  if (fallback) {
    providers.push({
      name: "Groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: process.env.GROQ_VISION_MODEL?.trim() || "qwen/qwen3.8-27b",
      key: fallback,
    });
  }
  return providers;
}

export function clothsyKey() {
  return process.env.CLOTHSY_API_KEY?.trim();
}
