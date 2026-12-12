# Changelog

## Unreleased

- The tests are TypeScript, run by Node 25 directly and checked by strict `tsc`.
- `docs/palette.svg` (swatches) and `docs/tokens.md` (every value with its contrast) are generated from `tokens.css`. A test fails when they are out of date.
- CI runs the type check, the tests and the formatting check, with actions pinned by commit SHA.
- The `tokens.css` header comment describes circassiandna.com and caucasusdna.com as two separate websites. Token values are unchanged.

## 0.1.0 (2026-12-12)

- First release: brand palette, haplogroup colours (dark and light), logo colours, font stacks and side gutter, moved from circassiandna.com. Its output was unchanged by the move.
