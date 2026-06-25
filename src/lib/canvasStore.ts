// A tiny external store shared between the chat (which produces results) and the
// right-hand A2UI canvas (which displays them). Holds the active view, the canvas
// tab, the wishlist ("Saved"), the bag ("cart"), and the current sort.
//
// This is plain local state — no model involved. The only thing that ever WRITES
// search results here is the search_products tool in runtime.ts, so swapping the
// mock for a real model doesn't touch any of this.
import { useSyncExternalStore } from "react";
import { buildProductGridSpec, buildProductDetailSpec, type A2uiSpec, type SortKey } from "./a2ui";

export type CanvasTab = "results" | "saved" | "bag";

export type ResultsView =
  | { kind: "empty" }
  | { kind: "grid"; subtitle: string; spec: A2uiSpec; query: string; count: number }
  | { kind: "detail"; spec: A2uiSpec; productId: string };

export type Snapshot = {
  open: boolean; // is the right-hand artifact panel open (Claude/ChatGPT style)?
  tab: CanvasTab;
  results: ResultsView;
  lastGrid: ResultsView | null;
  query: string | null;
  sort: SortKey;
  saved: string[]; // product ids (wishlist)
  bag: string[]; // product ids (cart, duplicates allowed)
};

let snap: Snapshot = {
  open: false,
  tab: "results",
  results: { kind: "empty" },
  lastGrid: null,
  query: null,
  sort: "relevance",
  saved: [],
  bag: [],
};

const listeners = new Set<() => void>();
function set(next: Partial<Snapshot>) {
  snap = { ...snap, ...next };
  listeners.forEach((l) => l());
}

function gridFor(query: string, sort: SortKey): ResultsView {
  const { spec, count, category } = buildProductGridSpec(query, sort);
  return {
    kind: "grid",
    subtitle: category ? `${count} items · “${query}”` : `“${query}”`,
    spec,
    query,
    count,
  };
}

export const canvasStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot: () => snap,

  openCanvas() {
    set({ open: true });
  },
  closeCanvas() {
    set({ open: false });
  },

  /** Called by the search_products tool: show a product grid in the canvas. */
  showGrid(query: string) {
    const view = gridFor(query, snap.sort);
    set({ results: view, lastGrid: view, query, tab: "results", open: true });
  },

  /**
   * Render an A2UI spec the AGENT produced (mock or remote A2A agent), as-is.
   * This is the authentic path: the client renders exactly what the agent sent.
   */
  showSpec(spec: A2uiSpec, query: string, count: number) {
    const view: ResultsView = {
      kind: "grid",
      subtitle: `${count} item${count === 1 ? "" : "s"} · “${query}”`,
      spec,
      query,
      count,
    };
    set({ results: view, lastGrid: view, query, tab: "results", open: true });
  },

  /** Re-sort the current results. */
  setSort(sort: SortKey) {
    if (!snap.query) return set({ sort });
    const view = gridFor(snap.query, sort);
    set({ sort, results: view, lastGrid: view });
  },

  /** Drill into a single product — rendered in the same canvas. */
  showDetail(productId: string) {
    const spec = buildProductDetailSpec(productId);
    if (!spec) return;
    set({ results: { kind: "detail", spec, productId }, tab: "results", open: true });
  },

  back() {
    set({ results: snap.lastGrid ?? { kind: "empty" } });
  },

  setTab(tab: CanvasTab) {
    set({ tab, open: true });
  },

  toggleSave(id: string) {
    const saved = snap.saved.includes(id)
      ? snap.saved.filter((x) => x !== id)
      : [...snap.saved, id];
    set({ saved });
  },

  isSaved: (id: string) => snap.saved.includes(id),

  addToBag(id: string) {
    set({ bag: [...snap.bag, id], tab: snap.tab });
  },

  removeFromBag(id: string) {
    const i = snap.bag.indexOf(id);
    if (i === -1) return;
    const bag = [...snap.bag];
    bag.splice(i, 1);
    set({ bag });
  },
};

export function useCanvas(): Snapshot {
  return useSyncExternalStore(canvasStore.subscribe, canvasStore.getSnapshot, canvasStore.getSnapshot);
}
