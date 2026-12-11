# Live site QA — 2026-12-11

Site: https://austin-chiropractor.com (live since Dec 11)
Tool: Playwright, 38 pages (the 37 in the sitemap plus /thank-you) at 1440, 768 and 390 px, for 114 page loads.
Each page was scrolled top to bottom so all scroll animations ran before the checks.
Raw results: `evidence/2026-12-11-live/sweep-all.json`, `evidence/2026-12-11-live/links.txt`

## Result: no blocking issues

| Check | Result |
|---|---|
| HTTP status | 38/38 pages return 200 |
| One H1 per page | 38/38 |
| Canonical = own bare-domain URL | 38/38 |
| Meta description present | 38/38 |
| noindex | Only /thank-you (intended) |
| Horizontal overflow | None at any width |
| Broken images | None |
| Content stuck hidden after scroll | None (see the notes below) |
| Clipped headings or buttons | None |
| JS errors or console errors | None |
| Failed first-party requests (4xx/5xx) | None |
| GTM loaded | 38/38 |
| gsap.js pin | `76ee43b` on every page (the report-graph speed fix) |
| Internal links | All 200 |
| Redirects | http → https and www → bare in 1 hop; http://www in 2 hops; trailing slash → no slash in 1 hop |
| 404 page | Unknown URLs return 404 |
| sitemap.xml, robots.txt | 200 |
| Reviews pagination (`?4fc6a7ef_page=2`) | Loads 24 reviews |

## Checked and fine (no action)

- **Process sections, desktop** (conditions, services and auto-accident pages): images 2 and 3 have opacity 0 until their card is active. These are tabs: card 2 becomes active on its own, and clicking card 3 shows image 3. This is by design.
- **Home "how" watermark**: opacity 0.04 in its CSS. Decorative, by design.
- **/forms, /personal-injury-forms**: one `href="#"` link. It is ReviewWave's "Terms of consent" link, which opens their consent popup.
- **External links returning 000/403** (tbce.texas.gov, hhs.gov): these sites block requests from outside the US or from automated tools. They were checked before and work in a normal browser.

## Small items (optional, not blocking)

1. **/privacy-policy**: the phone link is `tel:(512)472-1116`. Phones accept it, but `tel:+15124721116` (the format used everywhere else) is cleaner. The link is inside a rich-text field, so the fix is in the Designer.
2. **/online-hot-tub-prescriptions**: links to `tel:888-271-7434` and `www.flhealthsource.gov/telehealth`. /credentials-compliance links to `flhealthsource.gov/telehealth/`. These appear to be telehealth compliance references. Confirm with Corey that the 888 number and the Florida links are correct for this page.
3. **Layout shift (CLS 0.065)**: the hero buttons move when Montserrat loads. Left as is by decision on 12-11; New Patients scores 98 on mobile PSI.
