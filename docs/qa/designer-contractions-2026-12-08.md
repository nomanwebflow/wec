# Designer fixes, 2026-12-08 (contractions + formatting)

These need the Webflow Designer. The API can't reach the text, or edits made through it lose formatting.

## Re-bold (formatting lost in an API edit)

Cost section, "Using insurance?" paragraph: select **Using insurance?** and press Cmd+B.

Pages: Headaches, Hip Pain, Herniated / Bulging Disc, Migraines, Neck Pain, Tech Neck, Sciatica, Shoulder Pain.

Herniated / Bulging Disc only: also bold **Spinal decompression is a cash service, $75 per session.** in the second paragraph.

## Contractions

| Page / component | Find | Replace |
|---|---|---|
| Shared cost card "YOUR FIRST VISIT / This Covers" (Cost Panel list, ~15 pages) | what you have already tried | what you've already tried |
| Shared steps list "Full history and exam" (condition pages) | What hurts, what you have already tried | What hurts, what you've already tried |
| Shared steps list (condition pages) | You will see what he sees | You'll see what he sees |
| Migraines, 90-day callout | If you are only trying | If you're only trying |
| Sciatica, 90-day callout | If you are only trying | If you're only trying |
| Lower Back Pain, process tabs | Dr. Morgan does not run a shockwave machine | Dr. Morgan doesn't run a shockwave machine |
| Lower Back Pain, process tabs | If you have been somewhere | If you've been somewhere |
| About, quote card | That is not how it works here. | That's not how it works here. |
| New Patients, report section | why you are feeling it where you are feeling it | why you're feeling it where you're feeling it |
| New Patients, timeline | If you are only trying | If you're only trying |
| Our Team, Tai card | there is a good chance you are talking to Tai | there's a good chance you're talking to Tai |
| Home, insurance band | We do not accept Medicaid | We don't accept Medicaid |
| Spinal Decompression, cost list | Insurance does not cover it | Insurance doesn't cover it |
| Auto Accident, split section | Whiplash is not a diagnosis | Whiplash isn't a diagnosis |

Left as is on purpose: legal pages (Privacy, Terms), the footer Medicaid disclosure, and "if you have it" / "if it is" at the end of a clause. Those don't contract naturally.

## Already done via API (live on staging)

- Fine Print component (Insurance): HMO, Medicaid, decompression and Cigna lines.
- Medicaid line in the cost paragraph on Headaches, Hip, Herniated, Migraines, Neck, Tech Neck, Sciatica and Shoulder.
- 90-day callout on Headaches, Hip, Herniated, Neck, Tech Neck and Shoulder.
- CTA closing line on all pages: "Monday through Thursday." is now "Mon–Thu 8 AM–1 PM and 3–5 PM. Closed Fri–Sun."
