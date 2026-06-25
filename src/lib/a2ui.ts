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

import { searchProducts, gradientThumb, type Product } from "./products";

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

/**
 * The "agent" turns a search result into an A2UI spec.
 * This is exactly what a remote A2A agent would emit as JSON.
 */
export function buildProductGridSpec(query: string): { spec: A2uiSpec; count: number; category: string | null } {
  const { products, category } = searchProducts(query);

  const components: Record<string, A2uiComponent> = {};
  const cardIds: string[] = [];

  products.forEach((p: Product, i: number) => {
    const id = `card-${i}`;
    cardIds.push(id);
    components[id] = {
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
  });

  const heading = category
    ? `${products.length} ${labelFor(category)} for “${query}”`
    : `Results for “${query}”`;

  components["heading"] = { component: "Text", properties: { text: heading, variant: "heading" } };
  components["grid"] = { component: "Grid", children: cardIds };
  components["root"] = { component: "Stack", children: ["heading", "grid"] };

  return {
    spec: { version: "0.9", root: "root", components },
    count: products.length,
    category,
  };
}

function labelFor(category: string): string {
  const map: Record<string, string> = {
    shirt: "shirts", tshirt: "t-shirts", jeans: "jeans", dress: "dresses",
    jacket: "jackets", hoodie: "hoodies", shoes: "pairs",
  };
  return map[category] ?? "items";
}
