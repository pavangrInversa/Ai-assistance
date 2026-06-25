// ─────────────────────────────────────────────────────────────────────────────
// A2A (Agent2Agent) transport for A2UI.
//
// This is the seam to a REAL backend agent. The app ships with a static mock
// (lib/runtime.ts). To go live, point `createA2AAdapter(endpoint)` at your A2A
// server and use it in App.tsx instead of `shopAdapter` — nothing else changes.
//
// A2A protocol: JSON-RPC 2.0 over HTTP. The client sends a `message/send` request
// with a user Message (text parts). The agent replies with a Message whose parts
// can include TEXT and a DATA part carrying an A2UI spec. We render that spec.
//
// Format your backend must follow is documented in docs/A2UI_FORMAT.md.
// ─────────────────────────────────────────────────────────────────────────────
import type { ChatModelAdapter } from "@assistant-ui/react";
import { countCards, validateA2uiSpec, type A2uiSpec } from "./a2ui";

// ── A2A message shapes (subset of the spec we use) ──────────────────────────
export type A2ATextPart = { kind: "text"; text: string };
export type A2ADataPart = { kind: "data"; data: A2uiEnvelope };
export type A2APart = A2ATextPart | A2ADataPart | { kind: string; [k: string]: unknown };

export type A2AMessage = { role: "user" | "agent"; parts: A2APart[]; messageId?: string };

/** The agreed payload that carries an A2UI spec inside an A2A data part. */
export type A2uiEnvelope = { type: "a2ui"; version: string; spec: A2uiSpec };

// ── Helpers to read an agent reply ──────────────────────────────────────────
export function extractText(msg: A2AMessage | undefined): string {
  if (!msg) return "";
  return msg.parts
    .filter((p): p is A2ATextPart => p.kind === "text")
    .map((p) => p.text)
    .join("\n")
    .trim();
}

export function extractA2uiSpec(msg: A2AMessage | undefined): A2uiSpec | null {
  if (!msg) return null;
  for (const part of msg.parts) {
    if (part.kind === "data") {
      const data = (part as A2ADataPart).data;
      if (data?.type === "a2ui" && data.spec) {
        const check = validateA2uiSpec(data.spec);
        if (!check.ok) {
          console.warn("A2UI: rejecting invalid spec from agent —", check.error);
          return null;
        }
        return data.spec;
      }
    }
  }
  return null;
}

// ── Call a remote A2A agent ─────────────────────────────────────────────────
let rpcId = 0;
const newId = () => `req-${++rpcId}-${rpcId * 7919}`; // deterministic, no Date/random

export async function callA2AAgent(
  endpoint: string,
  userText: string,
  signal?: AbortSignal,
): Promise<{ text: string; spec: A2uiSpec | null }> {
  const body = {
    jsonrpc: "2.0",
    id: newId(),
    method: "message/send",
    params: {
      message: {
        role: "user",
        parts: [{ kind: "text", text: userText }],
        messageId: newId(),
      },
    },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(`A2A agent ${res.status}: ${res.statusText}`);

  const json = await res.json();
  // A2A returns either a Task (with status.message / artifacts) or a Message.
  const msg: A2AMessage | undefined =
    json?.result?.status?.message ?? json?.result?.message ?? json?.result;

  return { text: extractText(msg), spec: extractA2uiSpec(msg) };
}

// ── Drop-in assistant-ui adapter backed by an A2A agent ─────────────────────
export function createA2AAdapter(endpoint: string): ChatModelAdapter {
  return {
    async run({ messages, abortSignal }) {
      const last = [...messages].reverse().find((m) => m.role === "user");
      const userText =
        last?.content.map((p) => ("text" in p ? p.text : "")).join(" ").trim() ?? "";

      const { text, spec } = await callA2AAgent(endpoint, userText, abortSignal);

      if (!spec) return { content: [{ type: "text", text }] };

      // Re-emit the agent's text + the A2UI spec as a search_products tool result,
      // so the existing generative UI (ProductSearchToolUI → canvas) renders it.
      return {
        content: [
          { type: "text", text },
          {
            type: "tool-call",
            toolCallId: newId(),
            toolName: "search_products",
            args: { query: userText, category: null },
            argsText: JSON.stringify({ query: userText }),
            result: { spec, count: countCards(spec), category: null },
          },
        ],
      };
    },
  };
}
