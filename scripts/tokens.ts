/**
 * Reads tokens.css into plain objects, for the tests and the docs generator.
 * The file has three blocks: `:root` (dark, the default), `:root[data-theme='light']`, and the
 * same light values under `@media (prefers-color-scheme: light)`.
 */
import { readFileSync } from 'node:fs';

/** Custom properties of one theme: name (with `--`) to its declared value. */
export type Vars = Record<string, string>;

export interface Tokens {
	/** Declarations of `:root`: the dark theme and every theme-independent token. */
	dark: Vars;
	/** Declarations of `:root[data-theme='light']`. */
	light: Vars;
	/** Declarations of `:root:not([data-theme='dark'])` inside the light media query. */
	lightBySystem: Vars;
}

export const TOKENS_PATH = new URL('../tokens.css', import.meta.url);

/** The brand colours, in the order of tokens.css. */
export const BRAND = ['--night', '--pine', '--spruce', '--teal', '--teal-deep', '--mist', '--haze', '--sage', '--sand'] as const;

/** Haplogroup major groups with a colour; X stands for any other group. */
export const GROUPS = ['E', 'G', 'I', 'J', 'R', 'X'] as const;

/** Reference backgrounds for the contrast checks: brand night and pine, and the circassiandna.com light paper. */
export const REFERENCE_BG = { dark: ['#0a2022', '#032d2c'], light: ['#f3efe7', '#faf8f3'] } as const;

/** Parse tokens.css (or the given CSS text). Comments are ignored. */
export function readTokens(css: string = readFileSync(TOKENS_PATH, 'utf8')): Tokens {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const block = (selector: string): Vars => {
		const start = text.indexOf(`${selector} {`);
		if (start < 0) throw new Error(`tokens.css: missing block ${selector}`);
		const body = text.slice(text.indexOf('{', start) + 1, text.indexOf('}', start));
		return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1] ?? '', (m[2] ?? '').trim()]));
	};
	return { dark: block(':root'), light: block(":root[data-theme='light']"), lightBySystem: block(":root:not([data-theme='dark'])") };
}

/** The value of a token in a theme, following var() references. A light theme falls back to `:root`. */
export function resolve(tokens: Tokens, theme: 'dark' | 'light', name: string): string {
	const v = (theme === 'light' ? tokens.light[name] : undefined) ?? tokens.dark[name];
	if (!v) throw new Error(`tokens.css: missing ${name}`);
	const ref = /^var\((--[\w-]+)\)$/.exec(v);
	return ref?.[1] ? resolve(tokens, theme, ref[1]) : v;
}

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex: string): number {
	if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`not a #rrggbb colour: ${hex}`);
	const [r, g, b] = [1, 3, 5]
		.map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
