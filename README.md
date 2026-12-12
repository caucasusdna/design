# @caucasusdna/design

[![CI](https://github.com/caucasusdna/design/actions/workflows/ci.yml/badge.svg)](https://github.com/caucasusdna/design/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/tag/caucasusdna/design?label=version&sort=semver)](https://github.com/caucasusdna/design/tags)
[![Contrast](https://img.shields.io/badge/text%20contrast-%E2%89%A54.5%3A1%20tested-3f8784)](docs/tokens.md#haplogroup-colours)
[![Node](https://img.shields.io/badge/node-%E2%89%A525-164444)](package.json)
[![Licence](https://img.shields.io/badge/licence-all%20rights%20reserved-a6bbbb)](#licence)

Shared design tokens of two separate websites that share one look:

| Site              | What it is                                                                             | Repository                                                                                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| circassiandna.com | About Circassians: blog posts and discussions of scientific topics                     | [caucasusdna/circassiandna](https://github.com/caucasusdna/circassiandna)                                                                                                             |
| caucasusdna.com   | Families with their DNA results (histograms, maps, genealogy) and archaeological sites | [caucasusdna/caucasusdna](https://github.com/caucasusdna/caucasusdna), [families](https://github.com/caucasusdna/families), [archaeology](https://github.com/caucasusdna/archaeology) |

The sites share one design family and differ in layout: circassiandna.com is for reading, caucasusdna.com for exploring. Only what every site must agree on lives here, in one file: [`tokens.css`](tokens.css).

![Haplogroup colours in the dark and light themes, and the brand palette](docs/palette.svg)

Every value, with its measured contrast, is in the [token reference](docs/tokens.md).

## What is shared and what is not

| In `tokens.css` (shared)                                                                                        | In each site (its own layer)                                                           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Brand palette: `--night`, `--pine`, `--spruce`, `--teal`, `--teal-deep`, `--mist`, `--haze`, `--sage`, `--sand` | Roles: `--bg`, `--panel`, `--line`, `--ink`, `--accent-*`, `--warm-*`, shadows, scrims |
| Haplogroup colours `--c-E`, `--c-G`, `--c-I`, `--c-J`, `--c-R`, `--c-X`, dark and light                         | Body font choice (`--body`), reading size and line height                              |
| Logo colours `--logo-ink`, `--logo-dna`, dark and light                                                         | Layout widths, density, radii                                                          |
| Fonts `--sans`, `--serif`, `--mono` (all cover Cyrillic and Turkish)                                            | `color-scheme` and the theme switcher                                                  |
| Side gutter `--gut`                                                                                             |                                                                                        |

## Rules

- **Haplogroup colours are identical on every site.** A reader sees G in the same colour in a circassiandna.com post and on a caucasusdna.com map. Change them here only.
- **Text keeps at least 4.5:1 contrast.** The tests check the haplogroup and logo colours on the reference backgrounds in both themes. Each site checks its own panels too.
- **One theme convention.** Dark is the default. Light applies with `<html data-theme="light">`, or with the system light scheme unless `data-theme="dark"` is set.
- **Fonts are self-hosted by each site** (Fontsource packages), never loaded from Google Fonts.
- **The logo is the owner's mask PNGs.** It is never redrawn.

## Use

Install it pinned to a tag. A site moves to a new tag on its own, when it is ready:

```json
"dependencies": {
	"@caucasusdna/design": "github:caucasusdna/design#v0.1.0"
}
```

Import it before the site's own tokens, and give the raw colours roles there:

```css
/* the site's tokens.css */
@import '@caucasusdna/design/tokens.css';

:root {
	--bg: var(--night);
	--ink: var(--mist);
}
:root[data-theme='light'] {
	--bg: #f3efe7;
	--ink: var(--spruce);
}
```

Haplogroup colours are used through the variables, for example `color: var(--c-G)`, so they follow the theme.

## Develop

Node 25 runs the TypeScript files directly, with no build step.

```sh
npm ci
npm run check   # strict TypeScript
npm test        # token rules, contrast, docs up to date
npm run docs    # rebuild docs/palette.svg and docs/tokens.md after changing tokens.css
```

`scripts/pre-push` runs the same checks as CI.

## Change a token

1. Edit `tokens.css`, run `npm run docs`, then `npm test`.
2. Bump `version` in `package.json`, note the change in [CHANGELOG.md](CHANGELOG.md), commit, and tag `vX.Y.Z`.
3. In each site, move the dependency to the new tag and check the site. circassiandna.com builds before and after and diffs the HTML.

## Licence

All rights reserved. The repository is public so that the sites' builds can install it without credentials. No licence to reuse it is granted.
