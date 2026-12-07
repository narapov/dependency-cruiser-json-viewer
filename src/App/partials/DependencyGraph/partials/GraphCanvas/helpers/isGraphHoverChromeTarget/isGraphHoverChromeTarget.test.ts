// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { isGraphHoverChromeTarget } from './isGraphHoverChromeTarget';

describe('isGraphHoverChromeTarget', () => {
  it('returns false for null and non-elements', () => {
    expect(isGraphHoverChromeTarget(null)).toBe(false);
    expect(isGraphHoverChromeTarget(document.createTextNode('x'))).toBe(false);
  });

  it('detects minimap, controls, panel, attribution, and loader', () => {
    document.body.innerHTML = `
      <div class="react-flow__minimap"><button id="mini">m</button></div>
      <div class="react-flow__controls"><button id="zoom">z</button></div>
      <div class="react-flow__panel"><span id="panel">p</span></div>
      <div class="react-flow__attribution"><a id="attr">a</a></div>
      <div data-graph-loader><span id="loader">l</span></div>
      <div class="react-flow__pane"><div id="pane">pane</div></div>
    `;

    expect(isGraphHoverChromeTarget(document.getElementById('mini'))).toBe(true);
    expect(isGraphHoverChromeTarget(document.getElementById('zoom'))).toBe(true);
    expect(isGraphHoverChromeTarget(document.getElementById('panel'))).toBe(true);
    expect(isGraphHoverChromeTarget(document.getElementById('attr'))).toBe(true);
    expect(isGraphHoverChromeTarget(document.getElementById('loader'))).toBe(true);
    expect(isGraphHoverChromeTarget(document.getElementById('pane'))).toBe(false);
  });
});
