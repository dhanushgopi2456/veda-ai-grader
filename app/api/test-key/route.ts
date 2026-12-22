import { GoogleGenAI } from "@google/genai";
import { detectProvider } from "@/lib/ai";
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
    const model = resolveModel(body.model, key);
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
      });
      if (!res.ok) {
        const text = await res.text();
        let msg = text.slice(0, 250);
        try {
          msg = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? msg;
        } catch {}
        return Response.json({ ok: false, error: msg, model, provider }, { status: 400 });
      }
      return Response.json({ ok: true, model, provider });
    }
    const ai = new GoogleGenAI({ apiKey: key });
    await ai.models.generateContent({
      model,
      contents: "Reply with the single word OK.",
      config: { maxOutputTokens: 2000 },
    });
    return Response.json({ ok: true, model, provider });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Key check failed";
    return Response.json({ ok: false, error: msg.slice(0, 250) }, { status: 400 });
  }
}
