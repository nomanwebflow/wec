# QA report: Dec 8 updates (West End Chiropractic staging)

Date: 2026-12-08. Read-only check. Nothing in Webflow, Figma, ClickUp or the repo was changed (apart from this report and its screenshots).

Staging: https://west-end-chiropractic-staging.webflow.io
Screenshots: `docs/qa/evidence/2026-12-08-updates/`

**How I tested**
- I loaded every page fresh (`?nc=<random>`), 35 pages in all, and checked text, schema, links and script pins against the parsed HTML.
- For layout I loaded each page in a same-origin iframe at exact widths (1440, 768, 390, plus 1280/1366/1600 where an item needed them), because this Chrome window would not resize below 2048.
- The Chrome window was hidden behind other windows, which throttles animation frames. So for the review-grid and animation sweeps I drove GSAP's ticker and ScrollTrigger by hand: scroll through, fire the triggers, run every triggered tween to its end, then read computed opacity. That proves the end state. The pregnancy callouts and For Attorneys stat cards and footnote were also watched animating in real time.
- I verified every finding twice: two separate runs or two methods.

---

## 1. Broken or regressed: fix before telling the client

### 1.1 Desktop nav collapses to the hamburger below 1600px, so "For Attorneys" isn't in the desktop nav at 1440
- **Where:** sitewide (checked on `/` and `/for-attorneys`). Viewports 1024 to 1599. Seen at 1440.
- **What's wrong:** `.nav_desktop_wrap` is `display:none` unless the viewport is at least `100em` (1600px). The rule is in both a `@media (min-width: 100em)` block and an inline `@container (min-width: 100em)` block. At 1280, 1366, 1440 and 1500, desktop users get the phone button and hamburger instead of the link row, so "For Attorneys" only shows inside the hamburger menu. The desktop nav first appears at exactly 1600.
- **What it should be:** the desktop link row (with "For Attorneys") on normal laptop and desktop widths. The 2026-11-30 responsive QA recorded the collapse at **1024px**, so the threshold has moved since. My guess is it was raised to fit the extra nav item, but nothing in the repo docs mentions it. If you raised it on purpose in the Designer, say so and I'll drop this. If not, the desktop row needs to fit 6 items at 1024 and up. Options are tighter item spacing, a smaller nav font, or folding "For Attorneys" into an existing dropdown. Then put the breakpoint back.
- **Mobile menu:** "For Attorneys" is in the hamburger menu (`.nav_mobile_wrap` → `/for-attorneys`) and in the footer on every page, so the page is reachable. It just isn't in the desktop row.
- **Screenshot:** `for-attorneys-1440-lop.png` (header top right shows the phone and hamburger at 1440).

### 1.2 For Attorneys: email button text is still truncated on phone
- **Where:** `/for-attorneys`, closing call/email CTA. Viewports 390 and 375. It fits at 768.
- **What's wrong:** "Email contact@austin-chiropractor.com" is 324px of text in a 283px box at 390 (269px at 375). It shows as "Email contact@austin-chiropract…" (`text-overflow: ellipsis`). Same state as before.
- **What it should be:** the full address readable. Options: drop "Email " on mobile, let the label wrap to two lines, or use a shorter label ("Email us") with the address shown as text under it.
- **Screenshot:** `for-attorneys-390-email-truncated.png`

---

## 2. Minor: polish

### 2.1 Letters of protection photo: patient half out of frame on desktop
- **Where:** `/for-attorneys`, "We accept letters of protection". Viewport 1440.
- **What's wrong:** nothing technical. `for-attorneys-lop.avif` is sharp, `object-fit: cover`, not stretched, 430×600. But the tall crop centered on Dr. Morgan cuts the patient on the left roughly in half (half his face is off the edge). At 390 and 768 the patient's face shows and the spine chart is in frame.
- **What it should be:** optional. Shift `object-position` to about 35% horizontally on desktop, or re-crop the desktop asset, so more of the patient shows.
- **Screenshots:** `for-attorneys-1440-lop.png`, `for-attorneys-390-lop.png`

### 2.2 Uncontracted phrases left outside today's list (not reviews, not legal)
These weren't on today's contraction list, so they aren't regressions. They're just the same pattern as the lines fixed today:
- `/our-team`: "You will know all of our names by your second visit", "You will leave knowing what is going on."
- `/new-patients`: "You will get a straight number and a straight…"
- `/about-dr-morgan`: "He is also not afraid to adjust."
- `/personal-injury-forms`: "If your condition is not related to a personal injury…" (form instructions, fine to leave)

---

## 3. Checked and fine

1. **For Attorneys:**
   - **Structure and SEO:**
     - Sections are in the right order (hero, LOP + "We treat auto accident injuries only" callout, How to refer (3), Records (4 + MRI/records footnote), What your client can expect (4 stat cards), Questions from attorneys (6), call/email CTA).
     - "Refer a Client" goes to `#refer` and lands with the "How to refer a client" heading just below the nav at 1440 and 390.
     - Title is exact. Meta description is present.
     - JSON-LD has BreadcrumbList and FAQPage, and all 6 FAQs match the visible text.
   - **Content:**
     - Hero is `for-attorneys-hero-v2` (desktop and mobile). LOP is `for-attorneys-lop.avif`.
     - Doctor naming: the first body mention is "Casey Morgan D.C." (Exam findings card), then "Dr. Morgan" three times. "Dr. Casey Morgan" appears only in the shared nav dropdown.
     - Compliance: no law firm names, "partner", fees or attorney-referral wording.
   - **Layout and links:**
     - Records cards are 4 across at 1440, 2×2 at 768 and 1 column at 390.
     - Stat cards stagger in and the footnote fades in. Both finish at opacity 1.
     - The "Attorneys: how to refer a client" links on `/services-treatments/auto-accident` and `/services/personal-injury` go to `/for-attorneys#refer`.
     - "For Attorneys" is in the mobile menu and footer on every page (desktop row: see 1.1).
2. **Review fade removed:**
   - 21 grid pages × 3 widths = 63 runs, all clean: no mask-image, no gradient overlay, no clipped container or max-height, every card displayed and at opacity 1 at the end, no clipped card text.
   - Pregnancy uses the static 2-card layout. Both cards are shown at all widths, with no clip.
3. **Hero photos:** Car Accident, Insurance Options, Injury Symptoms, What Doctor, Why See a Chiropractor and West Austin each have their own desktop and mobile files. All 12 files have different hashes and are visibly different shots. See `hero-photos-contact-sheet.jpg`.
4. **Animations:**
   - Every page pins `wec@6924b11…/animations/gsap.js`.
   - Pregnancy "work alongside your OB" callouts animate one after the other: "Your OB or midwife…" leads and "Massage during pregnancy…" follows about 150ms behind. Both finish at 1.00.
   - No console errors on `/`, `/for-attorneys` or `/conditions/pregnancy-chiropractic` at top level, and no `error` events across the iframe sweeps.
5. **Copy changes:**
   - **Insurance and cost:**
     - All Insurance fine-print contractions are present.
     - "We're not a Medicaid provider." is in the cost section on all 9 listed condition pages, and "Using insurance?" is bold on all 9.
     - Herniated has the $75 paragraph with its first sentence bold.
   - **Shared blocks:**
     - The 90-day callout is contracted everywhere it appears (10 pages, no uncontracted copies).
     - "what you've already tried" is on all 13 first-visit-card pages, including Home, Adjustments and Digital X-ray.
     - "You'll see what he sees" is on all step lists.
   - **Single-page lines:**
     - The Lower Back Pain tabs, About, New Patients, Our Team, Home insurance band, Spinal Decompression and Auto Accident lines are all present.
     - The Pregnancy and Home CMS FAQs are present.
   - **Hours and heading:**
     - The CTA closing line with the new hours is exact on every page with a CTA band.
     - For Attorneys has its full-address version.
     - Legal pages and forms have no CTA band, as expected.
     - The footer hours table is unchanged.
     - The About credentials heading is exact (capital L).
6. **FAQ schema:** 149 FAQ questions sitewide. Every question name and answer appears exactly in the visible page text, with 0 mismatches and no JSON parse errors.
7. **Review PDF regression spot-check:**
   - **Pages:**
     - The Medicare answer is present: adjustments covered, exams and X-rays not.
     - "What your first visit covers" is on New Patients.
     - Gabby's photo shows in full, framed from the top, at 1280, 1366 and 1440.
   - **Legal and forms:**
     - (512) 472-1116 is on Privacy and Credentials.
     - Terms has no 1542.
     - Credentials has Florida "Registered…" and the records address (1611 W. 5th St., STE 110).
     - `/forms` and `/personal-injury-forms` both have the "West 5th and MoPac" and "1618 Asian Fusion and the nail salon" directions.
