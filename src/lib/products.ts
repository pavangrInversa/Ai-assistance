// A tiny in-memory "shop database". In a real app this would be an API call.
// Each product is what our agent will turn into an A2UI card.

export type Product = {
  id: string;
  title: string;
  brand: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  category: string; // shirt | tshirt | jeans | dress | shoes | jacket | hoodie
  colors: string[]; // hex colors for the swatch + gradient
  tag?: string; // "Bestseller", "New", "-30%"
  image: string; // remote image (falls back to a generated gradient if offline)
};

// Deterministic, always-renders thumbnail: a soft gradient using the product's colors.
export function gradientThumb(p: Pick<Product, "colors" | "category">): string {
  const [a, b = a] = p.colors;
  const glyph = CATEGORY_GLYPH[p.category] ?? "👕";
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='400' height='500'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stop-color='${a}'/>
          <stop offset='1' stop-color='${b}'/>
        </linearGradient>
        <radialGradient id='h' cx='32%' cy='26%' r='75%'>
          <stop offset='0' stop-color='#ffffff' stop-opacity='0.35'/>
          <stop offset='1' stop-color='#ffffff' stop-opacity='0'/>
        </radialGradient>
      </defs>
      <rect width='400' height='500' fill='url(#g)'/>
      <rect width='400' height='500' fill='url(#h)'/>
      <text x='50%' y='50%' font-size='150' text-anchor='middle' dominant-baseline='central'
        opacity='0.92' style='filter:drop-shadow(0 6px 16px rgba(0,0,0,0.18))'>${glyph}</text>
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

const CATEGORY_GLYPH: Record<string, string> = {
  shirt: "👔",
  tshirt: "👕",
  jeans: "👖",
  dress: "👗",
  shoes: "👟",
  jacket: "🧥",
  hoodie: "🧥",
};

// Real photos when online; gradient fallback (set on <img onError>) when offline.
const img = (seed: string) => `https://picsum.photos/seed/${seed}/400/500`;

export const PRODUCTS: Product[] = [
  { id: "sh1", title: "Oxford Classic Shirt", brand: "Norden", category: "shirt", price: 49, oldPrice: 69, rating: 4.7, reviews: 1280, colors: ["#cfd9e6", "#9bb0cc"], tag: "Bestseller", image: img("oxford-shirt") },
  { id: "sh2", title: "Linen Summer Shirt", brand: "Coastline", category: "shirt", price: 55, rating: 4.5, reviews: 642, colors: ["#f3e9d8", "#e6d3a3"], tag: "New", image: img("linen-shirt") },
  { id: "sh3", title: "Flannel Check Shirt", brand: "Timber", category: "shirt", price: 42, oldPrice: 60, rating: 4.6, reviews: 980, colors: ["#b34a4a", "#5c2b2b"], tag: "-30%", image: img("flannel-shirt") },
  { id: "sh4", title: "Slim Fit Dress Shirt", brand: "Maison", category: "shirt", price: 65, rating: 4.8, reviews: 2100, colors: ["#ffffff", "#d8dee9"], image: img("dress-shirt") },

  { id: "ts1", title: "Essential Cotton Tee", brand: "Basics Co.", category: "tshirt", price: 19, rating: 4.4, reviews: 5400, colors: ["#2b2b2b", "#000000"], tag: "Bestseller", image: img("cotton-tee") },
  { id: "ts2", title: "Heavyweight Boxy Tee", brand: "Format", category: "tshirt", price: 28, rating: 4.6, reviews: 870, colors: ["#e8e8e8", "#bcbcbc"], tag: "New", image: img("boxy-tee") },

  { id: "jn1", title: "Slim Tapered Jeans", brand: "Indigo Lab", category: "jeans", price: 72, oldPrice: 95, rating: 4.5, reviews: 1530, colors: ["#3b5a78", "#1f3043"], tag: "-24%", image: img("slim-jeans") },
  { id: "jn2", title: "Relaxed Straight Jeans", brand: "Indigo Lab", category: "jeans", price: 79, rating: 4.7, reviews: 990, colors: ["#6b7f93", "#3b5a78"], image: img("straight-jeans") },

  { id: "dr1", title: "Wrap Midi Dress", brand: "Fleur", category: "dress", price: 89, rating: 4.8, reviews: 760, colors: ["#c25b7c", "#7a2f4c"], tag: "New", image: img("wrap-dress") },
  { id: "dr2", title: "Floral Summer Dress", brand: "Fleur", category: "dress", price: 64, oldPrice: 84, rating: 4.6, reviews: 1340, colors: ["#e58aa0", "#b85c86"], tag: "-24%", image: img("floral-dress") },

  { id: "jk1", title: "Quilted Bomber Jacket", brand: "Atlas", category: "jacket", price: 120, rating: 4.7, reviews: 540, colors: ["#3a3f47", "#1c1f24"], tag: "Bestseller", image: img("bomber-jacket") },
  { id: "hd1", title: "Heavy Fleece Hoodie", brand: "Format", category: "hoodie", price: 58, oldPrice: 72, rating: 4.6, reviews: 2230, colors: ["#7b8a76", "#4d5949"], tag: "-20%", image: img("fleece-hoodie") },

  { id: "shoe1", title: "Retro Court Sneakers", brand: "Stride", category: "shoes", price: 95, rating: 4.6, reviews: 3100, colors: ["#f2f2f2", "#cccccc"], tag: "Bestseller", image: img("court-sneakers") },
  { id: "shoe2", title: "Trail Running Shoes", brand: "Stride", category: "shoes", price: 110, rating: 4.5, reviews: 880, colors: ["#d4732b", "#8c4418"], tag: "New", image: img("trail-shoes") },

  // ── extra depth so every category has a full, coherent grid ──
  { id: "ts3", title: "Striped Crew Tee", brand: "Coastline", category: "tshirt", price: 24, rating: 4.5, reviews: 1190, colors: ["#3d6ea5", "#ffffff"], image: img("striped-tee") },
  { id: "ts4", title: "Pocket V-Neck Tee", brand: "Basics Co.", category: "tshirt", price: 22, oldPrice: 30, rating: 4.3, reviews: 760, colors: ["#7a8b74", "#4f5c4a"], tag: "-26%", image: img("vneck-tee") },

  { id: "jn3", title: "High-Rise Skinny Jeans", brand: "Indigo Lab", category: "jeans", price: 75, rating: 4.6, reviews: 1420, colors: ["#2c3e50", "#16212c"], tag: "Bestseller", image: img("skinny-jeans") },
  { id: "jn4", title: "Vintage Wash Jeans", brand: "Format", category: "jeans", price: 88, oldPrice: 110, rating: 4.7, reviews: 640, colors: ["#8aa0b5", "#5a7086"], tag: "-20%", image: img("vintage-jeans") },

  { id: "dr3", title: "Pleated Maxi Dress", brand: "Fleur", category: "dress", price: 98, rating: 4.7, reviews: 520, colors: ["#5b7c8d", "#2f4750"], tag: "Bestseller", image: img("maxi-dress") },
  { id: "dr4", title: "Linen Shirt Dress", brand: "Coastline", category: "dress", price: 72, oldPrice: 92, rating: 4.5, reviews: 880, colors: ["#e6d3a3", "#c9ab63"], tag: "-22%", image: img("shirt-dress") },

  { id: "jk2", title: "Denim Trucker Jacket", brand: "Indigo Lab", category: "jacket", price: 98, rating: 4.6, reviews: 1340, colors: ["#5a7d99", "#34495e"], tag: "Bestseller", image: img("denim-jacket") },
  { id: "jk3", title: "Wool Overcoat", brand: "Maison", category: "jacket", price: 189, oldPrice: 240, rating: 4.8, reviews: 410, colors: ["#5c5048", "#332c27"], tag: "-21%", image: img("wool-coat") },
  { id: "jk4", title: "Lightweight Windbreaker", brand: "Atlas", category: "jacket", price: 84, rating: 4.4, reviews: 690, colors: ["#3d8f7a", "#1f5346"], tag: "New", image: img("windbreaker") },

  { id: "hd2", title: "Zip-Up Hoodie", brand: "Atlas", category: "hoodie", price: 64, rating: 4.5, reviews: 1510, colors: ["#3a3f47", "#1c1f24"], tag: "Bestseller", image: img("zip-hoodie") },
  { id: "hd3", title: "Oversized Pullover Hoodie", brand: "Format", category: "hoodie", price: 70, oldPrice: 88, rating: 4.7, reviews: 980, colors: ["#caa6c4", "#8a6486"], tag: "-20%", image: img("oversized-hoodie") },
  { id: "hd4", title: "Cropped Fleece Hoodie", brand: "Coastline", category: "hoodie", price: 52, rating: 4.4, reviews: 430, colors: ["#e58aa0", "#b85c86"], tag: "New", image: img("cropped-hoodie") },

  { id: "shoe3", title: "Classic Leather Loafers", brand: "Maison", category: "shoes", price: 130, rating: 4.7, reviews: 720, colors: ["#5c3a21", "#3a2414"], tag: "Bestseller", image: img("leather-loafers") },
  { id: "shoe4", title: "Canvas Slip-Ons", brand: "Stride", category: "shoes", price: 60, oldPrice: 78, rating: 4.3, reviews: 1260, colors: ["#2b2b2b", "#000000"], tag: "-23%", image: img("slip-ons") },
];

// Map free-text search to product categories so the agent can "understand" queries.
const SYNONYMS: Record<string, string> = {
  shirt: "shirt", shirts: "shirt", oxford: "shirt", formal: "shirt",
  tshirt: "tshirt", "t-shirt": "tshirt", "t shirt": "tshirt", tee: "tshirt", tees: "tshirt", tshirts: "tshirt",
  jeans: "jeans", denim: "jeans", pants: "jeans", trousers: "jeans",
  dress: "dress", dresses: "dress", gown: "dress",
  jacket: "jacket", jackets: "jacket", bomber: "jacket", coat: "jacket",
  hoodie: "hoodie", hoodies: "hoodie", sweatshirt: "hoodie",
  shoes: "shoes", shoe: "shoes", sneakers: "shoes", sneaker: "shoes", footwear: "shoes", trainers: "shoes",
};

export function getProduct(id: string): Product | null {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

const DESCRIPTIONS: Record<string, string> = {
  shirt: "A wardrobe staple cut for everyday wear — breathable fabric, a clean collar, and a tailored fit that works from desk to dinner.",
  tshirt: "Soft, pre-shrunk cotton with a comfortable everyday fit. The kind of tee you reach for on repeat.",
  jeans: "Premium stretch denim that holds its shape all day, with a flattering rise and a timeless wash.",
  dress: "An effortless silhouette in a fluid, comfortable fabric — easy to dress up or down for any occasion.",
  jacket: "A layer that does the heavy lifting: warm, structured, and finished with hard-wearing details.",
  hoodie: "Heavyweight brushed fleece with a cozy lined hood — relaxed, durable, and impossibly soft.",
  shoes: "Cushioned, supportive, and built to go the distance, with a grippy outsole and a versatile profile.",
};

export function productDescription(p: Product): string {
  return DESCRIPTIONS[p.category] ?? "A great pick from the StyleHub collection.";
}

export function sizesFor(p: Product): string[] {
  return p.category === "shoes" ? ["7", "8", "9", "10", "11", "12"] : ["XS", "S", "M", "L", "XL"];
}

export type SearchHit = { query: string; category: string | null; products: Product[] };

export function searchProducts(rawQuery: string): SearchHit {
  const q = rawQuery.toLowerCase();
  let category: string | null = null;
  for (const [word, cat] of Object.entries(SYNONYMS)) {
    if (q.includes(word)) { category = cat; break; }
  }
  // Only ever return items that actually match the category — never pad with
  // unrelated products (that's what made "dresses" show a shirt).
  const products = category ? PRODUCTS.filter((p) => p.category === category) : [];
  return { query: rawQuery, category, products };
}
