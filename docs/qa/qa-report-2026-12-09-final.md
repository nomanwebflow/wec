# Final QA, Dec 9 2026 (Playwright + iOS Simulator)

Staging: https://west-end-chiropractic-staging.webflow.io
Evidence: `docs/qa/evidence/2026-12-09-final/` (full-page screenshots at 1440 and 390, `sweep.json`)

## Result: ready to launch

No blocking issues. One small fix made during QA, one optional item left.

## What was checked

**Playwright, 39 pages × 3 widths (1440, 768, 390), 117 runs:**
- Every page returns 200 (the 404 page returns 404 as it should).
- No horizontal overflow, broken images, or truncated text at any width.
- No JavaScript errors. The only console warning is the YouTube embed's "Unrecognized feature: web-share", which is harmless.
- One H1 per page, no "Lorem", no `{{` placeholders, no old phone numbers.
- No em dashes in site copy. The one hit is inside a patient review on /reviews, which stays as written.
- FAQ accordions open and close (Insurance, Sciatica, For Attorneys).
- All 33 old WordPress URLs with Google traffic resolve to the right page (checked earlier today, including the new migraine redirect).

**iOS Simulator (iPhone 17, iOS Safari):**
- Home: hero, review strip, scroll and sticky nav all render correctly.
- Mobile menu opens, all 6 items show (including For Attorneys), and the menu scrolls to the Book and Call buttons.
- For Attorneys: hero, both CTAs, and the email button now reads "Email us".
- Schedule Appointment: the Aloha booking widget renders and the first step is usable.
- Lower Back Pain: content, CTA and image grid render correctly.

## Fixed during QA
- **For Attorneys phone link** was `tel:(512)472-1116`. Changed to `tel:+15124721116` and published. Verified live.

## Left as is
- **Privacy Policy phone link** is also `tel:(512)472-1116`. It sits inside rich text, and editing rich text through the API strips formatting. Phones still dial it correctly. If wanted, change the link to `+15124721116` in the Designer.
- **Staging sitemap.xml is a 404.** Expected on webflow.io with subdomain indexing off. Check it on the live domain at cutover (in the post-launch subtask).

## Couldn't verify from here (blocked outside the US)
- TBCE links (license verification, complaint page, home). Corey confirmed these open from the US.
- HHS links on Privacy Policy (`hhs.gov/ocr/privacy/hipaa/...`, 3 links). All of hhs.gov returns 403 from this network, including the home page. Worth one click from the US before launch.

## False positives (checked and fine)
- Hot tub page compliance text ("Submissions from outside of Texas…") flagged as invisible: it was mid fade-in. Fully visible once the scroll animation finishes.
- Mobile menu "Book Your Visit" looked cut off on iOS: the menu panel scrolls, and the button shows in full.
