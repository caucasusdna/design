// Checks on tokens.css: the light theme is declared identically in both places, every haplogroup
// has a colour in both themes, haplogroup and logo text keep 4.5:1 contrast on the reference
// backgrounds, and the generated docs are up to date. Each site still checks its own panels.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PALETTE_PATH, REFERENCE_PATH, renderPalette, renderReference } from '../scripts/docs.ts';
import { BRAND, GROUPS, REFERENCE_BG, contrast, readTokens, resolve } from '../scripts/tokens.ts';

const tokens = readTokens();

function assertContrast(theme: 'dark' | 'light', name: string): void {
	const fg = resolve(tokens, theme, name);
	for (const bg of REFERENCE_BG[theme]) {
		const ratio = contrast(fg, bg);
		assert.ok(ratio >= 4.5, `${theme} ${name} ${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
	}
}

test('the system light scheme and data-theme="light" declare the same values', () => {
	assert.deepEqual(tokens.lightBySystem, tokens.light);
});

test('every brand colour and haplogroup colour resolves to #rrggbb in both themes', () => {
	for (const n of [...BRAND, ...GROUPS.map((g) => `--c-${g}`)])
		for (const theme of ['dark', 'light'] as const) assert.match(resolve(tokens, theme, n), /^#[0-9a-f]{6}$/i, `${theme} ${n}`);
});

test('the reference backgrounds match the brand palette', () => {
	assert.deepEqual(REFERENCE_BG.dark, [resolve(tokens, 'dark', '--night'), resolve(tokens, 'dark', '--pine')]);
});

test('haplogroup colours keep 4.5:1 on the reference backgrounds', () => {
	for (const g of GROUPS) for (const theme of ['dark', 'light'] as const) assertContrast(theme, `--c-${g}`);
});

test('logo text colour keeps 4.5:1 on the reference backgrounds', () => {
	for (const theme of ['dark', 'light'] as const) assertContrast(theme, '--logo-ink');
});

test('docs/palette.svg and docs/tokens.md are up to date (run npm run docs)', () => {
	assert.equal(readFileSync(PALETTE_PATH, 'utf8'), renderPalette(tokens));
	assert.equal(readFileSync(REFERENCE_PATH, 'utf8'), renderReference(tokens));
});
