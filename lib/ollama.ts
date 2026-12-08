// Cliente do Ollama local (POST /api/chat, não-stream).
const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen4-livre:latest";

export type ChatResult = {
  content: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
};

type ChatOpts = { json?: boolean; numPredict?: number };

export async function chat(
  system: string,
  user: string,
  opts?: ChatOpts,
): Promise<ChatResult> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 120_000);
  try {
    const res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: ac.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        stream: false,
        think: false,
        options: { num_predict: opts?.numPredict ?? 900, temperature: 0.8 },
        format: opts?.json ? "json" : undefined,
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()) as {
      message?: { content?: string };
      model?: string;
      prompt_eval_count?: number;
      eval_count?: number;
    };
    let content = data.message?.content?.trim() ?? "";
    if (!content) {
      // Modelo às vezes devolve vazio (laço de thinking): tenta 1x.
      const res2 = await fetch(`${OLLAMA_URL}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          stream: false,
          think: false,
          options: { num_predict: opts?.numPredict ?? 900, temperature: 0.8 },
          format: opts?.json ? "json" : undefined,
        }),
      });
      if (!res2.ok) throw new Error(`Ollama HTTP ${res2.status}: ${(await res2.text()).slice(0, 300)}`);
      const d2 = (await res2.json()) as typeof data;
      content = d2.message?.content?.trim() ?? "";
      Object.assign(data, d2);
    }
    return {
      content,
      model: data.model ?? OLLAMA_MODEL,
      tokensIn: data.prompt_eval_count ?? 0,
      tokensOut: data.eval_count ?? 0,
    };
  } finally {
    clearTimeout(timer);
  }
}