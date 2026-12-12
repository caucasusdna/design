// Checks on tokens.css: the light theme is declared identically in both places, every haplogroup
// has a colour in both themes, and haplogroup text keeps 4.5:1 contrast on the reference
// backgrounds. Each site still checks the colours against its own panels.
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Custom properties declared directly in the first block whose selector matches. */
function block(selector) {
	const start = css.indexOf(`${selector} {`);
	assert.notEqual(start, -1, `missing block ${selector}`);
	const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
	return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const dark = block(':root');
const light = block(":root[data-theme='light']");
const lightBySystem = block(":root:not([data-theme='dark'])");
const resolve = (vars, v) => (v.startsWith('var(') ? resolve(vars, dark[v.slice(4, -1)] ?? vars[v.slice(4, -1)]) : v);

function luminance(hex) {
	const [r, g, b] = [1, 3, 5]
		.map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
};

const GROUPS = ['E', 'G', 'I', 'J', 'R', 'X'];
/** Reference backgrounds: the brand's darkest colours, and the circassiandna.com light paper. */
const DARK_BG = [dark['--night'], dark['--pine']];
const LIGHT_BG = ['#f3efe7', '#faf8f3'];

test('the system light scheme and data-theme="light" declare the same values', () => {
	assert.deepEqual(lightBySystem, light);
});

test('every haplogroup has a colour in both themes', () => {
	for (const g of GROUPS) {
		assert.ok(dark[`--c-${g}`], `dark --c-${g}`);
		assert.ok(light[`--c-${g}`], `light --c-${g}`);
	}
});

test('haplogroup colours keep 4.5:1 on the reference backgrounds', () => {
	for (const g of GROUPS) {
		const d = resolve(dark, dark[`--c-${g}`]);
		const l = resolve(light, light[`--c-${g}`]);
		for (const bg of DARK_BG) assert.ok(contrast(d, bg) >= 4.5, `dark ${g} ${d} on ${bg}: ${contrast(d, bg).toFixed(2)}`);
		for (const bg of LIGHT_BG) assert.ok(contrast(l, bg) >= 4.5, `light ${g} ${l} on ${bg}: ${contrast(l, bg).toFixed(2)}`);
	}
});

test('logo text colour keeps 4.5:1 on the reference backgrounds', () => {
	const d = resolve(dark, dark['--logo-ink']);
	const l = resolve(light, light['--logo-ink']);
	for (const bg of DARK_BG) assert.ok(contrast(d, bg) >= 4.5, `dark logo ink on ${bg}`);
	for (const bg of LIGHT_BG) assert.ok(contrast(l, bg) >= 4.5, `light logo ink on ${bg}`);
});
