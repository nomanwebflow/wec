# QA prompt: West End Chiropractic staging vs Figma

Copy everything below the line into a fresh agent session.

---

You are doing a thorough, **read-only** QA of the West End Chiropractic Webflow staging site against its Figma design. Do not change anything in Webflow, Figma or the repo. Report findings only.

**Staging:** https://west-end-chiropractic-staging.webflow.io
**Figma file:** https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC (page "All Pages", node `8001:999`)
**Repo (copy and rules):** `/Users/noman/Projects/WIP/wec`. Copy docs are in `copy-docs/`, brand and copy rules in `docs/HANDOFF.md`, launch items in `launch-blockers.md`.
**Client review PDF:** `/Users/noman/Downloads/West End New Website Review.pdf` (Casey's 24 review points). All points were done on staging as of 2026-12-08; check none have regressed.

**Figma access:** the file is shared with a specific account. If the Figma MCP tools or Chrome say "couldn't find that one" or "no edit access", stop and ask the user to sign in with the account that has the WEC file. Don't report Figma items as unverifiable without saying why.

**Use real browser checks.** Many sections reveal on scroll (GSAP). Before calling anything missing, scroll it into view and wait about 3 seconds. Check computed opacity, not just the HTML.

## What to check, per page

1. **Layout vs Figma** at 1440px: section order, which sections exist, spacing and alignment, image placement (left/right), cards and grids, buttons present and where they sit.
2. **Images vs Figma:** same photo in each slot, sensible crop, nothing blurry or stretched (rendered size should not exceed the file's natural width at 1x).
3. **Copy:** every sentence in the page's copy doc appears on the page, and nothing on the page is placeholder ("Lorem ipsum", "Heading", "Link"). Flag wording that breaks the brand rules (no em dashes, no "best", no superiority claims, full doctor name before "Dr. Morgan").
4. **Responsive:** check 1440, 1024, 768, 390 and 320. Look for horizontal scroll, clipped or overlapping text, buttons that wrap badly, images that are cut off, and the nav at every size.
5. **Interactions:** nav dropdowns (hover, click, keyboard: Tab, Enter, Esc, ArrowDown), the mobile menu, FAQ accordions, process tabs, review carousels, the intro video modal on the home page, and every button and link (no 404s, right destination).
6. **Accessibility basics:** one H1 per page, sensible heading order, alt text on content images, visible focus states, readable contrast, page works at 200% text size.
7. **Console and network:** no JS errors, no failed requests (4xx/5xx).

## Rules so you don't flag things that are fine

- **Match layout, not type.** Font sizes and colours follow the site's type scale, not per-section Figma values. Smaller body text than Figma is expected; only flag type that breaks the layout.
- **Known and intentional, don't report:**
  - Home: the "60-second assessment" (quiz) section is removed for launch.
  - FAQs start collapsed (Figma shows answers open), so FAQ sections are shorter.
  - `/schedule-appointment`: the live booking widget (Aloha / ReviewWave) opens on "New or existing patient?", not the calendar the Figma mock shows. Bookings from outside the US are blocked by the widget (geo block), so a test from abroad errors after the patient details step; that's expected.
  - Patient reviews are left as written (client decision 11-30): "best", former staff names (Holly, Jenny, Alex, Val) and "Casey" / "Dr. Casey" inside reviews are fine. The brand rules apply only to our own copy.
  - `/new-patients` has no "Normally $165" line (left off on purpose). The "Finding us" copy-doc section is covered by the Location block (address, hours, parking), as in Figma.
  - `/insurance` hero CTA is "Book Your Visit", not "Verify My Insurance" (it would link to itself). Every other "Verify My Insurance" button goes to `/insurance`.
  - Home services card 4 is "Desk & Tech Neck Care", not "Sports Injury Care" (follows `copy-docs/home-symptom-list.md` V2; there is no sports page).
  - The "Your first visit / What this costs" checklist cards ("Full history and exam", "Digital X-rays", "Dr. Morgan reviews your case personally", "Honest recommendation") come from Figma even though the copy docs only have the two insurance / self-pay paragraphs.
  - `/our-team` reviews section has no body line under "Patients mention them by name" (Figma has none).
  - "In most cases you pay nothing out of pocket" (home, auto accident hub) is approved wording.
  - `/thank-you` stays indexed (no noindex), on purpose.
  - `/credentials-compliance` says "Dr. Casey Morgan" (allowed by the naming rule).
  - `/404` uses the new design (4-0-4 vertebrae art, "This page is out of alignment.").
  - Process tabs (desktop): the active step carries `aria-current="step"`, set by the component script as it changes (autoplay, click, keyboard). That is the selected state; no `role="tab"` needed.
  - `/online-hot-tub-prescriptions` is a standalone landing page on purpose: no top bar, no menu, no Book Your Visit, logos not linked, no footer links, not linked from any other page, indexed. Its layout follows the site's components rather than its Figma frame exactly. Copy must match the old page word for word (see `copy-docs/hot-tub-page-current.md`). Every "Start Your Application" button goes to the JotForm, the only phone number is 888-271-7434 (marked `data-calltrk-noswap`), the video is hosted on `wec.nomanahmed.io` until the DNS move, and the hero photo is the old page's own hero background.
  - Phone numbers may show `(512) 746-1489` instead of `(512) 472-1116` if you arrived with `?gclid=` or `utm_medium=cpc` (CallRail ad tracking). Test in a clean private window.
  - `/forms` and `/personal-injury-forms`: no Download PDF button (removed on purpose); forms come from the embedded intake widget.
  - `/resources`: built from a "Resources (Simple)" frame, not the main "Resources / Desktop" frame (pending client decision).
  - Footer shows only Instagram and Facebook (the only accounts).
  - Photos on Sciatica, Herniated Disc and Why See a Chiropractor "Find it" sections differ from Figma on purpose (no touched-up originals exist for the Figma photos). Spinal Decompression uses a newer touched-up photo on purpose.
  - Inline text links under 24px tall (WCAG 2.5.8 exempts inline links), 12px captions and footer text, and anything at 280px wide or narrower.
  - Hero backgrounds slightly soft on 2560px+ monitors.
  - **Dec 8 changes, all intentional:**
    - `/for-attorneys` is a new page with no full Figma frame; it was built from the For Attorneys mockup PDF using existing components. It's in the main nav. "Attorneys: how to refer a client" links on Car Accident and Personal Injury go to `/for-attorneys#refer`. It must not name a law firm or mention "partner" or fees.
    - Review sections show whole cards with no bottom fade, on every page (client request). Uneven column bottoms are expected.
    - The CTA band's closing line reads "1611 W. 5th St., just off MoPac. Free covered garage parking. Mon–Thu 8 AM–1 PM and 3–5 PM. Closed Fri–Sun." The footer hours stay a day/time table (Mon–Thu / 8 AM–1 PM / 3–5 PM, Fri–Sun / Closed).
    - Downtown's "Open at 8 AM Monday through Thursday. Come in before work, or before 1 PM on your lunch break." is the client's own wording.
    - The directions block ("Just west of downtown at West 5th and MoPac…", "…between 1618 Asian Fusion and the nail salon.") lives on `/forms` and `/personal-injury-forms`, not Pregnancy.
    - Contractions are used throughout our copy (client request). Legal pages, the footer Medicaid disclosure, and clause-ending phrases ("if it is", "if you have it", "what it is") stay uncontracted.
    - "Using insurance?" is bold only on Headaches, Hip, Herniated, Migraines, Neck, Tech Neck, Sciatica, Shoulder, Pregnancy, Adjustments and Digital X-ray. Lower Back Pain, New Patients and Spinal Decompression never had it bold.
    - About credentials heading: "Board Certified and Leading West End since 2016." (capital L on purpose).
    - Legal dates read Dec 7, 2026 until the launch date is set.
    - Sciatica, Lower Back Pain and Herniated share a mobile hero image, and Insurance and New Patients share another; their desktop heroes differ. This predates the review and isn't in it.
  - **FAQ schema is a hand-kept copy** of each page's visible FAQ (JSON-LD in page settings). Do report any question or answer in the schema that doesn't match the visible FAQ text; all 149 matched on 12-08.
- **Already logged, don't re-report unless it got worse:** CTA band is about 110px shorter than Figma on desktop (held); the auto accident intro photo is low-res (no original available); the quote credit inside the "Why your lower back hurts after sitting" post body still reads "Casey Morgan, D.C." (with a comma); the telehealth link text on the hot tub page drops the old page's trailing slash; the forms widget's "Terms of consent" link is `#` (ReviewWave's, not ours).
- **Re-verify these Dec 8 fixes still hold:**
  - Pricing: no heading promises a price; New Patients says "What your first visit covers".
  - The new Medicare FAQ answer, on the page and in the schema.
  - Unique hero photos on Car Accident, the four car accident guides and West Austin.
  - Gabby's photo is not cut off on Our Team at 1280, 1366 and 1440 wide.
  - Phone shows as (512) 472-1116 on Privacy and Credentials.
  - Terms has no Civil Code 1542 paragraph.
  - Credentials says Florida "Registered" and gives the records street address.
  - For Attorneys stat cards and footnote, and both Pregnancy callouts, animate in and finish fully visible.
  - Footer gsap pin is `6924b11` or newer.
- **Re-verify these were fixed (12-01):** home "Pain that won't let up" image on the right; home final CTA heading "Ready to figure out what's going on?"; home team link "Meet the team"; `/insurance` marketplace callout is just the orange bar (no tinted box); forms "Get Started" button in the site's orange, sentence case; doctor naming (full name first) on `/new-patients`, the auto accident hub, Car Accident Injury Symptoms and What Doctor to See; no "Casey Morgan, D.C." comma on the blog author block, `/resources` or `/our-team`.

## Pages and Figma frames

| Page | Staging | Figma frame |
|---|---|---|
| Home | [/](https://west-end-chiropractic-staging.webflow.io/) | [Home / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-28242) |
| About Dr. Morgan | [/about-dr-morgan](https://west-end-chiropractic-staging.webflow.io/about-dr-morgan) | [About / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-28913) |
| Our Team | [/our-team](https://west-end-chiropractic-staging.webflow.io/our-team) | [Team / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-29027) |
| New Patients | [/new-patients](https://west-end-chiropractic-staging.webflow.io/new-patients) | [New Patients / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-29358) |
| Schedule Appointment | [/schedule-appointment](https://west-end-chiropractic-staging.webflow.io/schedule-appointment) | [Schedule Appointment / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-29799), [Booking Widget / States](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-30246) |
| Thank You | [/thank-you](https://west-end-chiropractic-staging.webflow.io/thank-you) | [Thank You / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-30721) |
| New Patient Forms | [/forms](https://west-end-chiropractic-staging.webflow.io/forms) | [New Patient Forms / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-30925) |
| Personal Injury Forms | [/personal-injury-forms](https://west-end-chiropractic-staging.webflow.io/personal-injury-forms) | [Personal Injury Forms / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-31033) |
| Insurance & Billing | [/insurance](https://west-end-chiropractic-staging.webflow.io/insurance) | [Insurance & Billing / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-31592) |
| Pregnancy Care | [/conditions/pregnancy-chiropractic](https://west-end-chiropractic-staging.webflow.io/conditions/pregnancy-chiropractic) | [Pregnancy Care / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-31947) |
| Spinal Decompression | [/services/spinal-decompression](https://west-end-chiropractic-staging.webflow.io/services/spinal-decompression) | [Spinal Decompression / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-32566) |
| Chiropractic Adjustments | [/services/chiropractic-adjustments](https://west-end-chiropractic-staging.webflow.io/services/chiropractic-adjustments) | [Chiropractic Adjustments / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-32902) |
| Digital X-ray | [/services/digital-x-ray](https://west-end-chiropractic-staging.webflow.io/services/digital-x-ray) | [Digital X-ray / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-33316) |
| Personal Injury Care | [/services/personal-injury](https://west-end-chiropractic-staging.webflow.io/services/personal-injury) | [Personal Injury Care / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-33730) |
| Lower Back Pain | [/conditions/lower-back-pain](https://west-end-chiropractic-staging.webflow.io/conditions/lower-back-pain) | [Lower Back Pain / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-34014) |
| Sciatica | [/conditions/sciatica](https://west-end-chiropractic-staging.webflow.io/conditions/sciatica) | [Sciatica / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-34538) |
| Herniated / Bulging Disc | [/conditions/herniated-bulging-disc](https://west-end-chiropractic-staging.webflow.io/conditions/herniated-bulging-disc) | [Herniated or Bulging Disc / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-35061) |
| Hip Pain | [/conditions/hip-pain](https://west-end-chiropractic-staging.webflow.io/conditions/hip-pain) | [Hip Pain / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-35588) |
| Neck Pain | [/conditions/neck-pain](https://west-end-chiropractic-staging.webflow.io/conditions/neck-pain) | [Neck Pain / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-36103) |
| Tech Neck | [/conditions/neck-pain/tech-neck](https://west-end-chiropractic-staging.webflow.io/conditions/neck-pain/tech-neck) | [Tech Neck / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-36624) |
| Shoulder Pain | [/conditions/shoulder-pain](https://west-end-chiropractic-staging.webflow.io/conditions/shoulder-pain) | [Shoulder Pain / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-37139) |
| Headaches | [/conditions/headaches](https://west-end-chiropractic-staging.webflow.io/conditions/headaches) | [Headaches / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-37654) |
| Migraines | [/conditions/migraines](https://west-end-chiropractic-staging.webflow.io/conditions/migraines) | [Migraines / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-38169) |
| Auto Accident (hub) | [/services-treatments/auto-accident](https://west-end-chiropractic-staging.webflow.io/services-treatments/auto-accident) | [Auto Accident Hub / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-39020) |
| Car Accident Injury Symptoms | [/…/car-accident-injury-symptoms](https://west-end-chiropractic-staging.webflow.io/services-treatments/auto-accident/car-accident-injury-symptoms) | [Car Accident Injury Symptoms / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-39457) |
| Car Accident Insurance Options | [/…/car-accident-insurance-options](https://west-end-chiropractic-staging.webflow.io/services-treatments/auto-accident/car-accident-insurance-options) | [Car Accident Insurance Options / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-39643) |
| What Doctor to See | [/…/what-doctor-to-see-for-car-accident](https://west-end-chiropractic-staging.webflow.io/services-treatments/auto-accident/what-doctor-to-see-for-car-accident) | [What Doctor to See / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-39793) |
| Why See a Chiropractor | [/…/why-see-chiropractor-after-accident](https://west-end-chiropractic-staging.webflow.io/services-treatments/auto-accident/why-see-chiropractor-after-accident) | [Why See a Chiropractor / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-39952) |
| Downtown Austin | [/chiropractor-downtown-austin](https://west-end-chiropractic-staging.webflow.io/chiropractor-downtown-austin) | [Downtown Austin / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-40121) |
| Clarksville | [/chiropractor-clarksville-austin](https://west-end-chiropractic-staging.webflow.io/chiropractor-clarksville-austin) | [Clarksville / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-40452) |
| West Austin | [/chiropractor-west-austin](https://west-end-chiropractic-staging.webflow.io/chiropractor-west-austin) | [West Austin / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-40734) |
| Rosedale | [/chiropractor-rosedale](https://west-end-chiropractic-staging.webflow.io/chiropractor-rosedale) | [Rosedale / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-41042) |
| Resources | [/resources](https://west-end-chiropractic-staging.webflow.io/resources) | [Resources (Simple) / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-42345), [Resources (Simple v2)](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-42501) |
| Blog post (template) | [/post/how-to-document-injuries-for-a-claim](https://west-end-chiropractic-staging.webflow.io/post/how-to-document-injuries-for-a-claim) | [Resource Post / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-41840) |
| Credentials & Compliance | [/credentials-compliance](https://west-end-chiropractic-staging.webflow.io/credentials-compliance) | [Credentials & Compliance / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-42907) |
| Privacy Policy | [/privacy-policy](https://west-end-chiropractic-staging.webflow.io/privacy-policy) | [Privacy Policy / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-43120) |
| Terms and Conditions | [/terms-and-conditions](https://west-end-chiropractic-staging.webflow.io/terms-and-conditions) | [Terms and Conditions / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-43801) |
| For Attorneys | [/for-attorneys](https://west-end-chiropractic-staging.webflow.io/for-attorneys) | No frame: mockup PDF in `~/Downloads/For Attorneys/Desktop (Mockup).pdf` |
| Hot Tub Prescriptions | [/online-hot-tub-prescriptions](https://west-end-chiropractic-staging.webflow.io/online-hot-tub-prescriptions) | [Hot Tub / Desktop](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16899-30196) (layout reference only, see rules above) |

**Shared pieces to check once:**
- Nav mega menu: [Navigation / Mega Menu](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-44187), with [About open](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-44265), [Services open](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-44299), [Conditions open](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-44333).
- Footer: [Navigation / Footer](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-26855).
- CTA band: [Section / CTA Band](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-26835).
- Location block: [Section / Location](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-27052).
- Insurance logos: [Section / Insurance Logos](https://www.figma.com/design/Li5mNGvyQkweElAsK70gKw/WEC?node-id=16858-26189).

**Pages with no Figma frame (check against the copy doc and site consistency only):** [/reviews](https://west-end-chiropractic-staging.webflow.io/reviews), [/404](https://west-end-chiropractic-staging.webflow.io/404), and the other blog posts linked from `/resources`.

## How to report

Write the report to `docs/qa/qa-report-<date>.md`. Group findings by priority:

1. **Fix before launch:** broken, missing or wrong content, broken links or controls, layout that breaks at a common width, placeholder text, anything against the brand rules.
2. **Should fix:** visible differences from Figma that a client would notice.
3. **Minor:** small spacing or polish differences.

For each finding give: page URL, viewport, what's wrong, what Figma or the copy doc says instead, and a screenshot path. Verify every finding live before listing it (re-load, scroll the section into view, wait for animations to finish), so the report has no false positives. End with a short list of what you checked and found fine.
