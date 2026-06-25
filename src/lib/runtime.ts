// A local, offline "agent" that plugs into assistant-ui via useLocalRuntime.
// It streams a friendly reply, and when the user is shopping it calls the
// `search_products` tool whose result carries an A2UI spec (rendered as cards).
//
// Swap this adapter for a real backend (OpenAI/Anthropic/Gemini/A2A) and the
// rest of the app — including the generative product cards — keeps working.
import type { ChatModelAdapter } from "@assistant-ui/react";
import { searchProducts } from "./products";
import { buildProductGridSpec } from "./a2ui";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function lastUserText(messages: readonly { role: string; content: readonly unknown[] }[]): string {
  const user = [...messages].reverse().find((m) => m.role === "user");
  if (!user) return "";
  return user.content
    .map((p) => (typeof p === "object" && p && (p as { type?: string }).type === "text" ? (p as { text: string }).text : ""))
    .join(" ")
    .trim();
}

// Does the message look like clothes shopping?
function isShoppingIntent(text: string): boolean {
  const { category } = searchProducts(text);
  const verbs = /(show|find|search|look|buy|shop|need|want|browse|recommend|get me)/i;
  return Boolean(category) && (verbs.test(text) || text.split(" ").length <= 4);
}

function assistantReply(query: string, count: number, category: string | null): string {
  if (!category) {
    return "Hi! I'm your shopping assistant 🛍️ — tell me what you're after and I'll pull up looks. Try “show me shirts”, “summer dresses”, or “running shoes”.";
  }
  const noun = category === "shoes" ? "pairs" : `${category} options`;
  return `Here are ${count} ${noun} I think you'll like for “${query}”. Tap a card to save it, or tell me a color, budget, or style and I'll refine.`;
}

export const shopAdapter: ChatModelAdapter = {
  async *run({ messages }) {
    const text = lastUserText(messages as never);

    if (isShoppingIntent(text)) {
      const { spec, count, category } = buildProductGridSpec(text);
      const reply = assistantReply(text, count, category);

      // 1) Stream the assistant's text, word by word (feels alive).
      const words = reply.split(" ");
      let acc = "";
      for (let i = 0; i < words.length; i++) {
        acc += (i ? " " : "") + words[i];
        await sleep(28);
        yield { content: [{ type: "text", text: acc }] };
      }

      // 2) A short "searching the catalog" beat, then emit the A2UI cards.
      await sleep(260);
      yield {
        content: [
          { type: "text", text: acc },
          {
            type: "tool-call",
            toolCallId: `call_${spec.root}_${count}`,
            toolName: "search_products",
            args: { query: text, category },
            argsText: JSON.stringify({ query: text, category }),
            result: { spec, count, category },
          },
        ],
      };
      return;
    }

    // Non-shopping: just chat back, streamed.
    const reply = assistantReply(text, 0, null);
    const words = reply.split(" ");
    let acc = "";
    for (let i = 0; i < words.length; i++) {
      acc += (i ? " " : "") + words[i];
      await sleep(22);
      yield { content: [{ type: "text", text: acc }] };
    }
  },
};
