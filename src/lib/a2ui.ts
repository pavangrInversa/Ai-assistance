// ─────────────────────────────────────────────────────────────────────────────
// A2UI (Agent-to-UI) — a minimal, faithful take on Google's A2UI format.
//
// Idea: the agent does NOT send HTML or code. It sends DATA describing a UI as a
// *flat list of components referenced by id*. The client renders it using its own
// trusted "catalog" of components (see components/a2ui/catalog.tsx).
//
//   "safe like data, but expressive like code"
//
// Real spec ref: https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/
// We implement a small, readable subset: a root id + a map of components.
// ─────────────────────────────────────────────────────────────────────────────

import {
  searchProducts,
  gradientThumb,
  getProduct,
  productDescription,
  sizesFor,
  type Product,
} from "./products";

export type A2uiComponent = {
  /** Component name the client must have in its catalog (Grid, ProductCard, Text...). */
  component: string;
  /** Static props for this node. */
  properties?: Record<string, unknown>;
  /** Child component ids, resolved against the components map. */
  children?: string[];
};

export type A2uiSpec = {
  version: string;
  /** Id of the top-level component to start rendering from. */
  root: string;
  /** Flat map: id -> component. Mirrors A2UI's id-referenced component list. */
  components: Record<string, A2uiComponent>;
};

// Component names the host's catalog knows how to render. A spec referencing
// anything outside this set is rejected by validateA2uiSpec (safe-by-default).
export const A2UI_CATALOG_COMPONENTS = ["Stack", "Grid", "Text", "ProductCard", "ProductDetail"] as const;

/** Count the ProductCard nodes in a spec (used for "N matches"). */
export function countCards(spec: A2uiSpec): number {
  return Object.values(spec.components).filter((c) => c.component === "ProductCard").length;
}

/**
 * Validate an agent-supplied A2UI spec before rendering it. Use this on the
 * backend (to self-check output) AND on the client (to reject bad/unsafe specs).
 */
export function validateA2uiSpec(spec: unknown): { ok: true } | { ok: false; error: string } {
  if (!spec || typeof spec !== "object") return { ok: false, error: "spec must be an object" };
  const s = spec as Partial<A2uiSpec>;
  if (typeof s.root !== "string") return { ok: false, error: "missing string `root`" };
  if (!s.components || typeof s.components !== "object") return { ok: false, error: "missing `components` map" };
  if (!s.components[s.root]) return { ok: false, error: `root "${s.root}" not found in components` };
  const allowed = new Set<string>(A2UI_CATALOG_COMPONENTS);
  for (const [id, node] of Object.entries(s.components)) {
    if (!node || typeof node.component !== "string") return { ok: false, error: `component "${id}" missing name` };
    if (!allowed.has(node.component)) return { ok: false, error: `component "${id}" uses unknown type "${node.component}"` };
    for (const child of node.children ?? []) {
      if (!s.components[child]) return { ok: false, error: `"${id}" references missing child "${child}"` };
    }
  }
  return { ok: true };
}

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating";

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const copy = [...products];
  switch (sort) {
    case "price-asc": return copy.sort((a, b) => a.price - b.price);
    case "price-desc": return copy.sort((a, b) => b.price - a.price);
    case "rating": return copy.sort((a, b) => b.rating - a.rating);
    default: return copy;
  }
}

function cardNode(p: Product): A2uiComponent {
  return {
    component: "ProductCard",
    properties: {
      id: p.id,
      title: p.title,
      brand: p.brand,
      price: p.price,
      oldPrice: p.oldPrice ?? null,
      rating: p.rating,
      reviews: p.reviews,
      tag: p.tag ?? null,
      colors: p.colors,
      image: p.image,
      fallback: gradientThumb(p),
    },
  };
}

/** Core: turn any list of products into a Grid A2UI spec. */
export function buildGridSpec(products: Product[]): A2uiSpec {
  const components: Record<string, A2uiComponent> = {};
  const cardIds: string[] = [];
  products.forEach((p, i) => {
    const id = `card-${i}`;
    cardIds.push(id);
    components[id] = cardNode(p);
  });
  components["grid"] = { component: "Grid", children: cardIds };
  components["root"] = { component: "Stack", children: ["grid"] };
  return { version: "0.9", root: "root", components };
}

/** Build a grid from explicit product ids (used by Saved/Bag tabs). */
export function buildGridSpecFromIds(ids: string[]): A2uiSpec {
  const products = ids.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
  return buildGridSpec(products);
}

/**
 * The "agent" turns a search result into an A2UI spec.
 * This is exactly what a remote A2A agent would emit as JSON.
 */
export function buildProductGridSpec(
  query: string,
  sort: SortKey = "relevance",
): { spec: A2uiSpec; count: number; category: string | null } {
  const { products, category } = searchProducts(query);
  const sorted = sortProducts(products, sort);
  return { spec: buildGridSpec(sorted), count: sorted.length, category };
}

/**
 * The agent emits a different A2UI spec for a single product's detail view.
 * Same idea: just data describing a `ProductDetail` from the trusted catalog.
 */
export function buildProductDetailSpec(productId: string): A2uiSpec | null {
  const p = getProduct(productId);
  if (!p) return null;

  const components: Record<string, A2uiComponent> = {
    detail: {
      component: "ProductDetail",
      properties: {
        id: p.id,
        title: p.title,
        brand: p.brand,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        rating: p.rating,
        reviews: p.reviews,
        tag: p.tag ?? null,
        colors: p.colors,
        image: p.image,
        fallback: gradientThumb(p),
        description: productDescription(p),
        sizes: sizesFor(p),
      },
    },
    root: { component: "Stack", children: ["detail"] },
  };

  return { version: "0.9", root: "root", components };
}
