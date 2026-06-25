// The right-hand interactive canvas (Mindtrip-style): a tabbed panel that shows
// the agent's A2UI results, a wishlist, and the shopping bag. Everything here is
// driven by canvasStore — the chat writes results into it, the canvas reads them.
import { LayoutGrid, Heart, ShoppingBag, SlidersHorizontal, Sparkles, Trash2, X } from "lucide-react";
import { canvasStore, useCanvas } from "../lib/canvasStore";
import { buildGridSpecFromIds, type SortKey } from "../lib/a2ui";
import { getProduct, gradientThumb } from "../lib/products";
import { A2uiRenderer } from "./a2ui/A2uiRenderer";
import type { A2uiActionsValue } from "./a2ui/catalog";

const QUICK = [
  { label: "Shirts", q: "shirts" },
  { label: "T-shirts", q: "t-shirts" },
  { label: "Jeans", q: "jeans" },
  { label: "Dresses", q: "dresses" },
  { label: "Jackets", q: "jackets" },
  { label: "Shoes", q: "shoes" },
];

const SORTS: { key: SortKey; label: string }[] = [
  { key: "relevance", label: "Recommended" },
  { key: "price-asc", label: "Price: Low → High" },
  { key: "price-desc", label: "Price: High → Low" },
  { key: "rating", label: "Top rated" },
];

// Actions handed to every A2UI render in the canvas.
const canvasActions: A2uiActionsValue = {
  onSelectProduct: (id) => canvasStore.showDetail(id),
  onAddToBag: (id) => canvasStore.addToBag(id),
  onToggleSave: (id) => canvasStore.toggleSave(id),
  onBack: () => canvasStore.back(),
  isSaved: (id) => canvasStore.isSaved(id),
};

export function Canvas() {
  const { tab, results, saved, bag, sort } = useCanvas();

  return (
    <div className="canvas">
      <header className="canvas-head">
        <div className="canvas-brand">
          <Sparkles size={16} className="canvas-brand-icon" />
          <span>StyleHub Canvas</span>
        </div>
        <nav className="canvas-tabs">
          <TabBtn active={tab === "results"} onClick={() => canvasStore.setTab("results")} icon={<LayoutGrid size={15} />} label="Results" />
          <TabBtn active={tab === "saved"} onClick={() => canvasStore.setTab("saved")} icon={<Heart size={15} />} label="Saved" count={saved.length} />
          <TabBtn active={tab === "bag"} onClick={() => canvasStore.setTab("bag")} icon={<ShoppingBag size={15} />} label="Bag" count={bag.length} />
        </nav>
        <button className="canvas-close" aria-label="Close panel" onClick={() => canvasStore.closeCanvas()}>
          <X size={18} />
        </button>
      </header>

      <div className="canvas-body">
        {tab === "results" && <ResultsTab results={results} sort={sort} />}
        {tab === "saved" && <SavedTab saved={saved} />}
        {tab === "bag" && <BagTab bag={bag} />}
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, label, count }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count?: number }) {
  return (
    <button className={`canvas-tab ${active ? "is-active" : ""}`} onClick={onClick}>
      {icon}
      <span>{label}</span>
      {count ? <span className="canvas-tab-count">{count}</span> : null}
    </button>
  );
}

function ResultsTab({ results, sort }: { results: ReturnType<typeof useCanvas>["results"]; sort: SortKey }) {
  if (results.kind === "empty") {
    return (
      <EmptyState
        icon={<LayoutGrid size={26} />}
        title="Your results appear here"
        text="Ask the stylist on the left — try “show me shirts”, “summer dresses”, or pick a category below."
        quick
      />
    );
  }

  if (results.kind === "detail") {
    return <div className="canvas-scroll"><A2uiRenderer spec={results.spec} actions={canvasActions} /></div>;
  }

  // grid
  return (
    <div className="canvas-scroll">
      <div className="filter-bar">
        <div className="quick-chips">
          {QUICK.map((c) => (
            <button
              key={c.q}
              className={`quick-chip ${results.query?.toLowerCase().includes(c.q.split("-")[0]) ? "is-active" : ""}`}
              onClick={() => canvasStore.showGrid(c.q)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="sort-select">
          <SlidersHorizontal size={14} />
          <select value={sort} onChange={(e) => canvasStore.setSort(e.target.value as SortKey)}>
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
      </div>
      <div className="results-meta">{results.subtitle}</div>
      <A2uiRenderer spec={results.spec} actions={canvasActions} />
    </div>
  );
}

function SavedTab({ saved }: { saved: string[] }) {
  if (saved.length === 0) {
    return (
      <EmptyState
        icon={<Heart size={26} />}
        title="No saved items yet"
        text="Tap the heart on any product to keep it here for later."
      />
    );
  }
  return (
    <div className="canvas-scroll">
      <div className="results-meta">{saved.length} saved item{saved.length > 1 ? "s" : ""}</div>
      <A2uiRenderer spec={buildGridSpecFromIds(saved)} actions={canvasActions} />
    </div>
  );
}

function BagTab({ bag }: { bag: string[] }) {
  if (bag.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag size={26} />}
        title="Your bag is empty"
        text="Add items from the results to see them here with a running total."
      />
    );
  }

  const items = bag.map((id) => getProduct(id)).filter(Boolean);
  const subtotal = items.reduce((s, p) => s + (p?.price ?? 0), 0);
  const shipping = subtotal >= 75 ? 0 : 6;

  return (
    <div className="canvas-scroll">
      <div className="results-meta">{bag.length} item{bag.length > 1 ? "s" : ""} in your bag</div>
      <ul className="bag-list">
        {items.map((p, i) => p && (
          <li className="bag-item" key={`${p.id}-${i}`}>
            <img className="bag-thumb" src={gradientThumb(p)} alt={p.title} />
            <div className="bag-info">
              <div className="card-brand">{p.brand}</div>
              <div className="bag-name">{p.title}</div>
            </div>
            <div className="bag-price">${p.price}</div>
            <button className="bag-remove" aria-label="Remove" onClick={() => canvasStore.removeFromBag(p.id)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>

      <div className="bag-summary">
        <div className="bag-row"><span>Subtotal</span><span>${subtotal}</span></div>
        <div className="bag-row"><span>Shipping</span><span>{shipping === 0 ? "Free" : `$${shipping}`}</span></div>
        <div className="bag-row bag-total"><span>Total</span><span>${subtotal + shipping}</span></div>
        <button className="btn-primary btn-checkout">Checkout</button>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, text, quick }: { icon: React.ReactNode; title: string; text: string; quick?: boolean }) {
  return (
    <div className="canvas-empty">
      <div className="canvas-empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {quick && (
        <div className="quick-chips center">
          {QUICK.map((c) => (
            <button key={c.q} className="quick-chip" onClick={() => canvasStore.showGrid(c.q)}>{c.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
