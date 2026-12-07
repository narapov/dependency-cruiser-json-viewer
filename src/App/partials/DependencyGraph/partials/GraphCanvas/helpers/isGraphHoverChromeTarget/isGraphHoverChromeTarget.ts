/** Selectors for graph chrome that must not drive hover-path hit-testing. */
export const GRAPH_HOVER_CHROME_SELECTOR = [
  '.react-flow__minimap',
  '.react-flow__controls',
  '.react-flow__panel',
  '.react-flow__attribution',
  '[data-graph-loader]',
].join(', ');

/** Whether the event target sits inside MiniMap, Controls, Panels, attribution, or the graph loader. */
export function isGraphHoverChromeTarget(target: EventTarget | null): boolean {
  return target instanceof Element && !!target.closest(GRAPH_HOVER_CHROME_SELECTOR);
}
