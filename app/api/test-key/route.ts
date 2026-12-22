import { GoogleGenAI } from "@google/genai";
import {
  detectProvider,
  getFallbackModels,
  isRetryableError,
  parseProviderError,
  ApiError,
} from "@/lib/ai";
import { getServerProvider, isRealKey, resolveModel } from "@/lib/server";

export const runtime = "nodejs";

export async function GET() {
  const serverProvider = getServerProvider();
  return Response.json({
    hasServerKey: serverProvider !== null,
    serverProvider,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { apiKey?: string; model?: string };
    let key = (body.apiKey || "").trim();
    if (!isRealKey(key)) {
      if (isRealKey(process.env.OPENROUTER_API_KEY)) {
        key = (process.env.OPENROUTER_API_KEY as string).trim();
      } else if (isRealKey(process.env.GEMINI_API_KEY)) {
        key = (process.env.GEMINI_API_KEY as string).trim();
      }
    }
    if (!key) {
      return Response.json({ ok: false, error: "No API key provided." }, { status: 400 });
    }
    const provider = detectProvider(key);
    const primaryModel = resolveModel(body.model, key);
    const candidates = getFallbackModels(provider, primaryModel);

    let lastError = "Key check failed";
    for (const model of candidates) {
      try {
        if (provider === "openrouter") {
          const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
              "HTTP-Referer": "https://vedaai-grader.app",
              "X-Title": "VedaAI Grader",
            },
            body: JSON.stringify({
              model,
              max_tokens: 2000,
              messages: [{ role: "user", content: "Reply with the single word OK." }],
            }),
            signal: AbortSignal.timeout(30000),
          });
          if (!res.ok) {
            const text = await res.text();
            const msg = parseProviderError(text);
            throw new ApiError(msg, res.status);
          }
          return Response.json({
            ok: true,
            model,
            provider,
            fallbackUsed: model !== primaryModel,
          });
        }
        const ai = new GoogleGenAI({ apiKey: key });
        await ai.models.generateContent({
          model,
          contents: "Reply with the single word OK.",
          config: { maxOutputTokens: 2000 },
        });
        return Response.json({
          ok: true,
          model,
          provider,
          fallbackUsed: model !== primaryModel,
        });
      } catch (err) {
        const raw = err instanceof Error ? err.message : "Key check failed";
        const msg = parseProviderError(raw);
        lastError = msg;
        const status =
          err instanceof ApiError
            ? err.status
            : /API key not valid|API_KEY_INVALID|invalid api key/i.test(raw)
              ? 401
              : /UNAVAILABLE|high demand|overloaded|503/i.test(raw)
                ? 503
                : /RESOURCE_EXHAUSTED|quota|rate.?limit|429/i.test(raw)
                  ? 429
                  : /NOT_FOUND|404/i.test(raw)
                    ? 404
                    : 500;
        const apiErr = new ApiError(msg, status);
        if (!isRetryableError(apiErr)) {
          return Response.json({ ok: false, error: msg, model, provider }, { status: 400 });
        }
      }
    }
    return Response.json(
      { ok: false, error: lastError, model: primaryModel, provider },
      { status: 400 }
    );
  } catch (err) {
    const msg = parseProviderError(err instanceof Error ? err.message : "Key check failed");
    return Response.json({ ok: false, error: msg.slice(0, 250) }, { status: 400 });
  }
}
