# @caucasusdna/design

Shared design tokens of two separate websites that share one look:

- circassiandna.com, about Circassians: blog posts and discussions of scientific topics ([caucasusdna/circassiandna](https://github.com/caucasusdna/circassiandna));
- caucasusdna.com: families with their DNA results, histograms, maps and genealogy, and archaeological sites ([caucasusdna/caucasusdna](https://github.com/caucasusdna/caucasusdna), [families](https://github.com/caucasusdna/families), [archaeology](https://github.com/caucasusdna/archaeology)).

The two sites share one design family and differ in layout: circassiandna.com is for reading, caucasusdna.com for exploring. Only what both must agree on lives here.

## What is shared and what is not

| In `tokens.css` (shared)                                                                                        | In each site (its own layer)                                                           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Brand palette: `--night`, `--pine`, `--spruce`, `--teal`, `--teal-deep`, `--mist`, `--haze`, `--sage`, `--sand` | Roles: `--bg`, `--panel`, `--line`, `--ink`, `--accent-*`, `--warm-*`, shadows, scrims |
| Haplogroup colours `--c-E`, `--c-G`, `--c-I`, `--c-J`, `--c-R`, `--c-X`, dark and light                         | Body font choice (`--body`), reading size and line height                              |
| Logo colours `--logo-ink`, `--logo-dna`, dark and light                                                         | Layout widths, density, radii                                                          |
| Fonts `--sans`, `--serif`, `--mono` (all cover Cyrillic and Turkish)                                            | `color-scheme` and the theme switcher                                                  |
| Side gutter `--gut`                                                                                             |                                                                                        |

Rules:

- **Haplogroup colours are identical on both sites.** A reader sees G in the same colour in a circassiandna.com post and on a caucasusdna.com map. Change them here only.
- **Text keeps 4.5:1 contrast.** `npm test` checks the haplogroup and logo colours on the reference backgrounds. Each site checks its own panels too.
- **The theme convention is the same on both sites.** Dark is the default. Light applies with `<html data-theme="light">`, or with the system light scheme unless `data-theme="dark"` is set.
- **Fonts are self-hosted by each site** (Fontsource packages), never loaded from Google Fonts.
- **The logo is the owner's mask PNGs.** It is never redrawn.

## Use

Install it pinned to a tag, then import it before the site's own tokens:

```json
"@caucasusdna/design": "github:caucasusdna/design#v0.1.0"
```

```css
/* the site's tokens.css */
@import '@caucasusdna/design/tokens.css';
:root {
	--bg: var(--night); /* … */
}
```

## Change a token

1. Edit `tokens.css` and run `npm test`.
2. Bump `version` in `package.json`, commit, and tag `vX.Y.Z`.
3. In each site, move the dependency to the new tag. Check the site: circassiandna.com builds before and after and diffs the HTML.

A change reaches a site only when that site moves to the new tag.
