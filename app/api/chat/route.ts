import Anthropic from "@anthropic-ai/sdk";
import { FALLBACK_ANSWER, localAnswer, presetAnswer } from "@/lib/assistant/presets";
import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/assistant/systemPrompt";

/**
 * AI guide endpoint. Streams newline-delimited JSON events to the chat widget:
 *   {"t":"text","v":"..."}   text delta
 *   {"t":"reset"}            a fallback model took over; discard text so far
 *   {"t":"refusal"}          the request was declined
 *   {"t":"done","stop":"…"}  finished
 *   {"t":"error"}            the stream broke after it started
 * Errors before the first event are returned as normal HTTP status codes.
 *
 * Needs ANTHROPIC_API_KEY (or another Anthropic credential) on the server.
 * The question buttons always get a ready-made answer (lib/assistant/presets.ts)
 * without calling the model. Typed questions get one too, in the same format,
 * when the model isn't connected or is unavailable.
 */

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 16;
const MAX_CHARS_PER_TURN = 1500;
const MAX_TOTAL_CHARS = 12000;

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

// Best-effort, per-instance limiter. Use a shared store (e.g. Redis) in production.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const hits = new Map<string, number[]>();
function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear();
  return recent.length > MAX_REQUESTS;
}

function parseMessages(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null;
  const raw = (body as { messages: unknown[] }).messages.slice(-MAX_TURNS);
  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  let total = 0;
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, MAX_CHARS_PER_TURN);
    if (!text) continue;
    total += text.length;
    messages.push({ role, content: text });
  }
  // History must start and end with the visitor.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user" || total > MAX_TOTAL_CHARS) return null;
  return messages;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sends a ready-made answer in the same stream format as the model, a few words at a time. */
function cannedResponse(text: string) {
  const encoder = new TextEncoder();
  const words = text.split(/(?<=\s)/);
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: Record<string, unknown>) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      await sleep(450);
      for (let i = 0; i < words.length && !cancelled; i += 3) {
        send({ t: "text", v: words.slice(i, i + 3).join("") });
        await sleep(30);
      }
      if (cancelled) return;
      send({ t: "done", stop: "end_turn" });
      controller.close();
    },
    cancel() {
      cancelled = true;
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** No credentials at all: the client fails before sending anything. */
const isNotConfigured = (err: unknown) => err instanceof Anthropic.AnthropicError && !(err instanceof Anthropic.APIError);

function errorResponse(err: unknown) {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    console.error("[chat] Anthropic credentials rejected:", err.message);
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (err instanceof Anthropic.RateLimitError) {
    return Response.json({ error: "busy" }, { status: 429 });
  }
  if (err instanceof Anthropic.APIError) {
    console.error(`[chat] Anthropic API error ${err.status}:`, err.message);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
  if (err instanceof Anthropic.AnthropicError) {
    // Raised before any request is sent, e.g. no credentials configured.
    console.error("[chat] Anthropic client not configured:", err.message);
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  console.error("[chat] Unexpected error:", err);
  return Response.json({ error: "server" }, { status: 500 });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (isRateLimited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const messages = parseMessages(body);
  if (!messages) return Response.json({ error: "invalid" }, { status: 400 });

  // Question buttons: answer straight away, no model call.
  const question = messages[messages.length - 1].content as string;
  const asked = messages.filter((m) => m.role === "user").map((m) => m.content as string);
  const preset = presetAnswer(question);
  if (preset) return cannedResponse(preset);

  const stream = getClient().beta.messages.stream(
    {
      model: MODEL,
      // Short chat replies; leaves headroom for adaptive thinking at low effort.
      max_tokens: 4096,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: [{ type: "text", text: ASSISTANT_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
    },
    { signal: request.signal },
  );

  // Pull the first event before responding so setup failures get a real status code.
  const events = stream[Symbol.asyncIterator]();
  let first: IteratorResult<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try {
    first = await events.next();
  } catch (err) {
    // Not connected yet: answer from the ready-made answers, without logging an error each time.
    if (isNotConfigured(err)) return cannedResponse(localAnswer(asked) ?? FALLBACK_ANSWER);
    const res = errorResponse(err);
    // Model unavailable (bad key, busy, outage): use a ready-made answer when one fits.
    const local = localAnswer(asked);
    return local && res.status !== 400 ? cannedResponse(local) : res;
  }

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, event: Record<string, unknown>) =>
    controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      let stop: string | null = null;
      const handle = (event: Anthropic.Beta.BetaRawMessageStreamEvent) => {
        if (event.type === "content_block_start" && event.content_block.type === "fallback") {
          send(controller, { t: "reset" });
        } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          send(controller, { t: "text", v: event.delta.text });
        } else if (event.type === "message_delta" && event.delta.stop_reason) {
          stop = event.delta.stop_reason;
        }
      };
      try {
        if (!first.done) handle(first.value);
        for (let next = await events.next(); !next.done; next = await events.next()) handle(next.value);
        if (stop === "refusal") send(controller, { t: "refusal" });
        send(controller, { t: "done", stop });
      } catch (err) {
        if (!request.signal.aborted) {
          console.error("[chat] Stream interrupted:", err);
          send(controller, { t: "error" });
        }
      } finally {
        try {
          controller.close();
        } catch {
          /* Already closed by a client disconnect. */
        }
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
