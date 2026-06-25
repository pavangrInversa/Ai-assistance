// Walks an A2UI spec from its root and renders each node using the trusted CATALOG.
// Unknown component names are skipped (safe-by-default). Host actions (open detail,
// add to bag, save…) are passed down via context so catalog components stay decoupled.
import type { A2uiSpec } from "../../lib/a2ui";
import { CATALOG, A2uiActions, type A2uiActionsValue } from "./catalog";

export function A2uiRenderer({ spec, actions }: { spec: A2uiSpec; actions?: A2uiActionsValue }) {
  return (
    <A2uiActions.Provider value={actions ?? {}}>
      <RenderNode spec={spec} id={spec.root} />
    </A2uiActions.Provider>
  );
}

function RenderNode({ spec, id }: { spec: A2uiSpec; id: string }) {
  const node = spec.components[id];
  if (!node) return null;

  const Component = CATALOG[node.component];
  if (!Component) {
    if (import.meta.env.DEV) console.warn(`A2UI: unknown component "${node.component}"`);
    return null;
  }

  const renderChildren = () => (
    <>
      {(node.children ?? []).map((childId) => (
        <RenderNode key={childId} spec={spec} id={childId} />
      ))}
    </>
  );

  return <>{Component({ node, renderChildren })}</>;
}
