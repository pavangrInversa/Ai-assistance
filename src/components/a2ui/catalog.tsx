// The client's TRUSTED catalog of components that A2UI specs are allowed to use.
// The agent can only reference these names — it can never inject arbitrary code.
import { createContext, useContext, useState } from "react";
import { motion } from "framer-motion";
import { Star, ShoppingBag, Heart, ChevronLeft, Truck, RotateCcw } from "lucide-react";
import type { A2uiComponent } from "../../lib/a2ui";

// Host actions the catalog can call (provided by whoever renders the spec).
export type A2uiActionsValue = {
  onSelectProduct?: (id: string) => void;
  onAddToBag?: (id: string) => void;
  onToggleSave?: (id: string) => void;
  onBack?: () => void;
  isSaved?: (id: string) => boolean;
};
export const A2uiActions = createContext<A2uiActionsValue>({});
const useActions = () => useContext(A2uiActions);

type Props = { node: A2uiComponent; renderChildren: () => React.ReactNode };

// ── Layout primitives ────────────────────────────────────────────────────────
function Stack({ renderChildren }: Props) {
  return <div className="a2ui-stack">{renderChildren()}</div>;
}
function Grid({ renderChildren }: Props) {
  return <div className="a2ui-grid">{renderChildren()}</div>;
}
function Text({ node }: Props) {
  const text = String(node.properties?.text ?? "");
  if (node.properties?.variant === "heading") return <h3 className="a2ui-heading">{text}</h3>;
  return <p className="a2ui-text">{text}</p>;
}

// ── ProductCard ───────────────────────────────────────────────────────────────
function ProductCard({ node }: Props) {
  const p = node.properties ?? {};
  const id = String(p.id);
  const colors = (p.colors as string[]) ?? ["#ddd"];
  const [src, setSrc] = useState(String(p.fallback ?? p.image));
  const { onSelectProduct, onAddToBag, onToggleSave, isSaved } = useActions();
  const liked = isSaved?.(id) ?? false;

  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      onClick={() => onSelectProduct?.(id)}
      role="button"
      tabIndex={0}
    >
      <div className="card-media">
        <img src={src} alt={String(p.title)} loading="lazy" onError={() => p.image && setSrc(String(p.image))} />
        {p.tag ? <span className="card-tag">{String(p.tag)}</span> : null}
        <button
          className={`card-like ${liked ? "is-liked" : ""}`}
          aria-label="Save"
          onClick={(e) => { e.stopPropagation(); onToggleSave?.(id); }}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-brand">{String(p.brand)}</div>
        <div className="card-title">{String(p.title)}</div>
        <div className="card-meta">
          <span className="card-rating"><Star size={13} fill="currentColor" />{Number(p.rating).toFixed(1)}</span>
          <span className="card-reviews">({Number(p.reviews).toLocaleString()})</span>
          <span className="card-swatches">
            {colors.slice(0, 3).map((c, i) => <span key={i} className="swatch" style={{ background: c }} />)}
          </span>
        </div>
        <div className="card-footer">
          <div className="card-price">
            <span className="price-now">${Number(p.price)}</span>
            {p.oldPrice ? <span className="price-old">${Number(p.oldPrice)}</span> : null}
          </div>
          <button className="card-cta" onClick={(e) => { e.stopPropagation(); onAddToBag?.(id); }}>
            <ShoppingBag size={15} /> Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}

// ── ProductDetail (full in-canvas view) ────────────────────────────────────────
function ProductDetail({ node }: Props) {
  const p = node.properties ?? {};
  const id = String(p.id);
  const colors = (p.colors as string[]) ?? ["#ddd"];
  const sizes = (p.sizes as string[]) ?? [];
  const [src, setSrc] = useState(String(p.fallback ?? p.image));
  const [size, setSize] = useState<string | null>(null);
  const { onAddToBag, onToggleSave, onBack, isSaved } = useActions();
  const liked = isSaved?.(id) ?? false;

  return (
    <motion.div
      className="detail"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <button className="detail-back" onClick={() => onBack?.()}>
        <ChevronLeft size={16} /> Back to results
      </button>

      <div className="detail-grid">
        <div className="detail-media">
          <img src={src} alt={String(p.title)} onError={() => p.image && setSrc(String(p.image))} />
          {p.tag ? <span className="card-tag">{String(p.tag)}</span> : null}
        </div>

        <div className="detail-info">
          <div className="card-brand">{String(p.brand)}</div>
          <h2 className="detail-title">{String(p.title)}</h2>
          <div className="card-meta">
            <span className="card-rating"><Star size={14} fill="currentColor" />{Number(p.rating).toFixed(1)}</span>
            <span className="card-reviews">({Number(p.reviews).toLocaleString()} reviews)</span>
          </div>

          <div className="detail-price">
            <span className="price-now">${Number(p.price)}</span>
            {p.oldPrice ? <span className="price-old">${Number(p.oldPrice)}</span> : null}
          </div>

          <p className="detail-desc">{String(p.description ?? "")}</p>

          <div className="detail-row">
            <span className="detail-label">Color</span>
            <span className="card-swatches">
              {colors.map((c, i) => <span key={i} className="swatch swatch-lg" style={{ background: c }} />)}
            </span>
          </div>

          {sizes.length > 0 && (
            <div className="detail-row">
              <span className="detail-label">Size</span>
              <div className="size-picker">
                {sizes.map((s) => (
                  <button key={s} className={`size-pill ${size === s ? "is-active" : ""}`} onClick={() => setSize(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="detail-actions">
            <button className="btn-primary" onClick={() => onAddToBag?.(id)}>
              <ShoppingBag size={17} /> Add to bag
            </button>
            <button className={`btn-ghost ${liked ? "is-liked" : ""}`} onClick={() => onToggleSave?.(id)}>
              <Heart size={17} fill={liked ? "currentColor" : "none"} /> {liked ? "Saved" : "Save"}
            </button>
          </div>

          <div className="detail-perks">
            <span><Truck size={15} /> Free shipping over $75</span>
            <span><RotateCcw size={15} /> 30-day free returns</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Registry: A2UI component name -> React component.
export const CATALOG: Record<string, (props: Props) => React.ReactNode> = {
  Stack,
  Grid,
  Text,
  ProductCard,
  ProductDetail,
};
