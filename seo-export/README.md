# WordPress SEO export (austin-chiropractor.com), 2026-11-28

Pulled from the live site and from wp-admin (Yoast SEO Premium 25.8).

## Files

- `wp-pages-seo.csv` / `.json`: every URL in the WordPress sitemap (34). For each one: title, meta description, canonical, robots, OG title, description and image, H1, and schema types.
- `yoast-legacy-redirects.txt`: all 48 redirects from the Yoast Premium redirect manager. There are no regex redirects.
- `redirect-map-v2.csv`: 98 rows (full map with notes, incl. same-URL rows and ones Webflow can't send). It replaces `archive/redirect-map-v1.csv`.
- `redirects-webflow-import.csv`: 84 rows (imported on staging 12-01; hot tub row added 12-02; `/family-care` added 12-02 per the build spec), `source,target`, ready for Webflow's 301 import. Only real 301s; trailing slashes stripped from sources; same-URL rows, `/dev` (410) left out. `/online-hot-tub-prescriptions` is kept as its own page (Corey 11-30). `/contact.html` is not in this file: see Cloudflare below. Includes the 9 WordPress category archives in both `/category/x` and `/x` form (8 testimonial ones -> `/reviews`, `uncategorized` -> `/resources`).
  - Each old URL points straight at its final Webflow page. The Yoast redirect chains are flattened, so there are no hops through old WordPress URLs.
  - Every destination was checked on staging and returns 200.

## Carry over to Webflow

**Search engine verification**
- These meta tags are currently output by Yoast.
- Google: `JuWRygIyBxJ_vLcl9iiPUiMvhiD0rt93NXETXLlrTvc`
- Bing: `B21166683C04CF2661C7BBB5CE5A1026`
- If Search Console or Bing is verified with the meta tag (not DNS), add the tags to the Webflow site head before cutover, or the properties go unverified. Webflow: Site settings, SEO, Google site verification.

**Business schema**
- WordPress outputs `MedicalBusiness` JSON-LD from the "WP SEO Structured Data Schema" plugin.
- Rebuild it on Webflow with these fixes:
  - Hours are wrong. WordPress says Mo-Th 09:00-13:00 and 15:00-18:00. The current hours are 8am-1pm and 3pm-5pm.
  - Latitude is written as `30,275490` (comma), which is invalid. Use `30.275490`. Longitude is `-97.764122`.
  - Street: `1611 West 5th St, #110`, Austin, TX 78703. Phone: +1-512-472-1116. Email: contact@austin-chiropractor.com.

**Organization (Yoast)**
- Name: "West End Chiropractic Clinic"
- Logo: `/wp-content/uploads/logo.png`
- sameAs: Facebook only (`https://www.facebook.com/westendchiropractor`). The Instagram account is not listed in the schema, so add it on Webflow.

**robots.txt and sitemap**
- robots.txt allows everything and points to `/sitemap.xml`. Webflow generates both automatically.
- After launch, submit the new sitemap in Search Console.

**Settings that don't need moving**
- Title template `%%title%% %%page%% | %%sitename%%`. Webflow titles are set per page from the copy docs.
- Yoast noindex on archives and testimonials. There is no WordPress archive content on the new site.
- Breadcrumbs on. Twitter cards on, but no Twitter account is set.

## Redirect decisions to confirm with Corey

- `/services-treatments/`: there is no hub page on the new site. It currently goes to `/`.
- `/online-hot-tub-prescriptions/`: **kept** (Corey 11-30). Rebuilt as a standalone landing page at the same URL; the old Yoast URL now points to it.
- `/testimonials-category/*` (8 archive pages): go to `/reviews` (approved 11-30).
- `/dev`: dropped (approved 11-30). WordPress returns 410; Webflow can't send one.
- `/contact.html`: 301 to `/schedule-appointment` (Corey 11-30), done as a Cloudflare redirect rule at DNS setup.
- `/hot-tub-prescriptions-from-the-comfort-of-your-home`: 301 to `/online-hot-tub-prescriptions`, added in Webflow 12-02 (verified on staging).

## Notes

- WordPress uses trailing slashes (`/forms/`). Webflow serves the same paths without the slash, so the map lists both forms where they differ.
- The old WordPress page titles (in the CSV) are useful for comparison. The new titles and metas come from the copy docs and are already approved (ClickUp task 17tkuw68yaw).
