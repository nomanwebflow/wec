# Launch blockers

Do these before or during the DNS cutover. Check each item off when it's done.

## Tracking

- [ ] **Install GTM-PKW9T35C. Install nothing else.**
  - **Where:** Webflow, Site settings, Custom code. Head snippet in head, noscript iframe right after `<body>`.
  - **What the container already holds:** GA4 (`G-XLSYH1YS68`), the Google Ads tags and CallRail. Add no separate GA4, Ads or CallRail scripts.
  - **Leave off GTM-MTDRQTX.** That's the old container the WordPress site also loads. Nobody has access to it, and it only holds old Universal Analytics, an older GA4 property and a duplicate Ads tag.
  - **Why it waits for launch:** on staging, test traffic from webflow.io would land in GA4, Ads and CallRail. If it has to go in earlier, exclude the `webflow.io` hostname in GA4 first.
  - **Source:** Corey's DM approving the quote (Nov 4), and ClickUp task 17tkuw63n6y.
  - **Check after launch:** GTM Preview / Tag Assistant shows the container firing, GA4 Realtime shows a visit, and CallRail swaps the number (512) 472-1116.

## Search engines

- [x] **Keep Search Console and Bing verified.** (Done 12-01: both meta tags are in the Webflow site head. Still check after cutover that both properties show verified.) Yoast outputs these meta tags today:
  - Google: `JuWRygIyBxJ_vLcl9iiPUiMvhiD0rt93NXETXLlrTvc`
  - Bing: `B21166683C04CF2661C7BBB5CE5A1026`
  - If either property is verified by meta tag (not DNS), add the tag to the Webflow head before cutover, or it drops out of verification.
- [ ] **Submit the new sitemap.** After launch, submit `https://austin-chiropractor.com/sitemap.xml` in Search Console and Bing, then watch the Pages report for 404s in week one.

## Redirects

- [x] **Import `seo-export/redirects-webflow-import.csv`** (Imported 11-29; all 84 return 301 to the right page on staging. Re-run the check on the live domain after cutover.) (84 rows, incl. the 9 WP category archives) in Webflow: Site settings, Publishing, 301 redirects. Every destination returns 200 on staging. The 5 rows below are in it with their current defaults; `/dev` and `/contact.html` are left out.
- [x] **Get Corey's call on 5 rows, then update the map.** (Done 12-01: answered 11-30, map updated, 82-row list imported and verified on staging.) Asked in ClickUp subtask [17tkuw6ar97](https://app.clickup.com/t/17tkuw6ar97).
  - `/services-treatments/`: no hub page. It currently goes to `/`.
  - `/online-hot-tub-prescriptions/`: no equivalent page. It currently goes to `/`.
  - `/testimonials-category/*` (8 archive pages): they currently go to `/reviews`.
  - `/dev`: WordPress returns 410, which Webflow can't send. Drop it or point it at `/`.
  - `/contact.html`: WordPress sends a 302 to `mailto:`, which Webflow can't do. Drop it.
- [ ] **Blog posts stay as drafts at launch (Noman, 12-09).** Don't delete them.
- [x] **Repoint `/uncategorized` and `/category/uncategorized` to `/`** (Done 12-09, verified on staging: both land on `/` with 200, with or without the trailing slash.)
- [x] ~~Blog posts are placeholders (12-03).~~ Superseded 12-09: keep as drafts. The 15 posts were written by Claude only to review the blog template design; Noman deletes them after Corey's design review. They, the 6 topic pages and `/resources` are unpublished/draft now, and the Articles section is out of llms.txt. Real posts come from the clinic later. Until `/resources` is live again, point the `/uncategorized` and `/category/uncategorized` redirects at `/`.
- [ ] **Blog URL change.** Blog Posts collection URL is now `post` (posts live at `/post/...`). Old staging-era `/resources/<slug>` post URLs were never public, so no redirect needed unless one was shared; the `/resources` index page keeps its URL.
- [x] **Add `/services-treatments/migraine` → `/conditions/migraines` in Webflow** (Done 12-09, verified on staging: 1 hop, 2 with the trailing slash.) (found 12-09 in Search Console: 1,954 impressions, position 10, and it 404s on staging. The live site 301s it to `/migraines/`.) Row added to the CSV.
- [ ] **Keep in Cloudflare DNS at cutover:** the Google verification TXT record (the Search Console property is a Domain property verified by DNS) and the `go.austin-chiropractor.com` record.
- [ ] **Spot-check after cutover:** the GBP links `/scheduling/` and `/scheduling-1/new-patient/` land on `/schedule-appointment`, and the auto accident cluster under `/services-treatments/auto-accident/...` returns 200 with no redirect.
- [ ] **Check for redirect chains and loops after cutover.** Run every source in `seo-export/redirects-webflow-import.csv` against the live domain, following redirects, and flag anything that loops, ends on a non-200, or takes more than 2 hops.
  - Expect 2 hops only for old URLs with a trailing slash (Webflow strips the slash, then redirects). Anything longer is a chain to flatten.
  - Also test the domain variants: `http://`, `www.` and `http://www.` versions of `/` and a couple of old URLs should each reach the final page in 1 hop (2 at most with a trailing slash), not hop through `www` → non-`www` → page.
  - Watch for Cloudflare and Webflow both redirecting (e.g. Cloudflare "Always Use HTTPS" plus a Webflow www rule), which is the usual cause of loops.

## Structured data

- [x] **Rebuild the business schema** (Done: site-wide `Chiropractor` JSON-LD in the site head with the corrected hours, GBP coordinates and Instagram. 12-01: all schema URLs switched to the bare domain.) (`MedicalBusiness`/`Chiropractor` JSON-LD). WordPress outputs it from the "WP SEO Structured Data Schema" plugin, which doesn't come across. Fix while rebuilding:
  - Hours: use Mon-Thu 8:00-13:00 and 15:00-17:00. WordPress has 9-1 and 3-6.
  - Latitude: use `30.275490`. WordPress has `30,275490`, which is invalid.
  - sameAs: add Instagram (`https://www.instagram.com/westendchiropracticaustin/`) next to Facebook.

## Content (from qa-report-2026-11-28.md)

- [x] `/insurance`: restore "The fine print, up front" and "In a wreck? Different rules apply", and remove the duplicate "We look into your coverage" section. The Cigna disclosure has to be on the page. (Done 11-28. The wreck line now uses the doc's softened wording.)
- [x] `/insurance`: add the missing comma in the HMO line: "when we look at your coverage, so you are not turned away". (Done 11-29.)
- [x] `/privacy-policy`: remove the duplicated "Your Rights" and "Your Choices" sections. (Done 11-28.)
- [x] No placeholder blog posts go live. Remove the Lorem ipsum CTA and the "Link" TOC item from `how-to-document-injuries-for-a-claim`, or launch Resources with real posts only. (Done 11-28: CTA copy set, TOC builds from H2s.)
- [x] Thank You: noindex and out of the sitemap (changed 12-11, replaces the 12-01 call to keep it indexed). No GTM conversion depends on it. Utility collection templates (`review-conditions`, `condition-reviews`, `business-status`): noindex or disable.
- [x] Blog post template: bind the OG image in the Designer. (Done 11-28.)
- [x] Home: change "most patients pay nothing out of pocket" to the softened wording ("in most cases"). (Done 11-30, also on the auto accident hub hero.)
- [x] `/new-patients`: run two copy-doc differences by Corey before launch. (Done 12-01: label back to "Not all the way back to high school", "Normally $165" stays off per Corey.)
  - The graph labels are reworded from the doc, e.g. "Not all the way to the top" instead of "Not all the way back to high school".
  - "Normally $165" is left out.
  - Either keep staging as is, or restore the doc wording.

## Booking (Aloha / ReviewWave widget on /schedule-appointment)

- [x] **Booking fails on staging with "Oops! An error occurred. Please reload this page and try again."** That is the widget's generic message when ReviewWave's server (`app.reviewwave.com/embed/scheduler`) rejects a step. The page loads fine; the failure comes after submitting patient details. Our styling and redirect hook don't touch the request.
  - **Likely cause:** the embed only accepts requests from `austin-chiropractor.com`, so anything sent from `west-end-chiropractic-staging.webflow.io` fails. Less likely: Aloha rejects non-US phone numbers, or the widget's own Back bug sends a mixed-up request.
  - **Ask:** Corey checks the embed settings in Aloha (or with Aloha support) for a domain whitelist, adds the staging domain if possible, and confirms US-only phone validation. Whitelist question posted 2026-11-30 in subtask 17tkuw6ax1p.
  - **Resolved 11-30:** Corey booked from the US and it went all the way through (thank-you page shows the right time, confirmation email arrives). The error is the geo block for non-US traffic, not the domain.
  - **If the domain can't be added:** do one real test booking right after cutover (US number, "TEST BOOKING, please cancel" in the note, cancel it afterwards).
- [x] **Confirm the full booking flow end to end once it works:** (Done 12-09: test passed.) Corey's 11-30 US test covered the flow. Still open: Corey re-checks the "How did you hear about us?" dropdown after the 12-01 fix, and the test booking gets cancelled in Aloha. date and time screen looks right (only checked on a mock so far), success lands on `/thank-you?date=…&time=…` showing the booked time, and the test booking is cancelled in Aloha.

## Decisions (12-09)

- **For Attorneys** page and nav link launch live.
- **Privacy Policy and Terms dates:** set to the launch day at cutover (Privacy currently says 12/07/2026).
- **Desktop nav:** left as is (hamburger below 1600px). The tighter-row option is in `docs/qa/designer-nav-fix-2026-12-09.md` if wanted later.

## Accounts and DNS

- [ ] **Webflow CMS site plan,** billed to Casey. (Corey is sorting the billing the week of 12-03.)
- [x] **www or bare domain as the main one?** (Checked 12-09: keep bare. The live WordPress site 301s every `www.` URL to `austin-chiropractor.com`, and its canonicals, og:url and sitemap all use the bare domain, so that's the version Google has indexed. Thrive (thrivear.com) uses `www`, but switching WEC would change the host on every indexed URL during the move. The GBP website and booking links use `www.` and will still 301 through. At cutover: make the bare domain the Webflow default and 301 `www` to it.) Original question: The live WordPress site redirects `www.austin-chiropractor.com` to `austin-chiropractor.com`, so all schema URLs, `@id`s, breadcrumbs and llms.txt now use the bare domain (changed 12-01; they used `www.` before). Confirm the bare domain stays the default in Webflow and Cloudflare at cutover. If Corey wants `www` instead, switch the schema (site head, /reviews, blog template, 5 breadcrumb pages) and llms.txt back to `www.`, and make `www` the Webflow default domain.
- [x] **Cloudflare.** (Done 12-08: Corey resent the invite and Noman is in the account.) DNS is on Cloudflare (nameservers zara/harlan.ns.cloudflare.com, checked 12-03). Noman is not in the account yet: Corey's invite (11-08, to nomanahmedscs6+cloudflare@gmail.com) expired 11-11 unaccepted, so Corey needs to resend it. Then, at cutover, set the Webflow DNS records and the Workers.
  - Redirect rules to add in Cloudflare (not in Webflow): `/contact.html` → `/schedule-appointment` (301). Remove the Webflow `/contact.html` rule at the same time so only one redirects.
  - After the hot tub page is built: `/hot-tub-prescriptions-from-the-comfort-of-your-home` → `/online-hot-tub-prescriptions` (301), in Webflow or Cloudflare.
- [ ] **Cutover only after Corey signs off on staging.**
