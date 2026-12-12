/**
 * Builds docs/palette.svg and docs/tokens.md from tokens.css. Run with `npm run docs`;
 * the tests fail when the committed files are out of date.
 */
import { writeFileSync } from 'node:fs';
import { BRAND, GROUPS, REFERENCE_BG, contrast, luminance, readTokens, resolve } from './tokens.ts';
import type { Tokens } from './tokens.ts';

export const PALETTE_PATH = new URL('../docs/palette.svg', import.meta.url);
export const REFERENCE_PATH = new URL('../docs/tokens.md', import.meta.url);

const FONT = "Onest, system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";

/** Text colour that reads on a swatch: night on light colours, mist on dark ones. */
const inkOn = (t: Tokens, hex: string): string => (luminance(hex) > 0.3 ? resolve(t, 'dark', '--night') : resolve(t, 'dark', '--mist'));

/** The swatch image: haplogroup chips on both themes, then the brand palette. */
export function renderPalette(t: Tokens): string {
	const W = 800;
	const half = W / 2;
	const out: string[] = [];
	const themes = [
		{ theme: 'dark' as const, x: 0, bg: REFERENCE_BG.dark[0], label: 'Dark theme' },
		{ theme: 'light' as const, x: half, bg: REFERENCE_BG.light[0], label: 'Light theme' }
	];
	for (const { theme, x, bg, label } of themes) {
		const ink = resolve(t, theme, '--logo-ink');
		out.push(`<rect x="${x}" y="0" width="${half}" height="150" fill="${bg}"/>`);
		out.push(
			`<text x="${x + 24}" y="34" fill="${ink}" font-family="${FONT}" font-size="15" font-weight="600">${label}: haplogroups</text>`
		);
		GROUPS.forEach((g, i) => {
			const c = resolve(t, theme, `--c-${g}`);
			const cx = x + 24 + i * 58;
			out.push(`<rect x="${cx}" y="56" width="46" height="40" rx="8" fill="none" stroke="${c}" stroke-width="2"/>`);
			out.push(
				`<text x="${cx + 23}" y="83" fill="${c}" font-family="${MONO}" font-size="18" font-weight="700" text-anchor="middle">${g}</text>`
			);
			out.push(`<text x="${cx + 23}" y="120" fill="${c}" font-family="${MONO}" font-size="10" text-anchor="middle">${c}</text>`);
		});
	}
	const sw = W / BRAND.length;
	BRAND.forEach((name, i) => {
		const c = resolve(t, 'dark', name);
		const x = i * sw;
		const ink = inkOn(t, c);
		out.push(`<rect x="${x.toFixed(2)}" y="150" width="${sw.toFixed(2)}" height="110" fill="${c}"/>`);
		out.push(
			`<text x="${(x + 12).toFixed(2)}" y="226" fill="${ink}" font-family="${FONT}" font-size="12" font-weight="600">${name.slice(2)}</text>`
		);
		out.push(`<text x="${(x + 12).toFixed(2)}" y="244" fill="${ink}" font-family="${MONO}" font-size="10">${c}</text>`);
	});
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="260" viewBox="0 0 ${W} 260" role="img" aria-labelledby="title">`,
		'<title id="title">Haplogroup colours in the dark and light themes, and the brand palette</title>',
		...out.map((l) => `\t${l}`),
		'</svg>',
		''
	].join('\n');
}

const ratio = (fg: string, bg: string): string => `${contrast(fg, bg).toFixed(2)}:1`;

/** The token reference page. */
export function renderReference(t: Tokens): string {
	const lines: string[] = [
		'# Token reference',
		'',
		'Generated from `tokens.css` by `npm run docs`. Do not edit by hand.',
		'',
		'![Haplogroup colours in both themes, and the brand palette](palette.svg)',
		'',
		'## Brand palette',
		'',
		'| Token | Value |',
		'| --- | --- |',
		...BRAND.map((n) => `| \`${n}\` | \`${resolve(t, 'dark', n)}\` |`),
		'',
		'## Haplogroup colours',
		'',
		`Contrast is measured on the reference backgrounds: dark on \`${REFERENCE_BG.dark[0]}\` (night), light on \`${REFERENCE_BG.light[0]}\` (the circassiandna.com paper). Text needs at least 4.5:1.`,
		'',
		'| Group | Token | Dark | Contrast | Light | Contrast |',
		'| --- | --- | --- | --- | --- | --- |',
		...GROUPS.map((g) => {
			const n = `--c-${g}`;
			const d = resolve(t, 'dark', n);
			const l = resolve(t, 'light', n);
			return `| ${g === 'X' ? 'X (any other)' : g} | \`${n}\` | \`${d}\` | ${ratio(d, REFERENCE_BG.dark[0])} | \`${l}\` | ${ratio(l, REFERENCE_BG.light[0])} |`;
		}),
		'',
		'## Logo colours',
		'',
		'| Token | Dark | Light |',
		'| --- | --- | --- |',
		...['--logo-ink', '--logo-dna'].map((n) => `| \`${n}\` | \`${resolve(t, 'dark', n)}\` | \`${resolve(t, 'light', n)}\` |`),
		'',
		'## Fonts and layout',
		'',
		'| Token | Value |',
		'| --- | --- |',
		...['--sans', '--serif', '--mono', '--gut'].map((n) => `| \`${n}\` | \`${resolve(t, 'dark', n)}\` |`),
		''
	];
	return lines.join('\n');
}

if (import.meta.main) {
	const t = readTokens();
	writeFileSync(PALETTE_PATH, renderPalette(t));
	writeFileSync(REFERENCE_PATH, renderReference(t));
	console.log('wrote docs/palette.svg and docs/tokens.md');
}
