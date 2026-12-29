// @ts-expect-error TypeScript has no types for a stylesheet loaded as text
import source from '../../styles/themes.scss' with { loader: 'text' };
import { themes } from './layout_types';

const scss: string = source;
const bases = ['seq-A', 'seq-C', 'seq-G', 'seq-T', 'seq-wildcard'];
const roles = ['canvas', 'surface', 'raised', 'text', 'text-muted', 'primary', 'on-primary',
               'secondary', 'on-secondary', 'accent', 'on-accent', ...bases];

function palette(selector: string): Record<string, string> {
  const start = scss.indexOf(selector);
  if (start < 0) return {};
  const block = scss.slice(start, scss.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(m => [m[1], m[2]]));
}

// WCAG 2 contrast ratio
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

describe('themes', () => {
  it('has exactly one block per theme name', () => {
    const blocks = [...scss.matchAll(/\[data-theme="(\w+)"\]/g)].map(m => m[1]);
    expect(blocks.sort()).toEqual([...themes].sort());
  });

  it.each(themes)('%s is complete and readable', theme => {
    const p = palette(`[data-theme="${theme}"]`);
    expect(Object.keys(p).sort()).toEqual([...roles].sort());

    const pairs = [
      ...bases.map(base => [base, 'canvas']),
      ...['canvas', 'surface', 'raised'].map(fill => ['text', fill]),
      ...['canvas', 'surface'].map(fill => ['text-muted', fill]),
      ...['primary', 'secondary', 'accent'].map(fill => [`on-${fill}`, fill]),
      ['primary', 'canvas'],
    ];
    const status = palette(`@mixin ${scss.includes(`[data-theme="${theme}"] {\n    @include dark`) ? 'dark' : 'light'}`);
    const unreadable = pairs.filter(([a, b]) => contrast(p[a], p[b]) < 4.5).map(pair => pair.join(' on '));
    for (const kind of ['info', 'warn', 'error', 'success']) {
      if (contrast(status[`status-${kind}`], p['surface']) < 4.5) unreadable.push(`${kind} on surface`);
      if (contrast(status[`status-${kind}`], status['on-status']) < 4.5) unreadable.push(`on-status on ${kind}`);
    }
    expect(unreadable).toEqual([]);
  });
});
