// The client's TRUSTED catalog of components that A2UI specs are allowed to use.
// The agent can only reference these names — it can never inject arbitrary code.
import { motion } from "framer-motion";
import { Star, ShoppingBag, Heart } from "lucide-react";
import { useState } from "react";
import type { A2uiComponent } from "../../lib/a2ui";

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
  const variant = node.properties?.variant;
  if (variant === "heading") return <h3 className="a2ui-heading">{text}</h3>;
  return <p className="a2ui-text">{text}</p>;
}

// ── ProductCard ───────────────────────────────────────────────────────────────
function ProductCard({ node }: Props) {
  const p = node.properties ?? {};
  const colors = (p.colors as string[]) ?? ["#ddd"];
  // Use the on-brand gradient tile by default (always relevant + always loads).
  const [src, setSrc] = useState(String(p.fallback ?? p.image));
  const [liked, setLiked] = useState(false);

  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
    >
      <div className="card-media">
        <img
          src={src}
          alt={String(p.title)}
          loading="lazy"
          onError={() => p.fallback && setSrc(String(p.fallback))}
        />
        {p.tag ? <span className="card-tag">{String(p.tag)}</span> : null}
        <button
          className={`card-like ${liked ? "is-liked" : ""}`}
          aria-label="Save"
          onClick={() => setLiked((v) => !v)}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-brand">{String(p.brand)}</div>
        <div className="card-title">{String(p.title)}</div>

        <div className="card-meta">
          <span className="card-rating">
            <Star size={13} fill="currentColor" />
            {Number(p.rating).toFixed(1)}
          </span>
          <span className="card-reviews">({Number(p.reviews).toLocaleString()})</span>
          <span className="card-swatches">
            {colors.slice(0, 3).map((c, i) => (
              <span key={i} className="swatch" style={{ background: c }} />
            ))}
          </span>
        </div>

        <div className="card-footer">
          <div className="card-price">
            <span className="price-now">${Number(p.price)}</span>
            {p.oldPrice ? <span className="price-old">${Number(p.oldPrice)}</span> : null}
          </div>
          <button className="card-cta">
            <ShoppingBag size={15} />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}

// Registry: A2UI component name -> React component.
export const CATALOG: Record<string, (props: Props) => React.ReactNode> = {
  Stack,
  Grid,
  Text,
  ProductCard,
};
