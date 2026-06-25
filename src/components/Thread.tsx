// The Gemini-style chat surface, built from assistant-ui primitives.
import { ThreadPrimitive, MessagePrimitive, ComposerPrimitive } from "@assistant-ui/react";
import { Plus, ArrowUp, Mic, ChevronDown, Square } from "lucide-react";
import { ProductSearchToolUI } from "./ProductSearchTool";

const STARTERS = [
  "Show me shirts",
  "Summer dresses",
  "Running shoes",
  "Slim fit jeans",
];

export function Thread() {
  return (
    <ThreadPrimitive.Root className="thread-root">
      {/* Registers the generative product-card UI for the search_products tool. */}
      <ProductSearchToolUI />

      <ThreadPrimitive.Viewport className="thread-viewport">
        <ThreadPrimitive.Empty>
          <Welcome />
        </ThreadPrimitive.Empty>

        <ThreadPrimitive.Messages
          components={{ UserMessage, AssistantMessage }}
        />

        <div className="thread-spacer" />
      </ThreadPrimitive.Viewport>

      <Composer />
    </ThreadPrimitive.Root>
  );
}

function Welcome() {
  return (
    <div className="welcome">
      <h1 className="welcome-title">
        <span className="welcome-gradient">Hello there.</span>
      </h1>
      <p className="welcome-sub">Your AI stylist for the StyleHub store. Tell me what you're after — results open in the canvas on the right.</p>
      <div className="welcome-starters">
        {STARTERS.map((s) => (
          <ThreadPrimitive.Suggestion
            key={s}
            prompt={s}
            send
            className="starter-chip"
          >
            {s}
          </ThreadPrimitive.Suggestion>
        ))}
      </div>
    </div>
  );
}

function UserMessage() {
  return (
    <MessagePrimitive.Root className="msg msg-user">
      <div className="msg-user-bubble">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="msg msg-assistant">
      <div className="msg-avatar" aria-hidden>✦</div>
      <div className="msg-assistant-body">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}

function Composer() {
  return (
    <div className="composer-wrap">
      <ComposerPrimitive.Root className="composer">
        <button type="button" className="composer-icon" aria-label="Add">
          <Plus size={20} />
        </button>

        <ComposerPrimitive.Input
          className="composer-input"
          placeholder="Ask StyleHub — try “show me shirts”"
          autoFocus
          rows={1}
        />

        <button type="button" className="composer-model">
          Flash <ChevronDown size={14} />
        </button>

        <button type="button" className="composer-icon" aria-label="Voice">
          <Mic size={18} />
        </button>

        <ThreadPrimitive.If running={false}>
          <ComposerPrimitive.Send className="composer-send" aria-label="Send">
            <ArrowUp size={18} />
          </ComposerPrimitive.Send>
        </ThreadPrimitive.If>
        <ThreadPrimitive.If running>
          <ComposerPrimitive.Cancel className="composer-send is-stop" aria-label="Stop">
            <Square size={15} fill="currentColor" />
          </ComposerPrimitive.Cancel>
        </ThreadPrimitive.If>
      </ComposerPrimitive.Root>
      <p className="composer-disclaimer">StyleHub AI can make mistakes, so double-check it.</p>
    </div>
  );
}
