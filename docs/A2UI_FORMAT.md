# A2UI Format Contract (for the backend / A2A agent)

This is the exact format your backend agent must produce so the StyleHub frontend
can render it. The frontend never executes agent code — it only renders **data**
that references a fixed, trusted **catalog** of components.

> Validate every spec with `validateA2uiSpec()` ([src/lib/a2ui.ts](../src/lib/a2ui.ts))
> before sending. The client validates again and rejects anything unknown.

---

## 1. The A2UI spec

A spec is a **root id** + a **flat map of components** referenced by id.

```jsonc
{
  "version": "0.9",
  "root": "root",                 // id of the top component to render first
  "components": {                 // flat id -> component map
    "root":  { "component": "Stack", "children": ["grid"] },
    "grid":  { "component": "Grid",  "children": ["card-0", "card-1"] },
    "card-0": {
      "component": "ProductCard",
      "properties": { "id": "sh1", "title": "Oxford Classic Shirt", "brand": "Norden",
                      "price": 49, "oldPrice": 69, "rating": 4.7, "reviews": 1280,
                      "tag": "Bestseller", "colors": ["#cfd9e6", "#9bb0cc"],
                      "image": "https://...", "fallback": "data:image/svg+xml,..." }
    },
    "card-1": { "component": "ProductCard", "properties": { /* ... */ } }
  }
}
```

Rules:
- Every `children` id **must** exist in `components`.
- `component` **must** be one of the catalog names below — nothing else is allowed.
- Keep it a flat map (no nested component objects); reference children by id. This is
  what makes specs cheap for an LLM to generate and to patch incrementally.

## 2. The trusted catalog (allowed `component` values)

| Component | Purpose | `children` | `properties` |
| --- | --- | --- | --- |
| `Stack` | vertical container | yes | — |
| `Grid` | responsive card grid | yes | — |
| `Text` | heading / paragraph | — | `text: string`, `variant?: "heading"` |
| `ProductCard` | product tile (grid) | — | see below |
| `ProductDetail` | full product view | — | ProductCard props **+** `description: string`, `sizes: string[]` |

**ProductCard / ProductDetail properties**

| key | type | notes |
| --- | --- | --- |
| `id` | string | your product id (used for save / add-to-bag / open detail) |
| `title` | string | |
| `brand` | string | |
| `price` | number | |
| `oldPrice` | number \| null | strike-through price |
| `rating` | number | 0–5 |
| `reviews` | number | |
| `tag` | string \| null | e.g. `"Bestseller"`, `"New"`, `"-30%"` |
| `colors` | string[] | hex colors for swatches |
| `image` | string | product photo URL |
| `fallback` | string | data-URI shown if `image` fails to load |
| `description` | string | **ProductDetail only** |
| `sizes` | string[] | **ProductDetail only**, e.g. `["S","M","L"]` |

The host handles all interaction (click → open detail, heart → save, Add → bag).
Your spec just declares the data.

## 3. A2A transport (how the spec reaches the client)

A2A is JSON-RPC 2.0 over HTTP. The client calls `message/send`; your agent replies
with a Message whose `parts` contain the assistant text **and** a `data` part holding
the A2UI envelope.

**Request (client → agent)**
```json
{
  "jsonrpc": "2.0",
  "id": "req-1",
  "method": "message/send",
  "params": {
    "message": { "role": "user", "messageId": "m-1",
      "parts": [{ "kind": "text", "text": "show me shirts" }] }
  }
}
```

**Response (agent → client)** — text part + A2UI data part
```json
{
  "jsonrpc": "2.0",
  "id": "req-1",
  "result": {
    "role": "agent",
    "parts": [
      { "kind": "text", "text": "Here are 4 shirts you'll like." },
      { "kind": "data", "data": {
          "type": "a2ui", "version": "0.9",
          "spec": { "version": "0.9", "root": "root", "components": { /* see §1 */ } }
      }}
    ]
  }
}
```

The client reads it with `extractText()` + `extractA2uiSpec()`
([src/lib/a2a.ts](../src/lib/a2a.ts)). A `Task` response is also accepted — the message
is read from `result.status.message`.

## 4. Wiring the frontend to your backend

No code change — set an env var:

```bash
# .env
VITE_A2A_ENDPOINT=https://your-host/a2a
```

[src/App.tsx](../src/App.tsx) then uses `createA2AAdapter(endpoint)` instead of the mock.

## 5. Minimal backend example (Node/Express)

```js
import express from "express";
const app = express();
app.use(express.json());

app.post("/a2a", (req, res) => {
  const text = req.body?.params?.message?.parts?.find(p => p.kind === "text")?.text ?? "";

  // 1) your model/agent decides what to show and builds an A2UI spec:
  const spec = buildA2uiSpecForQuery(text); // <- you implement; must match §1/§2

  res.json({
    jsonrpc: "2.0",
    id: req.body.id,
    result: {
      role: "agent",
      parts: [
        { kind: "text", text: `Here are results for "${text}".` },
        { kind: "data", data: { type: "a2ui", version: "0.9", spec } },
      ],
    },
  });
});

app.listen(8787);
```

A machine-readable JSON Schema for the spec lives at
[docs/a2ui.schema.json](./a2ui.schema.json).
