# Desktop nav fix: keep 6 items, tighten row (Designer)

The Nav component has a code embed (API can't edit it). Open it in the Designer.

1. Change every `100em` to `87.5em` (both the `@container (min-width: …)` and the `@media (width < …)` lines).
2. Inside the `@container (min-width: 87.5em) { … }` block, add:

```css
.nav_desktop_layout .nav_links_text { white-space: nowrap; }
.nav_desktop_layout .nav_links_inner { padding-left: .5rem; padding-right: .5rem; }
```

3. Publish staging.

Result (tested on staging, font unchanged):
- Desktop row from 1400px up (was 1600px). Single line, no overlap. 1366 also fits, but with only about 9px clearance, so the cutoff sits at 1400.
- Below 1400 → hamburger. 1280 can't fit six items at the current font size.
- Evidence: `evidence/2026-12-08-updates/nav-tight-1440.png`
