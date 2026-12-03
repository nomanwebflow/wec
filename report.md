# Sitewide Playwright Audit Report — West End Chiropractic (Staging)

- **Target URL:** `https://west-end-chiropractic-staging.webflow.io/`
- **Audit Date:** 2026-11-28
- **Method:** Automated Playwright (Chromium) crawl, DOM/head/media/accessibility/link inspection, and multi-viewport responsive testing.
- **Total Coverage:** **61 unique pages** plus **4 pagination routes** (`/reviews?4fc6a7ef_page=1..4`) and **73 unique base HTTP URLs** (internal + external).
  - **53 pages** ran through the full desktop (`1440×900`) DOM/SEO/headings/images/links/a11y/console audit:
    - 14 core & utility pages (`/`, `/about-dr-morgan`, `/our-team`, `/new-patients`, `/insurance`, `/schedule-appointment`, `/reviews`, `/credentials-compliance`, `/forms`, `/personal-injury-forms`, `/privacy-policy`, `/terms-and-conditions`, `/thank-you`, `/404`, `/resources` — 15 counting `/resources`)
    - 4 local area pages (`/chiropractor-clarksville-austin`, `/chiropractor-downtown-austin`, `/chiropractor-west-austin`, `/chiropractor-rosedale`)
    - 4 service pages (`/services/chiropractic-adjustments`, `/services/spinal-decompression`, `/services/digital-x-ray`, `/services/personal-injury`)
    - 5 auto-accident cluster pages (`/services-treatments/auto-accident` + 4 spokes)
    - 10 condition pages (`/conditions/lower-back-pain`, `herniated-bulging-disc`, `sciatica`, `hip-pain`, `neck-pain`, `neck-pain/tech-neck`, `shoulder-pain`, `headaches`, `migraines`, `pregnancy-chiropractic`)
    - 15 blog posts under `/resources/*`
  - **8 blog topic archive pages** (`/categories/*`) checked at `1440×900` and `390×844`.
  - **Responsive multi-viewport checks** ran across `1440×900` (desktop), `768×1024` (tablet), `390×844` (mobile), and `375×667` (small mobile) on 44 pages, plus `390×844` overflow checks on the remaining 9 blog posts and all 8 `/categories/*` pages (all 61 pages covered on mobile).

---

## Re-check against live staging (2026-11-28, later)

Each finding re-tested on all 61 pages (static HTML) plus rendered spot checks at 1440 and 375.

**Fixed since the audit**
- `/new-patients` graph labels: now 12.5px body / 13px eyebrow at 375 (scale with the graph; below the ≥14px suggested in item 13).
- `/reviews` TOC on mobile: button 52px, links 42px tall.
- "Read our Google reviews" link: 66px tall on mobile.
- Blog breadcrumbs: Resources and topic links 38px. **Home link still 22px** (missing `link-enlarged`).
- Stretched `reviews-banner-mobile.avif` (item 7): a desktop banner now sits on top at desktop, mobile banner only shows at mobile. Leftover: the mobile file still loads (hidden underneath) on desktop.
- `/forms` and `/personal-injury-forms`: no longer skip h1 → h3 (now h1 → h2).

**Still open (confirmed)**
- Placeholder "Heading / Lorem ipsum" + 3 empty `src` on `/resources/how-to-document-injuries-for-a-claim`; 2 empty `src` on `/resources/why-your-lower-back-hurts-after-sitting`.
- Empty `<title>` + no meta description on `/resources/how-pip-coverage-works-in-texas` and `/resources/why-your-lower-back-hurts-after-sitting`; no meta description on `/404`.
- Visible broken "Link" → `#chiropractic-license` in the TOC of all 15 blog posts. (Legal pages are fine: the TOC script adds the target IDs at runtime.)
- No `<main>` on the 4 `/services/*` pages; `/404` has no nav.
- Privacy, Terms and Resources not linked from the homepage; `sitemap.xml` 404.
- Hardcoded staging URL on `/terms-and-conditions`; `mailto: ` leading space on `/schedule-appointment`; 3 `tel:` formats.
- 0/61 canonical tags; JSON-LD only on `/reviews`; 35 pages without `og:image`; 6 pages without `og:title`/`twitter:card` (+ `/404`); `/thank-you` no `noindex`.
- 16 titles > 60 chars, 19 descriptions > 160 chars (counts unchanged).
- `/thank-you` skips h1 → h3.
- ReviewWave: `logo_horiz_24h.png` without `alt`, privacy iframe without `title`.
- 4 unnamed `.clickable_btn` on `/resources`.
- `/credentials-compliance` notice still `620×804` shown at `820×1063`.
- `/insurance` comma still missing ("…coverage so you are not…").

**Needs a US check before calling it broken**
- TBCE links: none of the TBCE hostnames (`db.`/`www.tbce.texas.gov`, `tbce.state.tx.us`) resolve from this machine or the browser, while other sites do. Texas state sites often block non-US traffic, so test from a US connection before changing them.

**New, not in the original audit**
- 6 of 8 `/categories/*` archive pages skip h1 → h3 (post card titles are `<h3>` before any `<h2>`): new-patients, x-rays-imaging, auto-accident, sciatica, neck-pain-headaches, back-pain.

**Not re-checked:** oversized image downloads, header heights, `.warning_banner_text` reveal on the auto-accident spokes.

---

## P0 work (2026-11-28, evening)

| # | Item | Status |
| :--- | :--- | :--- |
| 1 | Placeholder blog post / empty images | **Done.** The "Heading / Lorem" was the Blog CTA Card rendering defaults on the published copy. Three posts (document-injuries, PIP coverage, lower-back-sitting) were Draft with unpublished edits; CTA copy set (car-accident CTA on document-injuries, back-pain CTA on lower-back), wrong borrowed caption cleared on document-injuries, all three published. The empty `src` images are "Filed under" topic cards for topics with no image (New Patients, Posture & Desk Work, Pregnancy); they render at 0×0, nothing visible. Cleanup: give those topics images or hide the image when empty. |
| 2 | Missing SEO title / meta on 2 posts | **Done** (live after publish): titles and descriptions now render. |
| 3 | Broken "Link" TOC item on blog posts | **Done** earlier today: TOC now builds from the post's H2s (gsap.js `eb4b2fa`). |
| 4 | TBCE links | **Open.** Needs a check from a US connection before changing. |
| 5 | Orphaned Privacy / Terms / Resources; staging URL on Terms | **Mostly done.** Footer bottom row: Privacy Policy and Terms & Conditions were hidden with no link; now linked and visible. Terms' Privacy link now points at the page, not the staging URL. Resources footer link deliberately **left out for now** (the section still has placeholder content). |
| 6 | `<main id="main">` on 4 `/services/*` pages | **Done.** `page_main` was a `div` with no id; now `main#main` on all four. |
| 7 | Stretched mobile reviews banner | **Done** visually (see re-check). Leftover: mobile file still loads under the desktop one. |
| 8 | Cutover checks (noindex, sitemap, robots, canonical, schema) | **Schema done 2026-11-29**: site-wide `Chiropractor` + `WebSite` (head code, same `@id` as `/reviews`); `BlogPosting` + `BreadcrumbList` on all 15 posts (template JSON-LD bound to CMS fields); `BreadcrumbList` on Tech Neck and the 4 auto-accident spokes (the only nested pages with a real parent; `/services` and `/conditions` are 404); `FAQPage` built from each page's FAQ accordion (gsap.js `6980b68`). Run Google's Rich Results Test on live URLs after cutover. **noindex:** set by Noman 2026-11-29; not visible on `.webflow.io` (Webflow only outputs it on the custom domain), confirm at cutover. **Still open:** sitemap / robots / canonical (Site settings now, verify at cutover). |

---

## P1/P2 work (2026-11-29)

**Done (live on staging)**
- `/insurance` HMO line: comma added ("…coverage, so you are not…"), in the Fine Print component.
- Blog breadcrumb "Home" now has `link-enlarged` (same tap target as the other crumbs).
- `/resources` featured slider: cards had **no link at all** (the overlay rendered an empty `<button>`). `Card Blog Featured` now has a Link prop and passes the post title as the accessible name. Unnamed buttons: 0.
- `/categories/*`: card titles are already `h2` now, so no h1 → h3 skip.
- `/404`: "Back to home" button added; title "Page Not Found | West End Chiropractic" plus a meta description. (The site Nav can't go on 404: Webflow blocks CMS lists on utility pages.)
- ER warning on the auto-accident pages: triggers as soon as the section enters the screen, and the "Go to an emergency room" copy lands right after the panel (gsap.js `774ca79`).

**Needs the Designer (API can't do it)**
- `/resources` featured card: on the Card Blog Featured instance, set Link to **Current Blog Post**. Until then each card links to `/resources`.
- `/thank-you` headings are inverted: hero "You're booked" is `h2`, section "Here's what to expect" is `h1`. Swap the Typography Heading variants.
- ~~`mailto: ` space and the three `tel:` formats~~ **Done 2026-11-29**: Nav call button, Nav Banner, Button Phone (covers mega menu, nav buttons and every page CTA), Credentials content, schedule hero (tel + mailto) and Thank You card all now `tel:+15124721116` / `mailto:contact@austin-chiropractor.com`; 72 links checked, 0 off-format. Featured card link and `/thank-you` headings done by Noman.

**Still open (needs you):** alt text for large photos, title/description trims, credentials notice re-export, oversized image downsizing, ReviewWave alt/iframe title, topic images, OG images (deferred).

---

## Executive Summary

| Area | Status | Key Findings |
| :--- | :--- | :--- |
| **HTTP & Console Health** | Mostly Clean | All 61 pages + 4 pagination routes return HTTP `200`. **0** JS `pageerror`s and **0** console errors on all 53 deeply audited pages. |
| **Broken Links & Anchors** | **Needs Fixes** | **2 external regulatory links** on `/credentials-compliance` (`db.tbce.texas.gov`, `www.tbce.texas.gov`) failed DNS/timeout; **all 15 blog posts** have a broken `#chiropractic-license` TOC link labeled `"Link"`; **all 4 `/services/*` pages** have a broken `#main` skip link. |
| **Navigation & Discoverability** | **Needs Fixes** | `/privacy-policy`, `/terms-and-conditions`, and `/resources` are **orphaned** (not linked from the homepage header or footer); `sitemap.xml` returns `404` on staging; `/404` has no header nav or Home link. |
| **Content & Placeholders** | **Needs Fixes** | `/resources/how-to-document-injuries-for-a-claim` has live `"Heading / Lorem ipsum..."` placeholder copy and 3 empty `src=""` images; `/resources/why-your-lower-back-hurts-after-sitting` has 2 empty `src=""` images; `/insurance` has a missing comma in the HMO sentence. |
| **SEO & Structured Data** | **Needs Fixes** | **0 / 61** pages have `<link rel="canonical">`. **2 blog posts** have empty `<title>` and missing `<meta name="description">`. **35 / 38** non-blog pages in the main audit lack `og:image` (6 content pages lack all OG/Twitter tags). `/thank-you` has no `noindex` tag in rendered HTML. Only `/reviews` has JSON-LD schema. |
| **Heading Hierarchy** | Mostly Good | Every content page has 1 `<h1>`. **3 pages** (`/forms`, `/personal-injury-forms`, `/thank-you`) skip from `<h1>` to `<h3>` (no `<h2>`). |
| **Images & Alt Text** | **Needs Fixes** | 1 visible image missing `alt` (`logo_horiz_24h.png` on `/schedule-appointment`); 16+ large content/hero/author/CTA images have empty `alt=""`; **3 pages** stretch a `390×503` mobile banner to `~1457×607`; `/credentials-compliance` upscales a `620×804` notice to `820×1063`; 20+ images are heavily oversized for their cards. |
| **Responsive & Mobile** | Good Layout / Minor Fixes | **0 horizontal overflow** on any of the 61 pages across all viewports. Mobile drawer opens/closes cleanly. Tap targets `<24px` remain on blog breadcrumbs, `/reviews` TOC, phone/email links, and `"Read our Google reviews"`. `/new-patients` graph labels drop to `10.9–11.8px` on mobile. |
| **Accessibility** | **Needs Fixes** | Missing `<main>` landmark on all 4 `/services/*` pages; 4 unnamed `<button class="clickable_btn">` elements on `/resources`; ReviewWave privacy `<iframe>` lacks `title` on 3 pages. |

---

## 1. Site Discovery, Sitemap & Orphaned Pages

1. **`sitemap.xml` returns `404` on staging:** `GET /sitemap.xml` returned HTTP `404`. `robots.txt` returned HTTP `200` with `User-agent: *\nDisallow: /` (expected for `.webflow.io` staging; verify both `robots.txt` and `sitemap.xml` immediately upon production DNS cutover).
2. **Orphaned pages not linked from header nav or footer on `/`:**
   - `/privacy-policy`
   - `/terms-and-conditions`
   - `/resources` (and consequently all 15 `/resources/*` posts and 8 `/categories/*` archives)
   - Crawling from `/` discovered 32 main pages + 4 `/reviews?4fc6a7ef_page=*` routes, missing all legal and blog/resource pages because neither the header navigation nor the footer links to them.
3. **`/404` page lacks navigation and return path:**
   - Has no `<nav>` / header (`hasNav: false`) and only renders `"Page Not Found / The page you are looking for doesn't exist or has been moved"` above the footer, with no primary button back to `/` or `/schedule-appointment`.

---

## 2. Broken Links, Anchors, External URLs & URI Hygiene

### 2.1 Broken External Links
Tested across **73 unique base HTTP URLs** collected from all pages:
- **`/credentials-compliance`** — Two Texas Board of Chiropractic Examiners (TBCE) links failed to resolve/load in both `page.request.get` and real browser `page.goto` (DNS `dig +short` also returned empty on `db.tbce.texas.gov`, `www.tbce.texas.gov`, and `tbce.texas.gov`):
  - `https://db.tbce.texas.gov/fmi/webd/TBCE_LicenseVerification?homeurl=https://tbce.state.tx.us` → `ERR_NAME_NOT_RESOLVED` (`ENOTFOUND db.tbce.texas.gov`)
  - `https://www.tbce.texas.gov/complaint.html` → timed out at 12s (`ENOTFOUND www.tbce.texas.gov` via request context)
  - *Action:* Verify current live TBCE verification and complaint portal URLs from a production network/client and update if TBCE migrated domains.
- *(Verified working in browser despite automated API bot-blocks: `https://www.hhs.gov/ocr/privacy/hipaa/complaints/` redirects to the live HHS complaint page; `https://www.facebook.com/westendchiropractor/` loads; `https://www.instagram.com/westendchiropracticaustin/`, `https://flhealthsource.gov/telehealth/`, `https://maps.app.goo.gl/ZC1JabG8Tdrwaj4T6`, and `https://theschedulingapp.com/WestEndChiropractic` all return HTTP `200`.)*

### 2.2 Broken In-Page Anchor Links (`#fragment`)
- **All 15 `/resources/*` blog posts:** Every post's Table of Contents contains a visible link with text **`"Link"`** pointing to **`#chiropractic-license`** (left over from `/credentials-compliance`), which has no matching target ID on blog posts.
- **All 4 `/services/*` pages** (`/services/chiropractic-adjustments`, `/services/spinal-decompression`, `/services/digital-x-ray`, `/services/personal-injury`): The `"Skip to main content"` link (`href="#main"`) is broken because these 4 pages are missing `<main id="main">` (`hasMain: false`).

### 2.3 Hardcoded Domains & Inconsistent Contact URIs
- **`/terms-and-conditions`:** Links to hardcoded staging URL `https://west-end-chiropractic-staging.webflow.io/privacy-policy` instead of relative `/privacy-policy`.
- **`/forms` & `/personal-injury-forms`:** ReviewWave consent widget links to `https://www.austin-chiropractor.com/privacy-policy/`.
- **`/schedule-appointment`:** Contains a `mailto: contact@austin-chiropractor.com` href with a leading space after `mailto:`.
- **Inconsistent `tel:` formats sitewide:**
  - Header utility link: `tel:(512)472-1116` (contains parentheses)
  - Header/nav CTA & `/credentials-compliance`: `tel:512-472-1116`
  - Footer: `tel:+15124721116` (recommended standard E.164 format everywhere)

---

## 3. Placeholder Content & Copy Defects

- **`/resources/how-to-document-injuries-for-a-claim`:**
  - Contains a live placeholder CTA block: `<h2>Heading</h2>` with `"Lorem ipsum dolor sit amet, consectetur adipiscing..."`.
  - Contains `"Link"` (`#chiropractic-license`) in `"In this article"`.
  - Contains **3** `<img src="" alt="" class="card_primary_image">` elements with empty `src`.
- **`/resources/why-your-lower-back-hurts-after-sitting`:**
  - Contains **2** `<img src="" alt="" class="card_primary_image">` elements with empty `src`.
- **`/insurance`:**
  - Missing comma in the HMO disclosure: `"when we look at your coverage so you are not..."` (should be `"...coverage, so you are not..."`).

---

## 4. SEO & Structured Data Audit

### 4.1 Sitewide Gaps
- **Canonical tags (`<link rel="canonical">`):** Missing on **all 61 pages** (`0 / 61`).
- **Structured Data (`application/ld+json`):** Only **1 / 61** pages (`/reviews`) outputs JSON-LD (`Chiropractor` schema pointing to `https://www.austin-chiropractor.com/#business`). Homepage, area pages, service pages, condition pages, and blog posts have **0** schema blocks (`LocalBusiness`/`MedicalBusiness`, `FAQPage`, `Article`, `BreadcrumbList`).
- **Meta `robots` on `/thank-you`:** No `<meta name="robots" content="noindex">` was rendered on `https://west-end-chiropractic-staging.webflow.io/thank-you` (re-verify on the custom domain after cutover; Webflow sometimes suppresses page-level noindex on `.webflow.io`).
- **`html[lang]`:** Properly set to `en` across all 53 audited pages.
- **Analytics / Tracking:** GTM and CallRail scripts are absent (`0 / 53`) on staging (expected until launch cutover).

### 4.2 Missing, Duplicate, or Suboptimal Titles & Meta Descriptions
- **Missing `<title>` AND `<meta name="description">` (Critical):**
  - `/resources/how-pip-coverage-works-in-texas` (empty `<title>`, no `meta[name="description"]`, missing `og:title`, missing `og:description`)
  - `/resources/why-your-lower-back-hurts-after-sitting` (empty `<title>`, no `meta[name="description"]`, missing `og:title`, missing `og:description`)
- **Missing `<meta name="description">`:** `/404`
- **Duplicate `<meta name="description">`:** `/thank-you` reuses `/schedule-appointment`'s 169-character meta description (`"Book a chiropractic visit at West End Chiropractic..."`).
- **Titles > 60 characters (16 pages — truncation risk in SERPs):**
  - `/chiropractor-downtown-austin` (80 chars)
  - `/services-treatments/auto-accident/car-accident-injury-symptoms` (74 chars)
  - `/chiropractor-clarksville-austin` (73 chars)
  - `/services/digital-x-ray` (72 chars)
  - `/services-treatments/auto-accident/what-doctor-to-see-for-car-accident` (72 chars)
  - `/insurance` (71 chars)
  - `/conditions/headaches` (71 chars)
  - `/services/spinal-decompression` (69 chars)
  - `/conditions/herniated-bulging-disc` (68 chars)
  - `/new-patients` (67 chars)
  - `/services/personal-injury` (66 chars)
  - `/conditions/lower-back-pain` (66 chars)
  - `/chiropractor-west-austin` (63 chars)
  - `/services/chiropractic-adjustments` (62 chars)
  - `/schedule-appointment` (61 chars)
  - `/conditions/shoulder-pain` (61 chars)
- **Titles < 30 characters:** `/thank-you` (`"Thank You"`, 9 chars), `/404` (`"Not Found"`, 9 chars).
- **Meta Descriptions > 160 characters (19 pages — SERP snippet truncation):**
  - `/services/personal-injury` (194), `/services/chiropractic-adjustments` (185), `/conditions/sciatica` (182), `/conditions/herniated-bulging-disc` (181), `/chiropractor-downtown-austin` (180), `/conditions/headaches` (171), `/schedule-appointment` (169), `/thank-you` (169), `/chiropractor-west-austin` (169), `/chiropractor-clarksville-austin` (168), `/services/spinal-decompression` (168), `/conditions/neck-pain` (168), `/conditions/migraines` (168), `/services-treatments/auto-accident/car-accident-injury-symptoms` (167), `/chiropractor-rosedale` (166), `/conditions/hip-pain` (164), `/services/digital-x-ray` (163), `/services-treatments/auto-accident/what-doctor-to-see-for-car-accident` (163), `/conditions/shoulder-pain` (163).

### 4.3 Missing Open Graph & Twitter Card Tags
- **Missing `og:image` on 35 of 38 non-blog pages** (present only on `/`, `/reviews`, `/credentials-compliance`, the 15 blog posts, and the 8 `/categories/*` pages):
  - Missing on: `/about-dr-morgan`, `/our-team`, `/new-patients`, `/insurance`, `/schedule-appointment`, `/forms`, `/personal-injury-forms`, `/privacy-policy`, `/terms-and-conditions`, `/thank-you`, `/404`, `/resources`, all 4 area pages, all 4 `/services/*` pages, all 5 auto-accident pages, and all 10 `/conditions/*` pages.
- **Missing `og:title`, `og:description`, and `twitter:card` completely (6 content pages + `/404`):**
  - `/chiropractor-clarksville-austin`
  - `/chiropractor-west-austin`
  - `/chiropractor-rosedale`
  - `/services/chiropractic-adjustments`
  - `/services/digital-x-ray`
  - `/services/personal-injury`
  - `/404`

---

## 5. Heading Hierarchy Audit (`h1`–`h6`)

- **H1 Presence:** All 61 pages have **1 `<h1>`**. Note that `/categories/neck-pain-headaches` and `/categories/new-patients` animate their `<h1>` via scroll/load, which settled to `"Neck Pain & Headaches"` and `"New Patients"` (`opacity: 1`) after `networkidle`.
- **Skipped Heading Levels (`<h1>` → `<h3>`, missing `<h2>`):**
  - `/forms`: `<h1> New Patient Forms` → `<h3> Chronic pain relief is just around the corner.`
  - `/personal-injury-forms`: `<h1> Personal Injury Forms` → `<h3> Pain relief from your injury is just around the corner.`
  - `/thank-you`: `<h1> Here's what to expect` → `<h3> What to bring`
- **Navbar Collapsed `<h3>`s:** 6 `.menu_title` `<h3>` elements live inside the collapsed navigation mega-menu (`display: none`) on every page with the header.
- **SplitText `<h2>`s on `/reviews`:** `data-split="true"` places visual word spans inside `<span aria-hidden="true">` with an `aria-label` on the parent `<h2>` (so `innerText` reads empty while `aria-label` and `textContent` carry the heading text).

---

## 6. Images, Alt Text & Asset Sizing

### 6.1 Missing or Empty `alt` Attributes
- **Missing `alt` attribute (`alt` absent):**
  - `/schedule-appointment`: `https://cdn.reviewwave.com/images/logo_horiz_24h.png` (inside the third-party ReviewWave booking widget).
- **Empty `alt=""` on large visible non-decorative photos/portraits/CTAs:**
  - **All 15 `/resources/*` blog posts:** Author headshot (`88×88`, `author-p-1600.avif`) and blog CTA image (`312×172`, `blog-cta-image-p-1600.jpg`) have `alt=""`.
  - **`/insurance`:** `600×690` (`upfront (1)-p-1600.avif`) and `1457×756` (`exception-bg-p-1600.avif`).
  - **`/schedule-appointment`:** `1440×1438` (`schedule-hero-bg-p-1600.avif`) and `520×572` (`after-booking.avif`).
  - **`/thank-you`:** `1440×900` (`schedule-hero-bg-p-1600.avif`).
  - **`/reviews` & `/chiropractor-west-austin`:** `1440×880` (`west-austin-hero-desktop-p-1600.avif`).
  - **`/chiropractor-clarksville-austin`:** `1440×880` (`clarksville-hero-desktop-p-1600.avif`).
  - **`/chiropractor-rosedale`:** `1440×880` (`rosedale-hero-desktop-p-1600.avif`).
  - **`/services-treatments/auto-accident/car-accident-insurance-options`:** `440×614` (`after-booking.avif`).
  - **`/services-treatments/auto-accident/why-see-chiropractor-after-accident`:** 3 content photos (`778×669`, `774×665`, `774×665`, `why-see-a-chiro-1/2/3.avif`).
  - **`/conditions/pregnancy-chiropractic`:** `1441×880` hero (`pregnancy-hero-bg-desktop-p-1600.avif`) and `1444×1043` timeline (`pregancy-timeline-bg-desktop.avif`).

### 6.2 Upscaled Images (Soft / Blurry Rendering)
- **Mobile banner stretched across full desktop width (~3.7× upscale):**
  - `6af7f72b27eec5c5e0903801_reviews-banner-mobile.avif` (**natural `390×503`**) is rendered at:
    - `1457×607` on `/services/personal-injury`
    - `1454×606` on `/services-treatments/auto-accident`
    - `1461×609` on `/conditions/pregnancy-chiropractic`
    - *(Also downloaded while hidden on `/reviews` desktop.)*
- **`/credentials-compliance`:** `credentials-notice-to-public.avif` (**natural `620×804`**) is upscaled to **`820×1063`** (~1.32×), softening legal notice text.
- **`/conditions/migraines`:** `migraines-who-large-p-800.webp` (**natural `555×369`**) is rendered at **`361×534`** (1.45× vertical upscale).
- **`/schedule-appointment`:** `schedule-hero-bg-p-1600.avif` (**natural `1440×1104`**) is rendered at **`1440×1438`** (1.30× vertical upscale).
- **`/` (Home):** `hero-bg.avif` (**natural `1440×880`**) is rendered at **`1440×981`** (1.11× vertical upscale).

### 6.3 Oversized Assets & Empty-`src` Images
- **Empty `src=""` `<img>` tags:** 3 on `/resources/how-to-document-injuries-for-a-claim`, 2 on `/resources/why-your-lower-back-hurts-after-sitting`.
- **Oversized downloads (`naturalWidth > 2.5× renderedWidth`):**
  - **`/resources`:** `1800×900` to `2400×1200` blog thumbnails rendered at `282×129` and `384×176`; `1440×960` author photo rendered at `44×44`.
  - **Content pages (Home, About, New Patients, Insurance, Services, Auto Accident, Lower Back, Disc, Migraines, Pregnancy):** `1440×1306` to `1440×2219` photos rendered in `~434×605` to `~565×806` slots.
- **Lazy-loaded marquee/carousel images:** Review avatars and insurance marquee logos use `loading="lazy"` and remained `complete: false` while offscreen in horizontal tracks (spot-checked CDN URLs all returned HTTP `200`).

---

## 7. Responsive & Mobile Audit (`1440×900`, `768×1024`, `390×844`, `375×667`)

### 7.1 Layout & Overflow
- **Horizontal overflow:** **0 / 61 pages** had horizontal overflow (`scrollWidth <= innerWidth`) across desktop (`1440`), tablet (`768`), mobile (`390`), and small mobile (`375`).
- **Mobile navigation drawer (`/` at `390×844`):** Hamburger button (`48×90` box) opens `.w-nav-menu` cleanly (`menuVisible: true`, height `807px`, `docSw: 390`, `overflow: false`).
- **Fixed/Sticky Header Height:** Measures **`166px`** on `1440×900`, **`141px`** on `768×1024`, **`127px`** on `390×844`, and **`126px`** on `375×667` (~15–19% of mobile/tablet viewport height).

### 7.2 Mobile Tap Targets Below `24×24px` (`390×844`)
- **All 15 `/resources/*` blog posts (verified across representative posts):**
  - Breadcrumb `"Home"` link: `44×22px`
  - Breadcrumb `"More on <topic>"` link: `136–165×22px`
- **`/services/personal-injury`, `/services-treatments/auto-accident`, `/conditions/pregnancy-chiropractic`:**
  - `"Read our Google reviews (opens in a new tab)"`: `232×14px`
- **`/reviews`:**
  - `"ON THIS PAGE"` button (`63×19px`) and 4 TOC links (`Lower back pain` `46×23px`, `Hip pain` `46×15px`, `Shoulder pain` `46×23px`, `Car accident injuries` `46×23px`)
- **`/schedule-appointment`, `/privacy-policy`, `/thank-you`, `/credentials-compliance`:**
  - Inline phone and email links render at `18–19px` height (`87–274×18–19px`).
- **`/forms` & `/personal-injury-forms`:**
  - ReviewWave `"privacy policy"` (`93×18px`) and `"Terms of consent"` (`119×18px`).

### 7.3 Mobile Readability & Scroll Animations
- **`/new-patients` (`390×844` & `375×667`):** Graph labels drop below `12px`:
  - `.rof-graph__body`: **`11.4px`** at `390px`, **`10.9px`** at `375px`
  - `.rof-graph__eyebrow`: **`11.8px`** at `375px`
- **GSAP Scroll-Reveal Threshold on Auto-Accident Spokes:**
  - On `/services-treatments/auto-accident/car-accident-injury-symptoms` and `/services-treatments/auto-accident/what-doctor-to-see-for-car-accident`, fast scrolling initially left `.warning_banner_text` (`"Go to an emergency room..."`) at `opacity: 0`; slower scrolling/settling animated it to `opacity: 1`. Consider triggering critical ER warning banners immediately or with an earlier ScrollTrigger `start` threshold.

---

## 8. Accessibility Summary

1. **Missing `<main>` landmark & broken `#main` skip link:** All 4 `/services/*` pages lack `<main>` (`#main`), breaking keyboard skip-navigation.
2. **Missing `<nav>` landmark:** `/404` has no `<nav>`.
3. **Unnamed buttons on `/resources`:** 4 `<button type="button" class="clickable_btn"></button>` elements have no text or `aria-label` (only the Next/Prev slider arrows have `aria-label`).
4. **Iframe missing `title`:** `https://cdn.reviewwave.com/embed/rw_privacy_policy.html` on `/schedule-appointment`, `/forms`, and `/personal-injury-forms`.
5. **Tap targets `<24px` & skipped heading levels:** Listed in Sections 5 and 7.2.

---

## 9. Prioritized Action Checklist

### P0 — Fix Before Launch
1. **Fix or remove placeholder blog post** `/resources/how-to-document-injuries-for-a-claim` (remove `"Heading / Lorem ipsum..."`, fix 3 empty `src=""` images) and fix 2 empty `src=""` images on `/resources/why-your-lower-back-hurts-after-sitting`.
2. **Populate missing SEO metadata** (`<title>`, `<meta name="description">`, `og:title`, `og:description`) on `/resources/how-pip-coverage-works-in-texas` and `/resources/why-your-lower-back-hurts-after-sitting`.
3. **Remove the broken `"Link"` (`#chiropractic-license`) TOC item** from the blog post CMS template (affecting all 15 `/resources/*` posts).
4. **Verify and fix the two TBCE links** on `/credentials-compliance` (`db.tbce.texas.gov` and `www.tbce.texas.gov/complaint.html`).
5. **Add footer links** to `/privacy-policy`, `/terms-and-conditions`, and `/resources` (currently orphaned), and replace the hardcoded `west-end-chiropractic-staging.webflow.io/privacy-policy` URL on `/terms-and-conditions` with `/privacy-policy`.
6. **Add `<main id="main">`** to all 4 `/services/*` pages so the skip link works.
7. **Swap `reviews-banner-mobile.avif` (`390×503`)** for the full-resolution desktop banner (or proper `srcset`) on `/services/personal-injury`, `/services-treatments/auto-accident`, and `/conditions/pregnancy-chiropractic`.
8. **Verify `noindex`, `sitemap.xml`, `robots.txt`, canonical tags, and sitewide `Chiropractor`/`MedicalBusiness` JSON-LD** on cutover (and re-check `/thank-you` `noindex` on the live domain).

### P1 — High Priority
9. **Add `og:image`** across the 35 missing pages and add missing `og:title`, `og:description`, and `twitter:card` on the 6 area/service pages missing them (`/chiropractor-clarksville-austin`, `/chiropractor-west-austin`, `/chiropractor-rosedale`, `/services/chiropractic-adjustments`, `/services/digital-x-ray`, `/services/personal-injury`).
10. **Add `<link rel="canonical">`** sitewide (Webflow global canonical setting).
11. **Fix skipped heading levels (`h1` → `h3`)** on `/forms`, `/personal-injury-forms`, and `/thank-you`, and add header nav + a Home CTA to `/404`.
12. **Add `alt` text** to all large non-decorative content/hero/author/CTA images (Sections 6.1) and request/patch `alt` + `title` on ReviewWave embeds where possible.
13. **Fix `/new-patients` mobile graph font sizes** (`10.9–11.8px` → `≥14px` or horizontal scroll) and **raise blog breadcrumb / review link tap targets** to `≥24px` height.
14. **Re-export `/credentials-compliance` notice image** at `≥1640px` width (2× for `820px` slot) and fix the missing comma in `/insurance`'s HMO line.

### P2 — Medium / Polish
15. **Trim titles > 60 chars (16 pages) and meta descriptions > 160 chars (19 pages)**, and give `/thank-you` a distinct title/description.
16. **Add `aria-label` to the 4 unnamed `.clickable_btn` elements** on `/resources`.
17. **Normalize all `tel:` links** to `tel:+15124721116` and remove the leading space in `mailto: contact@austin-chiropractor.com` on `/schedule-appointment`.
18. **Downsize oversized blog card & content images** (`1800–2400px` assets in `282–555px` slots) and lower the ScrollTrigger `start` threshold for `.warning_banner_text` on the auto-accident spokes.

### Topic archive slug (2026-11-29)

- Blog Topics collection slug renamed `blog-topics` → `categories` (matches Thrive). All 8 `/categories/*` pages return 200, old `/blog-topics/*` 404, `/resources` links updated. Staging published.
- Live WordPress equivalent: category archives with the base stripped (`/category/x/` 301 → `/x/`). 9 exist, all empty (0 posts) and `noindex`: `arthritis-testimonial`, `auto-accident-testimonial`, `family-care-testimonial`, `herniated-disk-testimonials`, `home-testimonial`, `neck-pain-testimonial`, `new-patient-testimonial`, `staff-testimonial`, `uncategorized`. No blog posts exist on the live site, so there's no 1:1 topic mapping. At cutover, 301 the eight `*-testimonial(s)` archives → `/reviews` and `/uncategorized` → `/resources`.

### Images, alt text and SEO (2026-11-29)

- **Hero backgrounds decorative:** `alt=""` set on the bg images inside Hero Main, Hero Secondary, Hero Tertiary, Thank You Hero and Appointment Hero (About/Team heroes are portraits, kept their alt).
- **Alt added (asset level):** why-see-a-chiro 1-3, pregnancy timeline covers, after-booking clipboard, Resources author photo, /insurance storefront + exception photo, blog CTA card photo. Re-scan: the only blank alts left are hero backgrounds and the review avatars (decorative).
- **Oversized CMS images:** 14 blog featured images (1800-2400px) resized to 1600x800 AVIF and swapped in the CMS; 1214KB -> 684KB total. `blog-herniated-bulging-disc` (1200px) and the in-body sitting figure (1520px) left as is.
- **/thank-you SEO:** title "You're Booked | West End Chiropractic" + its own meta.
- **Long titles/metas:** 16 titles + 18 metas with shorter versions added to ClickUp "[WEC] Approve SEO titles and meta descriptions" (reopened) for Corey to approve.
- **Credentials notice:** largest copy online is 623px (`PUBLIC-NOTICE-JPEG.jpg`); needs the original from Corey.

### Booking widget skin (2026-11-29)

- ReviewWave/Aloha scheduler on `/schedule-appointment` restyled to the Figma "Booking Embed · 960" card with CSS only; the RW script still runs the booking. Source: `embeds/reviewwave.css`, loaded from the Schedule page head via jsDelivr pinned to a commit (bump the SHA when the CSS changes, same as gsap.js).
- Checked live: patient-type step and patient-info step (desktop + 375px, no horizontal scroll). Date/time step checked on a mock built from the widget's own markup, since reaching it needs real patient details. One real click-through to the time list is still worth doing before launch (stop before booking).
- The widget's flow (patient type, info, week picker) can't be changed by CSS, so the layout differs from the Figma month calendar; colours, type, spacing, cells, slots and buttons follow the design.
- **Redirect after booking:** Schedule page head defines `window._rw_sched_config = {}` (ReviewWave's integration hook) and listens for `RWEmbedJS.appt_scheduled`; when `schedule_status === 'scheduled'` it goes to `/thank-you` after 1.2s (lets RW's conversion pixel load). Errors stay on the page. Verified by dispatching the event on staging (success redirects, error doesn't); not yet proven with a real booking. If Corey ever sets a redirect URL inside Aloha, the widget redirects itself first, which is fine.
- **Booked time on /thank-you:** the redirect now carries `?date=YYYY-MM-DD&time=H:MM:SS` from `_rw_sched_config`; a footer script on /thank-you formats it into the date tag ("Wednesday, December 2 at 10:30 AM"). No/invalid params show "Your confirmation is on its way" instead of the Figma placeholder. Plain params, not utm_ (utm is for campaign attribution in GA). The placeholder text inside the Thank You Hero component couldn't be edited through the API; change it in the Designer if wanted (JS replaces it either way).

### Small leftovers (2026-11-29)

- **Mobile reviews banner on desktop:** fixed. Site head CSS adds `@container (width >= 53em)` hiding the first (mobile) banner image, mirroring the component's own rule that hides the desktop copy under 53em. Verified: desktop downloads only `reviews-banner`, 375px only `reviews-banner-mobile`.
- **`/new-patients` graph labels:** eyebrows (OPTIMAL HEALTH, SYMPTOM ZONE, THE PLAN, THEN) now 14px minimum on mobile (page head CSS). Body lines left at 12.5px on purpose: at 14px "The moment you fell off the horse" and "Years of slowly beating yourself up" run into the graph lines at 375px.
- **Duplicate assets:** the 14 temporary `*-1600.avif` uploads deleted from the Assets panel after confirming no page referenced them; the CMS keeps its own copies.
- **Date/time screen:** still waits on the booking error (see launch-blockers Booking).

### Share images (OG) (2026-11-29)

- New share image on all 36 static pages, from Figma node 16823:25999 (copy file) without the subline: logo, review row, two-tone headline (last part red `#e33629`), page hero photo fading in from the right. 1200×630 JPEG, 34-67 KB each.
- Template: `mockups/og-template.html` (render with headless Chrome at 1200×630, `?t1=&t2=&img=&pos=`). Headline/photo per page: `mockups/og-pages.json`.
- Clarksville, West Austin, Rosedale, Adjustments, Digital X-ray and Personal Injury now also copy their SEO title/description into OG (they had none).
- CMS pages keep their bound images: blog posts use the featured image; the 8 topic pages share one image.

### Hero and CTA image pairs (2026-11-29)

- Hero (64em) and CTA (50em) mobile/desktop rules now also sit in the site head `<style>`, next to the reviews banner rule. Uses `>=`, so at exactly 1024px the hero no longer shows (and loads) both copies.
- Verified with a cold cache at 375, 1023, 1024 and 1440 on `/conditions/sciatica` and `/`, scrolled to the bottom: each slot downloads one copy.
- Left on purpose: the mobile hero (`loading="eager"`, ~13 KB) still downloads on desktop. Eager images are fetched before CSS applies; making it lazy would delay the main image on phones. Proper fix is a `<picture>` with media sources, which Webflow's image element can't do.
- Testing note: warm-cache checks show both copies (the memory cache reports them at parse time). Measure in a fresh browser profile.

### ReviewWave alt and iframe title (2026-11-29)

- Site footer script patches the widget as it renders: the "By ReviewWave" logo gets `alt="ReviewWave"`, the privacy iframe gets `title="ReviewWave privacy policy"`. It exits on pages without the widget.
- Verified on `/schedule-appointment`, `/forms` and `/personal-injury-forms`: 0 images without alt, 0 iframes without title.

### Blog TOC and empty images re-check (2026-11-29)

- **"Link" → `#chiropractic-license` on 2 posts** (`/post/how-to-lift-without-hurting-your-back`, `/post/5-desk-stretches-under-two-minutes`): those posts have no H2s, so the TOC was hidden but the Designer placeholder link stayed in the DOM. gsap.js now removes the whole TOC in that case (`8e5352d`).
- **Empty `src` topic images** (3 on document-injuries, 2 on lower-back-sitting): gsap.js removes `img[src=""]` on load.
- Verified rendered on 5 posts: 0 `#chiropractic-license` links, 0 empty images; posts with H2s still build their TOC.
- Raw HTML (no JS) still contains both. Designer fix if wanted: blank the placeholder link's href in the blog TOC, and set conditional visibility "image is set" on the topic card image (or give New Patients, Posture & Desk Work and Pregnancy an image).

### Blog share buttons, second set (2026-11-29)

- The share script (Blog Posts Template footer code) bound only the first `.blog_share_wrap`, so the new second set did nothing. It now uses one click handler on the document for every `.blog_share_wrap [data-share]`, and the "Link copied" label flashes in the set that was clicked.
- Verified on staging, both sets: Facebook, X and LinkedIn open their share windows; copy puts the post URL on the clipboard.

### Blog TOC skips card headings (2026-11-29)

- The TOC picked up the H2 of the CTA card embedded in some post bodies ("Hurt in a car accident?"). It now uses only H2s sitting directly in the rich text (`:scope > h2`), gsap.js `1d35931`.
- Verified on all 15 posts: only document-injuries and lower-back-sitting changed (the CTA heading dropped); every other TOC is unchanged. The Designer placeholder link (`#chiropractic-license`) is also gone from the raw HTML.

### Redirects imported (2026-11-29)

- `seo-export/redirects-webflow-import.csv` (84 rows) imported in Webflow. Checked on staging: 84/84 return 301 to the expected target.
- Old WordPress URLs with a trailing slash take 2 hops (Webflow strips the slash first, then applies the redirect) and land on a 200. That's Webflow's normal behaviour; Google follows it fine.
- Re-run the same check against the live domain after DNS cutover.

### Link audit fixes (2026-11-29)

From the 61-page link scan. Verified on staging after publishing.

**Fixed in Webflow (API)**
- `/our-team`: "Read Dr. Morgan's full story" → `/about-dr-morgan` (was `/schedule-appointment`).
- `/categories/*`: "See All" → `/resources`; breadcrumb divider moved out of the Resources link (label no longer "Resources/").
- `/forms`, `/personal-injury-forms`: "Fill Out the Form" → `#form` (the New Patient Form section now has `id="form"`); "Existing Patients" on `/forms` → the patient portal, same as `/personal-injury-forms`.
- Blog posts: "Or call (512) 472-1116" → `tel:+15124721116` (was `tel:512-472-1116`).

**Fixed by script (the API can't edit these)**
- `/thank-you` (page footer): top "Get Directions" and the address tag → Google Maps; "Add to Calendar" becomes a Google Calendar event for the booked time (30 min, America/Chicago) and is hidden when the page has no `?date=&time=`; the time tag is hidden too when there is no date (it used to say "Your confirmation is on its way"). The Thank You Hero elements return "Element not found" through the API.
- Blog posts (template footer): topic breadcrumb, header kicker and "More on <Topic>" were bound to the current post; script points them at `/categories/<slug>` (topic name lowercased, "&" dropped; all 8 topics match). Checked on all 15 posts: every link lands on a 200 topic page. Proper fix in the Designer: set those 3 links to the Topic collection page.
- ReviewWave privacy link on the forms pages → `/privacy-policy` (site footer patch, alongside the alt/title fix).

**Still open:** TBCE links (US check).

### Asset alt text and folders, component groups (2026-11-29)

**Alt text** (following SKILL.md where it applies to photos: no "Image of…", plain language, say what matters on the page)
- 118 of 320 assets had no alt text. 25 were content images and now have alt text: the 15 blog featured originals, `blog.avif`, 5 credentials images (license, Florida telehealth letter, notice to the public, plus their 2x copies), and 4 condition/service photos (`disc-find`, `sciatica-find`, `headaches-cost`, `headaches-first-visit`).
- The rest stay empty on purpose (decorative): icons and topic icons, watermarks, favicons, hero backgrounds, review avatars (the reviewer's name sits next to them), and the 40 share images (only used as og:image, never shown on a page).
- Checked 10 pages after publishing: every `<img>` has an `alt` attribute; the only empty ones are decorative.

**Asset folders**
- All 180 root-level assets filed; root is now empty. New folders: Blog, Share Images, Credentials (Webflow can't delete folders, so kept to three). "Service Images" renamed "Page Images" (it now holds condition, service and auto-accident page photos too).
- Final folders: Blog 19, Credentials 5, Fonts 1, Hero Avatars 8, Hero Images 48, Insurance Logo 24, Page Images 95, Review Avatars 13, Section Backgrounds 30, Share Images 40, Site Icons 24, Team Photos 14.

**Component groups**
- New groups: Hero (7 heroes, incl. Hero Tertiary moved from Services), Blog (5, four had no group), Legal (Credentials, Privacy, Terms content), Page Sections (24 one-page sections). "Section" now holds only shared sections (CTA, FAQs, Reviews CMS, Card Group, Split, Cost Panel, Contact, Location, Employers, Warning, Timeline Cover, New Patient Form).
- Renamed "Blot Related" → "Blog Related"; fixed Terms Content's description (it had the Privacy Policy text).
- Unused (0 instances, left in place): Personal Injury Form, Services Who (Auto Accident), Blog Related, Starter JS/CSS, Page Starter, Block, Visual Video, Typography Plain.

### Copy and brand audit fixes (2026-11-30)

From `copy-brand-audit-2026-11-30.md`. Verified on staging after publishing.

- **Home:** "in most cases you pay nothing out of pocket" (car accident card); "Read Dr. Morgan's full story" and "besides Dr. Morgan" (team strip); Process steps now "Get a real evaluation" / "Get a real plan", with the copy-doc step 2 text (same-visit X-ray walkthrough); Pregnancy service card has its own text; Desk & Tech Neck card no longer repeats its title in the paragraph; "Pinched nerve" → `/conditions/sciatica`, "Chronic pain from sitting all day" → `/conditions/neck-pain/tech-neck`.
- **/insurance:** removed "and using it does not raise your rates" (PIP bold kept); coverage steps now numbered 1, 2, 3.
- **/services-treatments/auto-accident:** hero softened to "in most cases you pay nothing out of pocket".
- **/about-dr-morgan:** "Dr. Morgan takes the lead".
- Already resolved before this pass: "Alex" in the nav, the /thank-you placeholder date (hidden without params), empty-src/placeholder images, `/post/...` TOC placeholder.

**Open, needs a decision:** reviews naming former staff (Holly, Jenny, Alex) and "best chiropractor" reviews on /reviews and the area pages; "Dr. Morgan" before "Casey Morgan D.C." on 5 pages; forms widget yellow buttons; content gaps vs copy docs (/our-team section 3, /new-patients wording, shared cost card copy, insurance-options FAQ, area-page closing line, home team strip and FAQ Q3, 250+ vs 265+ review count).

### Copy gaps and review count sync (2026-11-30)

- **Area pages (Clarksville, West Austin, Rosedale):** CTA body now "Book your first visit and find out what's going on. Follow-up visits take a few minutes." (copy docs).
- **FAQs (CMS):** home "What insurance do you take?" ends with "We are not a Medicaid provider."; added "How soon can I be seen?" to Car Accident Insurance Options.
- **/our-team:** reviews section header "Patients mention them by name". The doc's body line can't be added through props (the Reviews CMS component has no body prop); add it in the Designer if wanted.
- **/new-patients:** "Bring your insurance card if you have one. Send it with your forms and we'll look into your coverage..." (removed "We verify your benefits by phone"); final CTA "Come find out what is going on" / "About 30 minutes, and you leave knowing what is actually happening in your back."
- **Review counts:** the Ratings Badge already reads the GBP Reviews Count collection (265 today). The home Intro line was hardcoded "250+"; it now carries `data-gbp-reviews` and a site-footer script copies the badge's synced number into it (fallback 265+). Proper fix in the Designer: replace that line with a Collection List on GBP Reviews Count bound to Review Count. The share (OG) images still say "250+" baked into the image.
- Not changed (judgment calls): home team strip 2 vs 3 cards, shared cost card copy, /new-patients graph labels and "Normally $165".

### Cost card and rating text (2026-11-30)

- **/services/chiropractic-adjustments:** restored the copy doc's "Using insurance?" carrier paragraph in the cost card, above "Paying yourself?".
- **Shared cost card copy:** checked against the copy docs; every claim is already approved elsewhere (no separate bill, reads X-rays himself, price before you commit). No change.
- **Home team strip:** Casey's feature card sits directly above the Tai/Gabby strip, so all three are shown. No change.
- **Worker:** `wec-reviews-sync` now also writes `rating-text` ("5.0") to GBP Reviews Count; deployed on the Thenomandesign Cloudflare account.

### Share images without the review count (2026-11-30)

- All 36 static-page share images now read "5.0 stars on Google" instead of "5.0 stars, 250+ Google reviews", so they can't go stale. Only the rating line changed; the rest of each image is the 11-29 render.
- New assets in the same Assets folder (`og-*.jpg`, uploaded 11-30); the 11-29 copies are still in the folder, unused. `mockups/og-template.html` updated to match.
- Verified on staging: every page's `og:image` points at its new asset.

### Doctor naming check (2026-11-30)

- The ClickUp brand rule (tasks 86akn623p, 86akn6m0y) is: "Casey Morgan D.C." or "Dr. Casey Morgan", never combined. Scanned all 47 static pages and blog posts on staging: no "Dr. Casey Morgan, D.C." anywhere.
- The audit's stricter "full name first on every page" reading comes from per-doc checklists, and the copy docs for /new-patients and the auto accident pages themselves use only "Dr. Morgan". No change.
- /forms and /personal-injury-forms "Download PDF" link: not needed (Noman).

### Booking widget at 280-480px (2026-11-30)

- **Step header:** each step now shares the header width (`flex: 1 1 0`) instead of keeping its one-line width, so "Choose a Date and Time" is no longer cut off. At 400px and below the connector line is dropped and titles are 12px.
- **Error line:** ReviewWave sets `width: 100%` on `.rw-section-error`; with our absolute `left/right` it ran 64px past the card. Now `width: auto`, inset to the header padding.
- **Week row (date step):** days flex down from 40px (31px at 390, 25px at 320, 19px at 280); arrows 32px (28px at 340 and below); month label hidden at 400 and below, where it collided.
- **Root cause found on the way:** `.rw-section` is a flex item in RW's slider with `min-width: auto`, so wide content widened the section past the card (clipped). Now `min-width: 0`.
- Verified live at 480, 390, 360, 320 and 280 (stylesheet `3526bc4`): step 2 and the error end inside the card, no horizontal scroll. Date step checked on a mock of the widget's markup (it needs real patient details to reach).
- Not changed: the nav banner status line ("Closed, opens today at 8:00 AM") wraps to two lines at 280px. It's the site-wide nav, not the widget.

### Spinal Decompression cost title on small screens (2026-11-30)

- "SPINAL DECOMPRESSION" in the cost card stayed 32px at every width, and the single word "DECOMPRESSION" (286px) overflowed the card header below ~390px (208px wide at 320).
- Page head CSS on /services/spinal-decompression only: the cost header is a size container and the title is `min(2rem, 100cqi / 9.8)`. 32px wherever it fits (desktop unchanged); 28px at 390, 21px at 320, 17px at 280.
- Scoped to this page on purpose: the other cost cards ("YOUR FIRST VISIT") wrap fine at 32px and are untouched. Verified live at 280/320/390/1440, no horizontal scroll.

### Nav banner status line on small phones (2026-11-30)

- "Closed, opens today at 8:00 AM" wrapped to two lines at 280px and sat 2px from the top of the 36px bar.
- Site head CSS: `.nav_banner_status_text` font is `clamp(12px, (100vw - 4rem) / 19.5, 14px)` with line-height 1.2. 14px from ~335px up (desktop unchanged); 13px at 320, 12px at 280. Sized for the longest status the worker writes ("Closed, opens Wednesday at 8:00 AM", 271px at 14px), which only appears with special hours; at 280 that one still wraps but both lines sit 7px inside the bar.
- Verified live on / and /schedule-appointment at 280/320/390/1440: one line each.

### Process tabs overflow flags (2026-11-30)

- **Vertical (`.process_tabs_wrap`, 1024-1040px):** not a bug. The reveal in `initProcessSection` starts each card's content at `y: 20` and rises to 0 (~1.3s after trigger) while the card fades in from 0, so card 3 is briefly 20px under the wrap's clipped edge. The 2px on cards 1-2 is the progress bar at `bottom: -2px`. Left as is.
- **Horizontal (`.process_tabs_card_wrap`, 991-1008px):** `.process_tabs_card_image` transitioned `all`, so crossing 53em slid `left: 26.625rem -> 0` over 400ms. Class now transitions `opacity, clip-path` only (the tab-state properties). Verified: 50ms after resizing 1040 -> 1000 the image is flush with the card, and the desktop tab cross-fade still runs. Note: GSAP sets inline `transition: none` on these images while it drives the tab cycle, so the class transition only applies when GSAP isn't running.

### responsive-minor-issues-2026-11-30.md triage (2026-11-30)

- **Fixed today (before this report was re-checked):** 280px nav banner wrap; booking widget date row (§5) is now flexible, no 384px minimum.
- **Fixed now:** footer link columns at 200% text size bled off the right edge (`Lower Back Pain` to 452px on 390). Site head: `@container (width < 16em) { .footer_nav_layout { grid-template-columns: minmax(0,1fr) } }`; em follows the user's text size, so normal text keeps 2/4 columns. Verified live: 390 normal 2 cols, 390 @200% 1 col with no overflow, 1440 4 cols.
- **Not a bug:** /reviews CTA "hidden" at 2560. The page grows as images and reviews load (14,720 -> 18,687px), so the stepped scroll never reached the CTA; it reveals once on screen. Blog share buttons and /reviews H2s did not overflow at 200% in the re-check.
- **Left on purpose:** inline phone/email/HHS links under 24px tall (WCAG 2.5.8 exempts links inside a sentence; ReviewWave consent links are the embed's). 12px `u-text-style-xsmall` and /new-patients graph labels (design scale; graph already noted 11-29).
- **Open, needs new assets:** 4 mobile hero images are only 390px wide and stretch 2-2.6x on 768-1008px tablets (4-5x on retina iPads): `home-hero-mobile` (/), `services-hero-mobile` (lower back, sciatica, herniated disc), shoulder-pain hero, `hero-tertiary-bg-mobile` (forms x2, credentials, privacy, terms). Other 27 heroes are 768-780px+. Fix: re-export these four at ~1080px wide from the Figma frame, same crop, AVIF. Watermark SVGs scale fine (vector); `cta-bg-desktop` at 2560 is ultrawide-only.

### Forms directions steps animate again (2026-11-30)

- /forms and /personal-injury-forms: the "Directions to West End Chiropractic Clinic" steps didn't animate. The section is now a rich-text `<ol>` under a `<p>` heading, but `initFormsEmbedSection` still looked for `.list_item` / `.list_number` and split only h1-h3, so nothing matched.
- gsap.js `5c5812d`: falls back to `.form_embed_layout > .content_text li` when there's no `.list_item`, and splits the heading from a `<p>`. The orange numbers are CSS markers, so they come in with their step. Site footer bumped to `5c5812d`.
- Verified live on both pages: steps rise in one by one (opacity 0 -> 1, y 12 -> 0) when the divider scrolls into view.

### Sharp mobile hero images for tablets (2026-11-30)

- Four mobile hero images were only 390x451, stretched 2-2.6x on 768-1008px tablets (4-5x on retina iPads). Re-cut each from its full-size original at the same framing, 1170x1353 (3x the slot), AVIF 59-113 KB, saved in `assets/hero-mobile-1170/`:
  - `home-hero-mobile-1170.avif` (/), from the Figma original (4094x2108; crop covers 1797px of real width).
  - `services-hero-mobile-1170.avif` (lower back, sciatica, herniated disc), Figma original 4096x2731 (2355px).
  - `shoulder-hero-mobile-1170.avif` (shoulder pain), Marc's `_7R40670.jpg` 2400x1600 (1200px).
  - `hero-tertiary-bg-mobile-1170.avif` (forms x2, credentials, privacy, terms), Figma original 4096x2731 (2094px).
- No upscaling anywhere: every crop has at least 1200px of real pixels. Framing matched to the live images by image matching; checked side by side.
- Swapped in Webflow: Hero Main component image (home) and the "Mobile" prop on each Hero Secondary / Hero Tertiary instance (9 pages). Old 390px assets deleted 11-30 after a scan of every page found no references. Alt text copied over.
- Verified live: all 10 pages load the 1170px file; at 1008px it displays at 0.86x (was 2.58x). Phones also get the 1170 file (no srcset on API uploads), which suits 3x phone screens; ~60-110 KB vs ~12-29 KB before.
- **Designer follow-up:** Hero Secondary and Hero Tertiary still have the deleted lower-back / sign images as their *default* "Mobile" image (no page uses the defaults; every instance now sets its own). If a new page adds either hero without setting Mobile, it will show no mobile image. Set the defaults to `services-hero-mobile-1170` / `hero-tertiary-bg-mobile-1170` in the Designer (the API can't set image defaults).

### Remaining responsive items, round 2 (2026-11-30)

- **/about-dr-morgan hero:** one 488x556 image filled the full-width 1008px tablet slot (2.17x). Re-cut from the Figma original (4096x2731; crop covers 2298px of real width) at 1464x1668, AVIF 79 KB, same framing and colour (checked by fit). Swapped inside the About Hero component; asset `about-hero-1464.avif`, alt copied. Live: 0.69x at 1008, 0.33x at 1440. Old `about-hero.avif` deleted 11-30 (no page referenced it).
- **/reviews category headings at 200% text:** each word is an inline-block for the reveal, so "Pregnancy"/"Headaches" (340-349px at 64px) couldn't fit a 294px column. Page head: `@container (width < 14em) { .reviews_header h2 { font-size: min(2rem, 100cqi / 6.2) } }`; only matches large text on narrow screens. Live: normal 32.6px unchanged, 200% now 47px and inside the column.
- **Blog share buttons at 200% text:** `.blog_share_list` was `nowrap` (5 x 80px ran to 512px). Blog template head: `flex-wrap: wrap`. Live: 2 rows at 200%, 1 row at normal.
- **Left on purpose (unchanged):** inline phone/email/HHS links under 24px (WCAG 2.5.8 inline exception; ReviewWave consent links are the embed's), /new-patients graph at 280px, and 1440px desktop backgrounds on 2560px screens (ultrawide only).

### Nav fixes from the stress test (2026-11-30)

- **Typo:** "Tai and Gabb keep your visits easy and on time." -> "Gabby" (Menu component; desktop + drawer).
- **Hover then click closed the menu (desktop >=1440):** Webflow opens these dropdowns on hover and toggles on mouseup, so the click after a hover closed it. gsap.js `6b2e6b4` stops that mouseup when the menu is already open; moving away still closes it. Keyboard Enter/Space still toggle.
- **Drawer with a mouse (<1440, e.g. 1366 laptops):** hover opened the accordions and the click closed them. Hover events are now ignored inside `.nav_mobile_wrap`, so click opens and click closes. Touch phones unaffected (tap opens, tap closes; checked at 390 with touch).
- **ArrowDown:** on a desktop trigger it now opens the menu and focuses its first link (Escape closes as before).
- **Short screens (1440x500/550), not a bug:** `.nav_dropdown_mega_scroll` already caps the panel to the screen and scrolls (with `data-lenis-prevent`); the wheel reaches the last Conditions link. The stress test measured link positions without scrolling.
- **Escape in the drawer, not a bug:** closed it at all 7 sizes tested. The "stuck orange label" didn't reproduce either.
- Site footer bumped to `6b2e6b4`; all verified live.

## Nav dropdown switch: Tedy-style morph (2026-11-30)

- Moving between About, Services and Conditions no longer slides the content sideways. The white panel eases to the new height (0.4s, power2.out) and the old and new content crossfade in place (0.2s), the same feel as the Tedy reference nav.
- Native Webflow dropdowns kept underneath, so keyboard, screen reader and the click/ArrowDown fixes are unchanged. Panels stay full width (WEC's are mega panels), so Tedy's sideways panel follow and pointer arrow were not ported.
- Verified on staging at 1440: About to Conditions, height 408 to 579px, crossfade done by ~200ms, no transform on the content.
- Site footer bumped to `e8ad721`.

## Home intro video loads only when the modal opens (2026-11-30)

- The Intro component's HTML Embed had the YouTube URL in `src`, so the browser loaded the player on every home page view, before `gsap.js` could strip it. The embed now uses `data-src` (and a real title), which the existing modal script already reads.
- Verified on staging: zero YouTube requests on page load; opening the modal loads `embed/SXer3feK3-Y?...&autoplay=1&rel=0`; closing removes `src` again.

## Google Maps iframes lazy-load (2026-11-30)

- Added `loading="lazy"` to the iframe inside the shared **iFrame** component (Visual group, 10 instances: the Contact section map and any other iframe embeds). `src`/`title` prop bindings unchanged.
- Verified on staging: home page sends 0 Maps requests on load (map sits ~11,300px down) and loads it on scroll. On /schedule-appointment the map is only ~2,000px below the fold, inside Chrome's native lazy-load distance, so it still loads early there; that's browser behaviour, not a miss.

## Personal injury "Find it" photo matches Figma (2026-11-30)

- Swapped the "Find it" card image on `/services/personal-injury` to Marc's touched-up final `_7R40652` (Dr. Morgan pointing at the X-ray with two patients), the photo in the Figma frame.
- Centre crop of the 2400x1600 final at the slot's 774x758 aspect, exported 1548x1516 AVIF (90 KB). Asset `6b0d588b9988411c390ba3e8`, alt text set, filed in the old image's folder. The final is cropped tighter than the raw Figma used, so the framing is slightly closer than Figma's.
- Old asset `6b03cae2270a43e4717821ac` is no longer used on that card; not deleted.
- Verified live at 1440.

## Hero images sharp on tablets (2026-11-30)

- Mobile hero images show full width up to 1024px, but Webflow wrote `sizes` from the Designer's mobile width (390px Hero Tertiary, 780px Hero Secondary, 488px About Hero). Tablets and small laptops got a 390-800px file stretched to the screen (e.g. `/forms` at 1000px: 390 -> 1000).
- `sizes` is a reserved attribute in Webflow, so a small script at the top of the site head sets `sizes="100vw"` on `[data-hero-image="mobile"]` (About Hero: `(min-width: 64em) 50vw, 100vw`) as the parser adds each image, then disconnects at DOMContentLoaded.
- Verified live at 390/768/1000/1440 on /forms, a condition page, /about-dr-morgan and home: every hero now loads a file at least as wide as it renders. Phones pick the same file as before; tablets may fetch the small file once from the preload scanner.
- Not covered: images that only exist as small files (no larger variant to pick), e.g. the CTA mobile background and reviews banner mobile (390px, stretched to 768 on tablets), the home Casey card and new-visit photo (488px), auto accident intro (430px). These need larger exports.

## Small images re-exported at full resolution (2026-11-30)

Five images only existed as 390-488px files and were stretched on tablets. Re-cut from the originals at the exact same framing and aspect, AVIF, alt text and folders copied from the old assets:

| Image | Where | Old | New | Source |
|---|---|---|---|---|
| Casey portrait | Home, Team section | 488x549 | 1400x1575 (63 KB), `6b0d60855c49e1cc9e61ce3f` | Figma raw (4096) |
| X-ray consult | Home, Process section | 400x400 | 1400x1400 (75 KB), `6b0d6086ceb4ba98108299ca` | Figma raw (4096) |
| Clipboard | Home, New Visit section | 488x476 | 1400x1366 (39 KB), `6b0d6086377477a8b6abe411` | Figma raw (4096) |
| CTA background, mobile | CTA component (31 pages) | 390x561 | 1170x1683 (185 KB), `6b0d608607f7f0fa28be7eac` | Figma raw `lb-a` |
| Sign banner, mobile | Reviews CMS component | 390x503 | 1170x1509 (79 KB), `6b0d60863c04acb2c3173907` | Figma raw `sign-a` |

- Verified live: at 768/1000 every one now loads a file wider than it renders (e.g. Casey 1400 -> 840, CTA 1170 -> 768).
- Not done: the auto accident intro photo (430x620, black shirt with clipboard). Its original isn't in Figma, Marc's finals or the WordPress set.
- Old assets left in Webflow, not deleted.
- Follow-up: the 53-page scan found the old sign banner still on `/conditions/pregnancy-chiropractic`, inside the separate **Reviews Static** component. Swapped it to the new banner too. All five old assets are now deleted (soft delete); none of the 53 pages referenced them.
- Also re-exported the clipboard "after booking" photo (488x580 -> 1400x1664, 41 KB, asset `6b0d6485204628da6829e7ea`) from the same 4096px Figma original, exact framing. Swapped in the **After Booking** component (`/schedule-appointment`) and the **Split Uneven (Image Right)** instance on `/services-treatments/auto-accident/car-accident-insurance-options`. Old asset `6b03cbbcfe20067cd1ad0641` deleted after a scan of 38 pages and 15 posts found no references.

## fetchpriority="high" on above-the-fold hero images (2026-11-30)

- Added `fetchpriority="high"` to the hero image in every hero component: Hero Main and Hero Secondary/Tertiary (both mobile and desktop copies), About Hero, Team Hero (first portrait), Appointment Hero background, Thank You Hero background.
- Mobile/desktop pairs keep their loading as before (mobile `eager`, desktop `lazy`), so phones still never download the desktop copy and the desktop copy only loads at >=64em.
- The single-image heroes (About, Team first portrait, Appointment, Thank You) were `loading="lazy"`, which cancels most of the priority boost, so they're now `loading="eager"` too.
- Verified in the live HTML on /, a condition page, /forms, /about-dr-morgan, /our-team, /schedule-appointment and /thank-you.

## Blog post template: CTA band + no self-links (2026-11-30)

From qa-report-2026-11-30 item 1-5.
- **CTA band:** added the shared CTA component between "Keep reading" and the footer, heading "Ready to figure out what's going on?" (Figma Resource Post frame), Book Your Visit (-> /schedule-appointment) + Call (512) 472-1116. Applies to all 15 posts.
- **Current post no longer listed in "Most read" / "Keep reading":** the API can't set Webflow's "exclude current item" filter, so the lists fetch one extra post (Most read 5 -> 6, Keep reading 4 -> 5), template head CSS hides the extra one, and a footer script removes the card that links to the current page. Without JS the lists render as before. Proper fix later: tick "exclude current item" on both lists in the Designer and drop the script/CSS/limits.
- Verified on 3 posts: Most read shows 5 other posts; Keep reading shows 4 others, except on posts whose topic only has 3 other posts (e.g. how-to-document-injuries-for-a-claim shows 3).

### 200% text size: headings clipped on narrow screens (2026-12-01)
From qa-report-2026-11-30 item 9 (WCAG 1.4.4).
- At 390 with 200% text, single long heading words ("chiropractic", "Downtown", "Certification", "Compliance") were wider than the 294px column and were cut off. Home had more than the report listed (team, services, car accident, map headings).
- Fix: a new embed in the **Global Styles** component: `@container (width < 14em) { .page_wrap :is(h1, h2, h3, h4) { font-size: min(var(--_text-style---font-size), 100cqi / 7) } }`. The em condition follows the user's text size, so it only matches large text in a narrow column; it can only shrink a heading, never grow it.
- Verified live on /, /reviews, /credentials-compliance: 390 @200% headings 64px -> 42px with no H1/H2 overflow; 390 normal and 1440 unchanged (33.3/32.6px and 48/40px).
- Still clipped at 200% on home (not in the report, different cause): small card titles inside side-by-side layouts that don't stack: team card names, "How it works" step titles, review author names. Needs those layouts to stack at large text.

### Condition pages: "Find it, fix it" tab photos match Figma mobile (2026-12-01)
- Figma mobile frames use one photo per step on every condition page: Find = X-ray monitor, Fix = smiling patient in blue polo, Keep = Dr. Morgan adjusting a patient face-down. Staging had Fix and Keep the other way round.
- Exported both straight from Figma at 3x of the 342x292 mobile slot (1026x876, sources are 4096px), AVIF q62: `condition-fix-it.avif` 6b0e61b455c012b143710c88 (62 KB), `condition-keep-it.avif` 6b0e61b421781a5c5323f166 (47 KB). Alt text set on the assets (cards inherit it).
- Card Process Image prop swapped: Fix + Keep on Shoulder, Headaches, Migraines, Tech Neck, Neck, Hip; Keep only on Herniated Disc and Sciatica (their Fix photos are page-specific and stay).
- "Find it" photo was already right (same X-ray monitor photo as Figma). The QA report's "patient on the table" was the desktop tab autoplay caught mid-cycle.
- Not touched: Lower Back Pain and Auto Accident (no condition mobile frame checked), service pages (own photos). Old `service-processes-2/3` assets are still used by other pages.
- Verified live: all 8 pages serve the new files, alt text correct.

### 200% text size: sitewide reflow for cards, buttons and rows (2026-12-01)
Follow-up to the heading fix. Full sweep of 40 pages at 390 with 200% text (with scroll-reveal sections forced visible, which the first sweep had skipped) found ~20 component patterns clipping text, all the same cause: a rem-sized image, number or icon beside text in a flex row that would not wrap.
- Global Styles embed (same embed as the heading rule, now one block, all inside `@container (width < 14em)` so normal text is never touched):
  - h1/h2 capped at `100cqi / 7`, h3-h6 at `100cqi / 8.5`, review author names at `1.2rem`.
  - Stack text below the media on large text: team cards, "How it works" steps, review author rows, cost list, contact list, location address, resource cards, featured tags, new-patient timeline, legal cards, primary cards, resources topic header and filters, heading_wrap.
  - Buttons: equal-width min-width removed, side padding 1rem, label allowed to wrap. Filter chips allowed to shrink.
  - `overflow-wrap: break-word` on text (breaks a word only when it cannot fit on a line by itself); `anywhere` only on the legal URL and filter chip text.
- Rejected on the way: wrapping every flex row (broke hero text and other layouts) and a blanket `min-width: 0` (split ordinary words mid-word).
- Verified live: 390 @200% 0 clipped text on home and forms; 390 normal and 1440 font sizes unchanged. Left as is: the /resources topic slider's peeking next card (by design, same at normal size). Single long words in narrow boxes (terms TOC "Indemnity", forms "INDEMNIFICATION", some "Headaches" chips) now break instead of being cut off.
- Not covered: the nav logo shrinks very small at 200% because the phone and menu buttons are rem-sized (nothing clipped).

### Lower Back Pain and Auto Accident tab photos vs Figma mobile (2026-12-01)
- Lower Back Pain: Find already the X-ray monitor photo. Fix/Keep were swapped like the other conditions; now `condition-fix-it` / `condition-keep-it`.
- Auto Accident hub: Figma Fix = Dr. Morgan adjusting a patient's hip, Document = hands typing visit notes. Staging had the generic smiling-patient and upper-back photos. Exported both from Figma at 3x of their mobile slots (342x368 -> 1026x1104, 342x292 -> 1026x876), AVIF q62: `auto-accident-fix-it.avif` 6b0e68a6d89ce0c126e6d6b9 (74 KB), `auto-accident-document-it.avif` 6b0e68a636c0960bd76dcacf (33 KB), alt text on the assets.
- Why See a Chiropractor After an Accident: Fix and Document already matched Figma; Find was the spine-model consult photo, now the X-ray monitor photo (`service-processes-1`, same shot Figma uses).
- Verified live on all three pages.

### 200% text size: mobile nav logo (2026-12-01)
- At 390 with 200% text the phone and menu buttons doubled to 96px (3rem) and squeezed the logo from 150px to 38px.
- Added to the same Global Styles large-text block: the two nav icon buttons stay a fixed 56px (above the 44px tap-target minimum, icon 28px), tighter gaps, and the logo flexes up to its normal 9.375rem.
- Verified live: 390 @200% logo 154px wide (normal 150px), buttons 56px; 320 @200% logo 84px and still aligned with the page margins. Normal text at 320/390/768 and the desktop nav at 1440 unchanged.

### Corey's 11-30 replies: items 1 to 8 (2026-12-01)
1. **Add to Calendar (thank-you):** the old script looked for `a[aria-label="Add to Calendar"]` but the button renders as a `<button>`, so nothing happened. Page footer script now opens a Google Calendar event on click (booked time from `?date=&time=`, 30 min, America/Chicago) and adds a "Using Apple Calendar or Outlook? Download the event" link under the buttons that downloads an .ics (with an America/Chicago VTIMEZONE). Both hidden when the URL has no time. Tested: click opens Google Calendar, .ics downloads and parses.
2. **Booking dropdown dark on dark:** the white booking card inherited `color-scheme: dark` from the dark hero, so native dropdown lists drew dark while Webflow's base CSS sets option text black. `embeds/reviewwave.css`: `color-scheme: light` on the card plus explicit select/option colors. Commit 638f860 (only this change; the uncommitted min-height edit in the file was left out), jsDelivr pin bumped on the Schedule page head. Could not open the dropdown from here (it doesn't show on the first step outside the US); verified the card now computes `color-scheme: light`.
3. **Credentials notice as text:** the 620px notice image is replaced by real text in the Credentials Compliance Content component: English and Spanish (`lang="es"`), board name, address, site link, both phone numbers and the attention line, styled with the page's existing legal classes. Small scoped style embed for spacing. Old asset kept in the library.
4. **Complaint link:** "File a Complaint" button now goes to `https://www.tbce.texas.gov/complaint-information.html`.
5. **Verify My Insurance → /insurance:** done on the menu (every page), every condition page's cost section, process sections on Sciatica, Herniated Disc, Migraines, Digital X-ray, plus New Patients, Pregnancy and Digital X-ray cost sections. The /insurance page's own "Not sure if you're covered?" CTA stays on booking (linking it to itself would do nothing). A Migraines "Book Your Visit" got repointed by mistake mid-way (different element order on that page) and was put back; verified live that no Book button points anywhere but /schedule-appointment.
   - Home hero, home Insurance section, and the process-section button on Lower Back Pain, Hip, Neck, Tech Neck, Shoulder and Headaches were set in the Designer (the API can't edit component definitions or default slot content). Final live check over 25 pages: all 54 Verify My Insurance buttons go to /insurance (except the /insurance page's own CTA), all 207 Book buttons go to /schedule-appointment.
6. **/new-patients graph:** plan label reads "Not all the way back to high school, but well above where you started." "Normally $165" was already off.
7. **Redirects:** `/contact.html` → `/schedule-appointment` (301); `/online-hot-tub-prescriptions` kept as its own page (removed from the import, old Yoast URL now points to it); `/services-treatments/`, `/testimonials-category/*` and `/dev` marked approved. `seo-export/` CSVs and README updated, import still 84 rows.
8. **llms.txt:** "Casey Morgan D.C." with no comma everywhere; insurance adds UMR, Surest, Meritain, Curative and WebTPA (no Cigna); decompression "$75 per session, cash (not billed to insurance)". Articles section kept pending Corey's question (are the 15 posts going live at launch?). Hot tub page not in the file.

### Redirects re-imported on staging (2026-12-01)
- Old staging rules for `/online-hot-tub-prescriptions` → `/` and `/contact.html` → `/mailto:...` removed; `seo-export/redirects-webflow-import.csv` (84 rows) imported and published.
- Verified live: all 84 sources return 301 to the right target; every target loads (200) except `/online-hot-tub-prescriptions`, which is 404 until the hot tub page is built. `/contact.html` → `/schedule-appointment` confirmed.

### Verification tags and schema URLs (2026-12-01)
- Site head: Google Search Console (`JuWRygIyBxJ_vLcl9iiPUiMvhiD0rt93NXETXLlrTvc`) and Bing (`B21166683C04CF2661C7BBB5CE5A1026`) verification meta tags, copied from Yoast so both properties stay verified after cutover.
- The business schema already existed (site-wide `Chiropractor` + `WebSite` in the site head, `AggregateRating` on /reviews) with the corrected hours, coordinates and Instagram; the launch checklist item was stale. Its URLs and `@id`s used `www.`, but the live site redirects www to the bare domain, so every schema URL now uses `https://austin-chiropractor.com/`: site head, /reviews, blog template, and the breadcrumbs on Tech Neck and the four car accident articles.
- Blog template `BlogPosting`: `mainEntityOfPage` pointed at the old `/resources/<slug>`; now `/post/<slug>`. Author "Casey Morgan D.C." (no comma).
- Verified live on 39 pages: every JSON-LD block parses, no `www.` URLs, no `/resources/` post paths.
- Note: /reviews `reviewCount` (265) is static in the page schema; update it occasionally or it drifts from the synced Google count.

## 12-01: doctor naming pass

Rule (HANDOFF): first mention on a page "Casey Morgan D.C.", then "Dr. Morgan"; no comma. Scanned 53 staging pages (nav, footer and reviews excluded).

- First mention now the full name: /new-patients ("Casey Morgan D.C. asks what hurts"), /services-treatments/auto-accident ("With a crash patient, Casey Morgan D.C. is looking"), car-accident-injury-symptoms (heading "What Casey Morgan D.C. checks after a crash"), what-doctor-to-see ("Casey Morgan D.C. starts every crash exam with how the crash actually happened").
- Herniated vs bulging disc post: summary and meta description now "Casey Morgan D.C. breaks down…" (it shows above the author block and on /resources).
- Comma removed: blog template author block (both spots), /resources featured card, Our Team card (Team List component).
- Meta descriptions: /new-patients and /resources use "Casey Morgan D.C.".
- Left: /credentials-compliance uses "Dr. Casey Morgan" (allowed by the rule). The quote attribution inside the "Why your lower back hurts after sitting" body still reads "Casey Morgan, D.C."; the body holds a Blog CTA Card component, so fix that comma in the Editor rather than through the API.
- Thank You page stays indexed (decision 12-01).

## 12-01: hot tub page fixes (/online-hot-tub-prescriptions)

- All 4 "Start Your Application" buttons now go to https://form.jotform.com/250006220590038 (were /schedule-appointment).
- SEO title "Austin Chiropractor | Hot Tub Prescriptions" and the live meta description restored.
- Page footer code: header, mobile and footer logos lose their href (not linked); `data-calltrk-noswap` on the 888 tel link and every 888-271-7434 text node, set before CallRail's async swap.js runs; the video gets native controls.
- Hero call button: Noman swapped the Button Phone for a Button Main in the Designer; set to "Call 888-271-7434" / tel:888-271-7434. Verified: both call buttons are 888 with noswap, no office number visible on the page.
- Video stays on wec.nomanahmed.io until the DNS move (Noman, 12-01).
- Hero photo: it is the old page's own hero background (`onlline-hot-tub-hero-bg.jpg` on WordPress), so an existing asset; still a 981 KB JPG on staging.
- Card titles no longer auto-hyphenate ("reim-bursement"), page-scoped CSS in the page footer code.
- Telehealth line is linked (added in the Designer) to https://www.flhealthsource.gov/telehealth; the text drops the trailing slash the old page had ("…/telehealth/").
- Motion (page code, head + footer): the site script already animates the two card groups and the split section. A page script adds the same beats to the rest: hero (headline words rise, copy, buttons, divider, trust items, photo wipes open from the copy side), How It Works footnote and button, the warning card wipe, the video wipe and list items, and the fee section (eyebrow, headline words, buttons, call line, divider, fine print). Hero content is hidden from the head only while the script runs, with a 3s fail-safe, a noscript fallback and the site's gsap-not-found class. Reduced motion: no animation, everything shown. Checked at 1440 and 375: no console errors, nothing left hidden after scrolling.

## 12-01: pre-review gap pass

- Home "Pain that won't let up": image moved to the right (Split "Position Desktop" off), matching Figma.
- Home final CTA headline: "Ready to figure out what's going on?" (Figma and homepage-copy.md; was the component default "Find out what is actually causing it"). Home instance only.
- /insurance employers callout: no tinted box, just the orange bar on the page background, more space above (site head CSS, `.employers_wrap .card_quote_element`), matching Figma.
- ReviewWave forms "Get Started" button: site primary style (orange gradient, white, sentence case) via site head CSS on `.rw-btn-consent`. The "Terms of consent" `#` link is ReviewWave's.
- Checked, no change: home card 4 "Desk & Tech Neck Care" follows home-symptom-list.md V2; New Patients "Finding us" content is the Location section (address, hours, parking), as in Figma; the "What this costs" checklist cards are in Figma.
- Not done: /our-team "Half of our Google reviews mention the front desk…" line. Figma's reviews section has no body line, and the Reviews CMS Header slot can't be filled through the API (Designer: drop a Typography Paragraph into the slot). /404 redesign not built yet.
- Home team strip link: "Meet the team" (homepage-copy.md; was "Meet the full team").
- Re-checked the 11-30 QA lists live: nav subtitle, PIP rates line, Pregnancy card copy, step headings, review counts, /insurance step numbering, FAQ Medicaid line, "How soon can I be seen?", area closing lines, HMO comma, thank-you CTA band and the Lorem ipsum post are all fixed. Open: CTA band 505px vs Figma 615px on desktop (site head CSS drafted, not applied).

## 12-02: fixes from the 12-01 QA report

- /resources: filter pills for topics with no articles are hidden (Pregnancy and Posture & Desk Work today), in the same loop that already hides empty topic rows, so they come back when a post uses the topic. Page footer code.
- /resources topic rows: clip-path now leaves 1rem under the cards (`inset(0 -100vw -1rem 0)`), so the date under a three-line title isn't cut. Page footer code.
- Nav (Nav component JS embed): Escape closes a hover-opened dropdown and keeps it closed until the pointer leaves or the toggle is clicked (WCAG 1.4.13). Keyboard open/close already worked. The style rule sits in the JS embed because the Nav CSS embed has bindings the API can't rewrite.
- Process tabs (Services Process JS embed): steps are focusable (tabindex 0 on desktop), Enter / Space switch steps, the active one has `aria-current="step"`, and autoplay pauses while a step has focus (WCAG 2.2.2).
- ReviewWave forms widget (site head CSS): every `.rw-btn` restyled. Get Started, Continue, Submit and the privacy pop-up's Continue in the site's primary orange; Back and signature Undo / Clear outlined navy; all sentence case. The booking widget has no `.rw-btn`, so it is unaffected.
- Verified on staging: no console errors; nav hover/Escape/re-hover, tab Enter/Space/pause, pills, row clip and all six button types checked.
- /services/chiropractic-adjustments cost section: second button now "Verify My Insurance" to /insurance (Noman, Designer), logo grid present. Verified 12-02.
- /insurance "In a wreck?" (first-visit cover): icon bullets now stagger in, the intro line follows the heading, and the copy + button under the list come in last. gsap.js fix 37ceaf8 (only that hunk; uncommitted local gsap.js work left as is), pushed, site footer pin bumped from e8ad721 to 37ceaf8. Verified live; New Patients cover unaffected.
- Nav mega menu shadow: the panel's shadow (0 24px 48px) was cut in a hard line because `.nav_dropdown_mega_scroll` (overflow hidden/auto) was exactly the panel's height. It now has 4.5rem of padding underneath with pointer-events off (the panel keeps them), in the Nav JS embed's style block. Verified live on a light section, across all three dropdowns and the height morph; links still clickable, Escape still closes.

## 12-02: iOS check (iPhone 17 simulator, Safari)

- Mobile menu: opens, accordions expand, menu scrolls, no gap under it after the mega-menu shadow fix (that padding is now scoped to `.nav_desktop_wrap`).
- Booking widget (/schedule-appointment): loads, New Patient step works. Its text fields were 14px, so iOS zoomed the whole page on focus. Site head CSS now sets ReviewWave fields to 16px on touch screens only (`@media (pointer: coarse)`); desktop keeps 14px. Re-tested: no zoom.
- /resources: filter pills scroll sideways and filter correctly (New Patients, Sciatica), empty topics hidden, featured slider Next works (01 to 02 / 05), row dates not cut.
- Home intro video modal: the close X was behind the video (`.intro_modal_content` is z-index 3, the X had none). Site head CSS: `.intro_modal_close { z-index: 4; }`. With the X on top, tapping it on iOS also opened the menu underneath (Safari's late click lands after the modal hides). Site footer script: on a tap of the X, cancel that late click and send the close click directly. Re-tested: modal closes, menu stays shut, menu still opens/closes normally.
- /forms: widget renders with the site's buttons.
- Not re-checked on iOS (checked on desktop before): FAQ accordions, process tabs on mobile, /online-hot-tub-prescriptions.
- Open, Designer only: Conditions menu "Neck Pain" icon is a laptop SVG with no viewBox, so it crops to a "C". Figma uses the standing-figure icon (same as Lower Back Pain). Swap the Icon instance in the Menu component.
- ReviewWave forms widget (/forms, /personal-injury-forms) now matches the site's Webflow form components, measured from the Contact Form placed on /forms. Fields: 48px, 8px radius, 20% navy border, transparent fill, 60% placeholder, navy focus outline. Labels: 16px/500. Selects: same box plus the component's chevron. Checkboxes and radios: 1.6rem box beside left-aligned 14px/600 text, navy fill with a white stroke check when checked (the widget's own svg and orange dot hidden). Section headings: 20px bold, left. The two consent checkboxes share one column. Site head CSS scoped to `.rw-form-wrap`, so the booking widget (`.rw-sched-wrap`) is unchanged (checked). The dashed box around the form is the site's own `.form_embed_code`, left as is.
- ReviewWave form spacing: padding inside the dashed card (on `.step-wrap`; padding the step itself shifted the content left because the widget slides steps by width), 1.5rem between fields, 1.5rem above section headings, looser checkbox rows, and a 1rem gutter between columns from 768px up (phones keep the widget's stacked layout). Choice-box rows lost an extra list margin; multi-line checkbox labels now top-align with their box. Content sits 43px from each side of the card on desktop, 22px on a phone.
- ReviewWave form alignment: inputs in a row now line up when one label wraps to two lines (text fields are flex columns with the input pushed to the bottom). The five empty HTML blocks ReviewWave leaves at the end of the step are hidden, so the gap above Continue dropped from 164px to 44px. Continue lines up with the field edge. Card padding raised: content 57px from each side on desktop, 27px on a phone.
- iOS check of the restyled ReviewWave form (iPhone 17 simulator): consent ticks, Get Started, fields, radios, checkboxes, smoke group, medication fields and Continue all lay out correctly at phone width, with even card padding. One fix from it: ReviewWave squashed the "Your Health History" heading box to 14px (its text sits in nested spans), so the words ran into the paragraph under it. Headings now have `min-height: 1.3em`; re-checked on iOS.

## 12-02: alt text audit

- Live pages (62 crawled: every static page, 23 blog posts and topic pages, /404): no image is missing an alt attribute. 70 images have an empty alt, all decorative: section watermarks, hero background photos behind text, the review-avatar stack beside the star rating, topic icons, the Google "G", the 404 illustration. The Webflow `placeholder.svg` card images on 23 pages are hidden (0×0). The ReviewWave logo, which ships with no alt, is patched by the site footer script.
- Asset library: 143 of 363 assets have no alt set: 76 social-share (og-*) images, 31 icons/decorative SVGs, 18 avatars, 11 hero backgrounds, 5 favicons, 2 pregnancy-timeline backgrounds. None of them are shown on a page without alt: social images and favicons never appear as `<img>`, and the rest render as decorative (empty alt) or take their alt from the CMS (reviewer names). No change made.

## 12-02: Safari process tabs image

- Process tabs ("Find it, fix it, keep it from coming back") on desktop: in Safari the image's top corners were cut into big curves. The component reveals the active image with `clip-path: circle(calc(150% * state))`, and Safari works out that percentage as a smaller circle than Chrome does, so the circle's edge cut into the corners. Site head CSS now uses `circle(calc(75vmax * state))` from 53em up. It is the same size as Chrome's 150% at desktop widths, so the reveal looks and times the same; phones keep the component's own `clip-path: none`. Checked in Chromium (active image 1080px circle on a 786×770 image, tabs still switch). Not seen in Safari yet: the Safari window is in a full-screen Space I can't screenshot.
- Follow-up: neck pain still showed the cut corner in Safari after the CSS fix. The cause was the image itself: `condition-fix-it.avif` (the "Fix it" photo, man in the blue polo) has an off-white rounded top edge and a 6px off-white strip at the bottom baked into the file. Cropped off the top 72px and bottom 7px (1026×876 to 1026×797, 43 KB), uploaded as `condition-fix-it-v2.avif` with the same alt text, and set it on the "Fix it" Card Process instance on the six pages that use it: neck pain, tech neck, lower back pain, headaches, migraines, hip pain, shoulder pain. Published; all seven serve the new file. Old asset deleted after checking no published page referenced it.

## 12-02: Safari (WebKit) pass, whole site

- Method: Playwright WebKit 26 (Safari's engine) and Chromium side by side, 39 pages at 1440px and 390px. Scrolled each page so lazy images and scroll animations ran, then measured every section, checked for horizontal overflow, broken images, JS errors and hidden text, and compared full-page screenshots section by section.
- Clean in WebKit: no horizontal scroll, no broken images, no JS errors on any page. Section heights match within a few px of text wrapping (WebKit wraps a word earlier here and there; legal pages up to ~230px shorter on phones for the same reason).
- Hidden text WebKit reports is all deliberate: the "On this page" floating button hides at the top of legal pages, inactive slider slides are faded out, the new-patients graph labels reveal as it plays.
- Fixed: /online-hot-tub-prescriptions video showed a grey box in Safari (no poster, and Safari draws no frame with `preload=metadata`). Video URL prop now ends in `#t=0.1`, so Safari loads and shows the frame at 0.1s. Verified in WebKit at both widths. It is the only video on the site.
- Checked and fine: process tabs (one screenshot caught the image mid-transition; live it renders), Google map (lazy iframe, loads on scroll), nav (same transparent state at the top in both engines).

## 12-02: iOS Simulator pass (iPhone 17, iOS 27.2, Mobile Safari)

- Scrolled through in real Mobile Safari, screen by screen: home (every section), lower back pain, sciatica hero, resources, online hot tub prescriptions, thank-you. Layout, images, sliders, process tabs (stacked cards on phones, new "Fix it" photo shows), timeline, FAQ, insurance logos, reviews and footer all match the WebKit 390px pass. Earlier iOS checks this session still stand: menus, booking widget, resources filters, intro video modal, ReviewWave forms.
- Map: blank until it scrolls into view and loads (lazy iframe); loads and shows the pin on iOS.
- Hot tub video: shows its first frame on iOS now (the `#t=0.1` fix).
- Fixed: bouncing past the bottom showed white under the dark footer. Root background is now the footer's bottom colour (`html:root { background-color: rgb(25, 53, 72) }` in site head; `html:root` because the theme embed sets `html` background later in the page). Body stays white; checked on /, /404, /resources, /reviews. The strip behind Safari's bottom toolbar is now dark. During the rubber-band pull itself iOS still paints white (it uses the body background there); left as is.
- Not iOS-only, flagged: the nav has no background between roughly 100px and 300px of scroll, so the hero headline slides under the logo for a moment (same in Chrome). Needs a nav background from the first pixel of scroll, a site-wide Navbar change.
- Fixed (follow-up): nav background now grows in on the first pixel of scroll in 0.2s (`animations/gsap.js`, commit ef255f6); it waited for the 36px banner and took 0.5s, so hero text slid under a see-through nav. Footer script pin moved 37ceaf8 to ef255f6. Checked 8 pages in Chromium and WebKit at 1440 and 390: no JS errors, nav full height 300ms after a 10px scroll, no button overflow.
- Note: commit 56ec5ed ("docs: log tech neck…") was made with `git commit -a` and swept in uncommitted local work already in the tree: `.gitignore`, `animations/gsap.js` (resize throttling, button-label fit refactor), `animations/gsap.min.js`, `embeds/reviewwave.css` (booking card min-height for CLS). The gsap.js part is now live through the ef255f6 pin (checked above) and kept, per Noman; reviewwave.css stays pinned at 638f860, so that part is not live. `gsap.min.js` is not used by the site and was not rebuilt for ef255f6.

## 12-02: last check against the task spec

- Pass: all 39 pages 200, one visible H1 each, meta descriptions, no image without alt, no lorem text; (512) 472-1116 everywhere (hot tub page's 888 and regulator numbers on legal pages excepted); Aloha booking with Existing Patient going to theschedulingapp.com/WestEndChiropractic; quiz removed from the homepage; spec redirects herniated-disc, arthritis, /scheduling/, /scheduling-1/new-patient/ work; auto accident URLs kept; Search Console tag in; old GTM-MTDRQTX absent; synced reviews all 5-star.
- `/family-care/` (named in the spec) returned 404. Added `/family-care -> /conditions/pregnancy-chiropractic` to `redirect-map-v2.csv` and `redirects-webflow-import.csv` (84 rows); needs adding in Webflow Site settings (no redirect API).
- `sitemap.xml` 404: Webflow refuses sitemap controls on this site ("Site plan doesn't support"), so it comes with the paid site plan at launch. Verify at cutover.
- GTM-PKW9T35C is not on staging (goes in at launch). The review message must not say tracking is installed.
- Footer hours use en dashes ("Monday – Thursday"); the spec bans em dashes only. One review has an em dash (kept word for word, as agreed).

## 12-02: Firefox pass

- Playwright Firefox 144 against Chromium, 39 pages at 1440px and 390px, same section-by-section method as the Safari pass. No horizontal scroll, no broken images, no JS errors. The only Firefox-only console message is a third-party `_cfuvid` cookie rejection (Cloudflare cookie from an embed), harmless.
- Every page is 7-12% taller in Firefox. Cause: the Lumos type styles use `text-box: trim-both cap alphabetic`, which Chrome and Safari support and Firefox 144 does not (`CSS.supports` false). Firefox keeps the normal space above and below each line, so text blocks, buttons (~10px taller) and sections are roomier. Same font (Montserrat Custom), same sizes and line heights; nothing overlaps or breaks. Left as is: it degrades to normal spacing by design.
- Interactions checked in Firefox: mobile menu opens, Conditions dropdown opens, FAQ expands, process tabs switch with the full clip circle, nav background full height 300ms after a 10px scroll, hot tub video shows its first frame, resources filter (Sciatica narrows the list to its one article).
- Phone /reviews full-page screenshot is over Firefox's 32767px limit, so it was measured but not screenshotted.

## 12-02: no word reveal on card headings

- Headings inside cards no longer split into rising words: the catch-all heading reveal in `animations/gsap.js` now skips anything inside a `[class*="card_"]` element (topic page cards, `/categories/*`; the Resources featured card), and the Team page bio cards no longer word-reveal `.card_team_title`. The cards' own rise-in, image wipe and copy fade stay; section headings still animate. Commit d812bd6; footer script pin moved ef255f6 to d812bd6 (only this change between them). Checked 41 pages with the local script: no split headings inside cards, no card title left faded, no JS errors; then on published staging.

## 12-02: backgrounds, wipe clips, team row, See all

- Section backgrounds (`animateHeroBackdrop` in `animations/gsap.js`): every background settles from scale 1.05 to 1 at every size, same as the CTA; was 0.92 up on phones, 1.08 on desktop, 1.15 on the CTA. The Schedule Appointment hero and the Thank You hero had no background animation; both now get it. Measured start scale ~1.05 for all seven background types at 390 and 1440 in Chromium and WebKit.
- Image wipes: the rounded `inset(... round 1rem)` clip-path stayed on images after their wipe, so full-bleed images (About hero on phones) kept rounded corners. `mountScrollTrigger` now clears `clipPath` from every element a section timeline wiped once that timeline finishes; CSS radius still applies where the design has it. No inset clip left on 14 pages at 390 and 1440 (Chromium, WebKit).
- Card titles: Team bio names keep their word reveal (Noman's call); small article cards stay static.
- Commit 854f994; footer script pin moved d812bd6 to 854f994.
- Team page hero (site head CSS): below 64em the three photo cards scroll sideways edge to edge with snap, site gutter before the first and after the last card, no scrollbar. Desktop unchanged. Checked at 390 and 768 in Chromium and WebKit; no page-level sideways scroll.
- Resources topic rows (site head CSS): "See all" keeps its width on one line (`flex-shrink: 0; white-space: nowrap`), the topic name wraps instead. Not reproducible at 351-430px in Chromium, WebKit or Firefox; the wrap on Noman's phone likely comes from font scaling, which this covers.
- Test note: Playwright WebKit throws `[object Event]` on /resources whenever request interception is on (blob URLs fail); same with the unchanged live script, so not a site error.
- Verified on published staging: pin 854f994, About hero clip none, team row scrolls and snaps, 3 team names split, See all no-wrap, no errors.

### Schema, category metas, empty topics, topic arrows (2026-12-03)
- **Page schema:** static FAQPage on all 26 pages with an FAQ section (Q&A copied from the live accordion) and BreadcrumbList on the 4 `/services/*`, 8 condition pages and the auto hub (Home > Page). Tech Neck and the 4 auto spokes keep their 3-level breadcrumb in the same `@graph`. Written to each page's JSON-LD setting.
- gsap.js `addFaqSchema` (in-browser FAQPage, 11-29) now skips pages that already have a static FAQPage, so there's one FAQPage after JS runs (`c23f25f`, pin bumped). The static copy doesn't follow CMS FAQ edits; it's a fallback for any page without one.
- **Category metas:** all 8 topic meta descriptions now say "Casey Morgan D.C." (no comma).
- **Empty topics:** Pregnancy and Posture & Desk Work unpublished (both 404 now; /resources already hid their rows and pills). Posture was the "Also filed under" on *Why your lower back hurts after sitting*, which blocked unpublishing and linked to the empty page; removed from that post (still filed under Back Pain + Sciatica). Republish both topics when they get a post.
- **/resources topic rows:** each row gets a copy of the featured slider's Button Arrow pair next to "See all" (Resources page footer code). Shown from 768px when the row has more cards than fit; hidden on phones (swipe). Labels "Previous/Next Back Pain articles". Verified at 1440: only Back Pain shows arrows, two Next clicks bring card 6 fully into view and Next disables.

### QA 12-03 minor items (2026-12-03)
- **Upscaled cover images:** gsap.js `fixCoverImageSizes` measures each `object-fit: cover` image once it loads; if the file is smaller than the cropped box needs, it sets `sizes` to the real width and the browser fetches a bigger file. Condition "How it works" background at 390 now loads `-p-1080` (needs 1004px) instead of `-p-500`. Verified no upscaled images on home and Sciatica at 1024, Sciatica 768, Migraines 768/320, Sciatica 390. Cost: an undersized image is fetched twice (small one first).
- **Tap targets:** site head CSS. Post "More on <topic>" link 22 -> 24px; ratings-only reviews badge (Pregnancy reviews section) 14 -> 24px.
- **Duplicate SVG ids:** gsap.js `uniqueSvgIds` renames repeats (blog share icons' `clip0_16434_*`) and their `url(#)`/`#` refs in the same SVG. Post now has 0 duplicate ids and every clip-path resolves. Runtime fix; the static HTML still repeats them (source is the share icon embeds, Designer-only).
- **Process tabs:** no change. The component script already sets `aria-current="step"` on the active card as it changes (autoplay, click, keyboard); QA prompt now says so.
- **/404:** QA prompt updated: uses the new design. `docs/qa/qa-prompt.md` is now tracked in git.
- gsap.js `9a61fcc`, pin bumped, staging published.

### Process tabs wait until on screen (2026-12-03)
- The "Find it, fix it" autoplay started at page load, so by the time you scrolled to it the cycle was mid-way. The Services Process component embed (15 pages) now uses an IntersectionObserver: step 1's image fade and the 4s autoplay start when the section's top passes 70% of the viewport, and autoplay pauses when it scrolls away (resumes where it was). Click/keyboard/focus-pause unchanged.
- Verified at 1440 on Sciatica: still step 1 after 9s off screen, step 1 on arrival, step 2 four seconds later, unchanged after 9s scrolled away.

### Blog copy-link feedback (2026-12-03)
- The copy button copied the link but showed nothing: the post template script flashed "Link copied" into `.blog_share_label`, and the "Share" text is `.blog_label`. Selector now matches both (Blog Posts Template footer code). Verified: label reads "Link copied" for 2s then "Share", announced via aria-live, clipboard holds the post URL.

### Ascension SmartHealth logo as SVG (2026-12-03)
- The insurance logo row's Ascension logo was a blurry 248x80 raster. New SVG: the vectorized "ASCENSION" mark from Figma (node 16929:27141, fill #525252) plus the "SmartHealth®" line underneath ("Smart" Helvetica Neue Bold, "Health" Regular, outlined to paths), right-aligned to the wordmark like the original.
- Two sizes matching the old files: grid 248x80 (`6b1116373fed4663ef40ab92`) and marquee 214x80 (`6b1116880c5c94c5085ad628`). Swapped in the Insurance Logos component (17 instances): the grid image and all 4 marquee copies. Alt text unchanged ("Ascension SmartHealth logo").
- Source kept locally in `assets/` (gitignored): `ascension-smarthealth*.svg` and `ascension-smarthealth-build.py`, which rebuilds them from the Figma export. Old raster assets left in the library.
- Verified live: home, /insurance (grid) and Sciatica (marquee) serve the SVGs; checked at 1440 and on iPhone (WebKit).

### Sharp insurance logos (2026-12-03)
- Every logo in the insurance row was a 1x raster (248x80 shown at 248x80), soft on retina screens and phones; the marquee copies were 1.67x on phones.
- Rebuilt 11 of 12 from the Figma Insurance Logos component (16858:26190), all in the current logo grey #444444 on transparent:
  - SVG (from Figma vectors): BlueCross BlueShield, Humana, Curative, Surest, UMR, Medicare.gov, plus Ascension SmartHealth (re-coloured from #525252 to match).
  - 3x AVIF (Figma's sources are 546-2000px): UnitedHealthcare, Ambetter, WebTPA, Meritain.
  - Grid 248x80 and marquee versions (same widths as the old marquee files) for each. Swapped all 55 images in the Insurance Logos component (17 instances). Alt text re-set on the new assets (the images take alt from the asset; the first publish went out with empty alt for a few minutes).
- **Aetna still soft:** Figma only has it as a 186x36 raster, smaller than it's shown. Needs a vector or large source (e.g. vectorize it in Figma like Ascension).
- Medicare.gov and Meritain are now the same grey as the rest (were lighter).
- Source files and the build script are in `assets/insurance-logos/` (gitignored). Old assets left in the library.

### Image hover zoom after reveals (2026-12-03)
- The home intro video thumbnail (and any revealed image) didn't zoom on hover: `.image_element` zooms with a CSS transform off the hover trigger, but the GSAP reveal left an inline `transform: translate(0,0)` that overrode it.
- gsap.js `mountScrollTrigger` cleanup now also clears transform props on `.image_element` reveal targets once the timeline finishes (all such reveals end at scale 1 / x 0, so nothing jumps). `b55c41d`, pin bumped.
- Verified in Chromium and WebKit at 1440: intro image goes scale 1 -> 1.05 on hover; no `.image_element` keeps an inline transform after reveal on home, Sciatica, About, Spinal Decompression.
- **Aetna (follow-up, same day):** now SVG too, from Aetna's own logo file as used on Wikipedia ("1 Heart Aetna logo sm rgb violet.svg", the same brand file the Figma raster came from), recoloured to #444444 and sized like the Figma one (163px wide, centred). Grid 248x80 + marquee 211x80, swapped in the grid and 4 marquee copies, alt "Aetna logo". Shows ™ where the old blurry file had ® (that's the brand file). All 12 insurance logos are now sharp; the only images under 2x left are the license photo on Credentials & Compliance and ReviewWave's own widget logo.

### Mobile menu open animation (2026-12-03)
- The drawer (below 1440px) appeared in one frame. gsap.js now animates it off the menu button's `w--open` class: the white panel wipes down from under the bar (clip-path, 0.55s), the five rows rise in one after another, then Book Your Visit / Call. Closing wipes the panel back up (0.3s) before Webflow hides it. Webflow still shows/hides the menu, so if the script doesn't run it opens as before; skipped with reduced motion. `c73833e`, pin bumped.
- Verified live in WebKit (880 and iPhone) and Chromium: opens, settles with no inline styles left, closes, reopens fully visible, no errors.

### TOC bar <-> FAB content shift (2026-12-03)
- On mobile, when the "On this page" FAB flipped back into the bar, the content under it shifted: the bar went back into the flow straight away and Flip animated its height from the FAB's 56px to 52px. A fast scroll up/down at the swap point could also leave the bar stuck in `<body>` (an older flip's cleanup removed the placeholder).
- gsap.js: the placeholder now keeps holding the bar's space until the flip back finishes, and the bar flips with `absolute`; only the latest flip back removes the placeholder. `769478a`, pin bumped.
- Verified live: Privacy Policy at 422px (Chromium, Lenis wheel scroll, incl. up/down jitter at the swap) and iPhone WebKit, plus a blog post: heading under the TOC stays put through every swap; no leftover placeholder or inline styles.

### TOC FAB morphs into its popover (2026-12-03)
- Mobile "On this page" button: opening used to pop a separate panel above it. Now the button's circle grows into the panel (clip-path from exactly the 56px circle to the rounded panel, beige to white), the list rises in as it lands, and the rail glyph's lines swing into a close X in the same corner. The bar's label comes back as the panel's footer, left of the X. Closing runs it back into the circle. Shadow is a drop-shadow on the wrap so it follows the clip. Reduced motion: no transitions. `9d443c4`, pin bumped.
- Verified live: iPhone WebKit (Privacy Policy, iPhone SE width) and Chromium (blog post); per-frame clip and opacity sampled smooth; flip-to-bar regression test still steady.

### ReviewWave e-signature terms pane (2026-12-03)
- /forms and /personal-injury-forms, "Terms of consent": the widget sets every element to line-height 1 and strips margins and list markers, so the legal text overlapped (title and date on top of each other). Site head CSS now makes it a reading pane on the brand surface (#f3f1ec, 12px radius, no grey border): 1.65 line height re-inherited past the widget's `*` reset, paragraph spacing, numbered and bulleted lists back, muted date, quieter underlines. The pop-up's Continue label is centred (it sat left).
- Verified live at 1343px and iPhone.

### Primary button shadow removed (2026-12-03)
- Per Noman: the orange primary button no longer has its soft orange drop shadow. Removed `box-shadow` from the Webflow class `button_main_element` (it was its only user of `--_theme---button-primary--shadow`). Site head CSS also sets `box-shadow: none` on the nav menu's feature-card buttons (inline style, `--shadow-darker`), the forms widget's primary `.rw-btn`s, and the booking widget's buttons (their shadow comes from the pinned `reviewwave.css`; the repo copy holds unreviewed changes, so that pin was left alone and overridden from the head instead).
- Verified live: 0 of 111 primary buttons have a computed shadow on Home, /forms, /schedule-appointment, Spinal Decompression.

### SEO titles and metas, round 2 (2026-12-03)
- Corey approved all the shorter titles and descriptions in ClickUp 17tkuw68yaw, with two tweaks: /insurance title is "Chiropractor That Takes Insurance in Austin, TX" (47), and the West Austin description keeps "most major plans". Applied to 20 pages via the Pages API (OG title/description follow, they're set to copy).
- Verified live on staging: every title 47-59 characters, every description 135-157.

### Corey's review notes (2026-12-03, ClickUp 17tkuw63n6y)
- **Blog posts hidden:** they're placeholders Claude wrote to review the blog template design (per Noman); Noman deletes them after Corey's design review. all 15 posts and the 6 live topic pages unpublished (back to draft), `/resources` set to draft. All four return 404 on staging and none is in the sitemap. Nothing else on the site linked to them. Articles section removed from `llms.txt` (in git history to restore). The `/uncategorized` and `/category/uncategorized` redirects still point at `/resources`; repoint them to `/` in Site settings until the posts go live (launch-blockers.md).
- **Hot tub page standalone:** the footer logo is no longer a link. Replaced the "Go to the homepage" link block with a plain `footer_logo_wrap` div holding the same Logo (same 180px). The nav logos are in the shared Nav component, so the page footer script still strips their href on load (already there); no `href="/"` remains in the browser.
- **Clarksville:** Employers heading now "In-network with most major plans".
- **Launch blockers:** DNS is on Cloudflare (verified NS), but Noman's account invite from 11-08 expired unaccepted on 11-11; needs a resend. Webflow plan billing is Corey's this week.
