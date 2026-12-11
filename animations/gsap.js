if (typeof gsap === "undefined") {
    document.documentElement.classList.add("gsap-not-found");
}

function runWhenReady(fn) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
        fn();
    }
}

function runWhenLoaded(fn) {
    if (document.readyState === "complete") {
        fn();
    } else {
        window.addEventListener("load", fn, { once: true });
    }
}

// --- Empty CMS images ---
// A card whose CMS image field is empty (e.g. topics with no image) renders
// <img src="">. It shows nothing but is an invalid image; drop it.
runWhenReady(function removeEmptyImages() {
    document.querySelectorAll('img[src=""], img:not([src])').forEach((img) => img.remove());
});

// --- Heading tags ---
// Typography Heading text set through a component prop override arrives as a
// <p>, which strips the heading from the outline. Promote it to the level the
// heading variant names (h2 variant -> <h2>); "display" becomes an h2 so a page
// never gains a second h1. Registered first so it runs before word splitting.
runWhenReady(function fixHeadingTags() {
    document.querySelectorAll(".u-heading").forEach((wrap) => {
        const p = wrap.firstElementChild;
        if (!p || p.tagName !== "P" || wrap.children.length !== 1) return;
        const variant = wrap.getAttribute("data-wf--typography-heading--variant") || "";
        const tag = /^h[2-6]$/.test(variant) ? variant : "h2";
        const h = document.createElement(tag);
        for (const attr of p.attributes) h.setAttribute(attr.name, attr.value);
        h.append(...p.childNodes);
        p.replaceWith(h);
    });
});

// --- FAQ structured data ---
// Each page's FAQ section is a CMS list filtered by page, so build FAQPage
// JSON-LD from the rendered accordion. It stays in sync when FAQs change.
runWhenReady(function addFaqSchema() {
    // ponytail: pages with static FAQPage in page settings (SEO for non-JS crawlers) skip this
    const hasStatic = [...document.querySelectorAll('script[type="application/ld+json"]')]
        .some((s) => s.textContent.includes('"FAQPage"'));
    if (hasStatic) return;
    const items = [...document.querySelectorAll(".faq_wrap .accordion_item")]
        .map((item) => ({
            q: item.querySelector(".accordion_toggle_text")?.textContent.trim(),
            a: item.querySelector(".accordion_content_text")?.textContent.trim(),
        }))
        .filter((x) => x.q && x.a);
    if (!items.length) return;
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
    });
    document.head.appendChild(s);
});

// --- Cover images: ask for enough pixels ---
// Webflow's srcset `sizes` assumes an image is as wide as its box. With
// object-fit: cover a wide photo in a tall box is cropped, so it needs more
// pixels than that (the condition pages' "How it works" background needs ~2.5x
// on phones). Once an image loads, measure what it needs; if the file is too
// small, set `sizes` to the real width so the browser swaps in a bigger file.
// ponytail: measured once per image at load, not again on resize/rotate.
runWhenReady(function fixCoverImageSizes() {
    const check = (img) => {
        if (!img.naturalWidth || getComputedStyle(img).objectFit !== "cover") return;
        const r = img.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const need = Math.max(r.width, (r.height * img.naturalWidth) / img.naturalHeight);
        if (need * devicePixelRatio > img.naturalWidth * 1.1) img.sizes = Math.ceil(need) + "px";
    };
    document.querySelectorAll("img[srcset]").forEach((img) => {
        if (img.complete) check(img);
        else img.addEventListener("load", () => check(img), { once: true });
    });
});

// --- Unique SVG ids ---
// Inline SVG icons exported from Figma carry ids (clip0_...) and the same icon
// can appear twice on a page (blog share buttons), so ids repeat and a second
// copy can pick up the first copy's clipPath. Rename repeats and their url(#)
// and href references inside the same SVG.
runWhenReady(function uniqueSvgIds() {
    const seen = new Set();
    let n = 0;
    document.querySelectorAll("svg [id]").forEach((el) => {
        const old = el.id;
        if (!seen.has(old)) return seen.add(old);
        const id = old + "-" + ++n;
        el.id = id;
        el.closest("svg").querySelectorAll("*").forEach((node) => {
            for (const a of node.attributes) {
                if (a.value === "#" + old) node.setAttribute(a.name, "#" + id);
                else if (a.value.includes("url(#" + old + ")")) node.setAttribute(a.name, a.value.split("url(#" + old + ")").join("url(#" + id + ")"));
            }
        });
    });
});

// --- Intro video modal ---
// [data-modal-trigger="modal-intro"] opens .intro_modal_wrap. The YouTube src is
// only set while open, so closing stops playback and nothing plays in the background.
runWhenReady(function initIntroModal() {
    const modal = document.querySelector(".intro_modal_wrap");
    const triggers = document.querySelectorAll('[data-modal-trigger="modal-intro"]');
    if (!modal || !triggers.length) return;
    const iframe = modal.querySelector("iframe");
    const src = iframe && (iframe.dataset.src || iframe.src);
    if (iframe) iframe.removeAttribute("src");
    const content = modal.querySelector(".intro_modal_content");
    const closeBtn = modal.querySelector(".intro_modal_close button");
    const animate = typeof gsap !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Intro video");
    let opener = null;

    function open(trigger) {
        opener = trigger;
        if (iframe && src) iframe.src = src + (src.includes("?") ? "&" : "?") + "autoplay=1&rel=0";
        modal.style.display = "flex";
        document.documentElement.style.overflow = "hidden";
        if (window.lenis) window.lenis.stop();
        if (animate) {
            gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
            gsap.fromTo(content, { y: 24, scale: 0.97 }, { y: 0, scale: 1, duration: 0.5, ease: "power3.out" });
        }
        if (closeBtn) closeBtn.focus();
    }

    function close() {
        const done = () => {
            modal.style.display = "";
            if (iframe) iframe.removeAttribute("src");
            document.documentElement.style.overflow = "";
            if (window.lenis) window.lenis.start();
            if (opener) opener.focus();
        };
        if (animate) gsap.to(modal, { opacity: 0, duration: 0.25, ease: "power2.in", onComplete: done });
        else done();
    }

    const isOpen = () => modal.style.display === "flex";
    triggers.forEach((t) => t.addEventListener("click", (e) => { e.preventDefault(); open(t); }));
    if (closeBtn) closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (!content.contains(e.target) && !e.target.closest(".intro_modal_close")) close(); });
    document.addEventListener("keydown", (e) => {
        if (!isOpen()) return;
        if (e.key === "Escape") close();
        // ponytail: two focusable things (iframe, close), so Tab just bounces between them.
        if (e.key === "Tab" && closeBtn) {
            const els = [iframe, closeBtn].filter(Boolean);
            const i = els.indexOf(document.activeElement);
            e.preventDefault();
            els[(i + (e.shiftKey ? els.length - 1 : 1)) % els.length].focus();
        }
    });
});

// --- Review card order ---
// The review list is laid out with CSS columns, which fill top to bottom, so
// CMS order 1-2-3 runs down the first column. Deal the visible cards into one
// grid of column wrappers instead, each card in CMS order going to the
// shortest column, so the order reads across rows as in Figma and the columns
// stay level. The grid spans all the CSS columns, so the wrap's column count
// stays readable and is re-dealt when a breakpoint changes it. Without this
// script the CSS columns still show every card, just in column order.
runWhenReady(function dealReviewColumns() {
    document.querySelectorAll(".reviews_list_wrap").forEach((wrap) => {
        // Skip cards in hidden lists (display: none has no client rects).
        let items = [...wrap.querySelectorAll(".reviews_list_item")].filter(
            (el) => el.getClientRects().length
        );
        if (items.length < 2) return;

        const grid = document.createElement("div");
        grid.className = "reviews_list_grid";
        grid.style.cssText = "column-span:all;display:grid;align-items:start;";
        wrap.appendChild(grid);

        let dealt = 0;
        const deal = (force) => {
            const cs = getComputedStyle(wrap);
            const n = Math.max(1, parseInt(cs.columnCount, 10) || 1);
            if (n === dealt && !force) return;
            dealt = n;
            grid.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
            const gap = cs.columnGap === "normal" ? "1.5rem" : cs.columnGap;
            grid.style.columnGap = gap;
            // Measure first (cards keep their column width wherever they sit),
            // then place, so layout is read once instead of per card.
            const heights = items.map((el) => el.offsetHeight);
            const totals = new Array(n).fill(0);
            const cols = Array.from({ length: n }, () => document.createElement("div"));
            items.forEach((el, i) => {
                const c = totals.indexOf(Math.min(...totals));
                cols[c].appendChild(el);
                totals[c] += heights[i] + 1;
            });
            grid.replaceChildren(...cols);
        };
        deal();
        let resizeFrame = 0;
        window.addEventListener("resize", () => {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(() => deal());
        }, { passive: true });

        // Finsweet Load More inserts new cards beside existing ones, which
        // now live in the grid columns, so a render scrambles the columns and
        // strands cards above the grid. After every render, re-deal all
        // rendered cards in Finsweet's own order.
        if (!wrap.hasAttribute("fs-list-element")) return;
        window.FinsweetAttributes = window.FinsweetAttributes || [];
        window.FinsweetAttributes.push(["list", (lists) => {
            const list = lists.find((l) => l.listElement === wrap);
            if (!list) return;
            list.addHook("afterRender", (rendered) => {
                items = list.items.value
                    .filter((item) => list.renderedItems.has(item))
                    .map((item) => item.element);
                deal(true);
                return rendered;
            });
        }]);
    });
});

// --- Link-style button arrows ---
// A label that wraps is a block as wide as its container, so the arrow beside
// it lands at the far edge, away from the words. Balance the lines and shrink
// the label to its longest line so the arrow sits right after the text.
// Labels on one line are left alone.
runWhenReady(function hugWrappedLinkLabels() {
    const scope = '.button_main_wrap[data-wf--button-main--styles-variant="link"]';
    const wraps = document.querySelectorAll(`${scope} .button_main_text_wrap`);
    if (!wraps.length) return;
    const style = document.createElement("style");
    style.textContent = `${scope} .button_main_text{text-wrap:balance}` +
        `${scope} .is-wrapped > .button_main_icon_outer{align-self:flex-end}`;
    document.head.appendChild(style);

    const range = document.createRange();
    const fit = () => {
        const items = [];
        wraps.forEach((wrap) => {
            const text = wrap.querySelector(".button_main_text:not(.is-absolute)");
            if (!text) return;
            const icon = wrap.parentElement.querySelector(":scope > .button_main_icon_outer");
            wrap.style.width = "";
            if (icon) icon.style.marginBottom = "";
            wrap.parentElement.classList.remove("is-wrapped");
            items.push({ wrap, text, icon });
        });
        items.forEach((item) => {
            range.selectNodeContents(item.text);
            const rects = [...range.getClientRects()].filter((r) => r.width);
            item.lines = new Set(rects.map((r) => Math.round(r.top))).size;
            if (item.lines >= 2) {
                item.left = Math.min(...rects.map((r) => r.left));
                item.right = Math.max(...rects.map((r) => r.right));
            }
        });
        const wrapped = items.filter((item) => item.lines >= 2);
        wrapped.forEach((item) => {
            item.wrap.parentElement.classList.add("is-wrapped");
            item.wrap.style.width = `${Math.ceil(item.right - item.left) + 1}px`;
        });
        wrapped.forEach((item) => {
            if (!item.icon) return;
            item.lineHeight = parseFloat(getComputedStyle(item.text).lineHeight);
            item.wrapHeight = item.wrap.offsetHeight;
            item.iconHeight = item.icon.offsetHeight;
        });
        wrapped.forEach((item) => {
            if (!item.icon) return;
            const lastLine = item.wrapHeight - (item.lines - 1) * item.lineHeight;
            item.icon.style.marginBottom = `${(lastLine - item.iconHeight) / 2}px`;
        });
    };
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    runWhenLoaded(fit);
    let frame;
    window.addEventListener("resize", () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fit);
    });
});

// --- Reviews page table of contents ---
// The "On this page" list and the condition sections are two lists of the same
// CMS collection. Pair them by name: each section gets an id slugged from its
// heading, each TOC link points at it, and the orange marker slides to the
// section in view. Not an animation, so it runs without GSAP.
runWhenReady(function initContentToc() {
    const toc = document.querySelector(".content_toc_wrap");
    if (!toc) return;
    const slug = (s) => s.trim().toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const sections = new Map();

    // Blog posts: the Designer ships one placeholder link. Build the list from
    // the article's H2s, cloning that link so the Designer styling carries over.
    const article = toc.classList.contains("is-blog") && document.querySelector(".blog_content_text, .blog_content_wrap .content_text");
    if (article) {
        const template = toc.querySelector(".content_toc_list_wrap > li");
        // Direct children only: an H2 inside a card embedded in the body (e.g. the CTA card) is not a section.
        const headings = [...article.querySelectorAll(":scope > h2")].filter((h) => h.textContent.trim());
        if (!template || !headings.length) {
            // Remove, not hide: the Designer placeholder ("Link" -> #chiropractic-license)
            // would otherwise stay in the DOM as a broken anchor.
            toc.remove();
            return;
        }
        headings.forEach((heading) => {
            const base = heading.id || slug(heading.textContent);
            let id = base;
            for (let n = 2; sections.has(id) || (document.getElementById(id) && document.getElementById(id) !== heading); n++) id = `${base}-${n}`;
            heading.id = id;
            heading.style.scrollMarginTop = "11rem";
            sections.set(id, heading);
            const item = template.cloneNode(true);
            const link = item.querySelector(".content_toc_list_link");
            const text = item.querySelector(".content_toc_list_text") || link;
            text.textContent = heading.textContent.trim();
            link.dataset.tocTarget = id;
            template.parentElement.appendChild(item);
        });
        template.remove();
    }

    // Reviews page condition blocks and Credentials & Compliance sections.
    document.querySelectorAll(".curated_reviews_section, .legal_section").forEach((section) => {
        const heading = section.querySelector("h2");
        if (!heading) return;
        section.id = section.id || slug(heading.textContent);
        // Clear the fixed nav when the page opens on #section.
        section.style.scrollMarginTop = "11rem";
        sections.set(section.id, section);
    });

    // Terms: the list points at H3 subheads, either inside a legal section or
    // in the single rich text block the Terms page now uses.
    document.querySelectorAll(".legal_section h3, .legal_body > .content_text h3").forEach((heading) => {
        const id = heading.id || slug(heading.textContent);
        if (!id || sections.has(id)) return;
        heading.id = id;
        heading.style.scrollMarginTop = "11rem";
        sections.set(id, heading);
    });

    const links = [...toc.querySelectorAll(".content_toc_list_link")].filter((link) => {
        const id = link.dataset.tocTarget || slug(link.textContent);
        if (!sections.has(id)) return false;
        link.setAttribute("href", `#${id}`);
        link.dataset.tocTarget = id;
        return true;
    });
    if (!links.length) return;

    // Below desktop the layout stacks, so the list folds into a bar that
    // opens on tap. The collapse is opt-in via a class JS adds: without JS
    // the list simply stays open.
    const mobile = window.matchMedia("(max-width: 991px)");
    const header = toc.querySelector(".content_toc_header");
    const body = toc.querySelector(".content_toc_body");
    if (header && body) {
        const style = document.createElement("style");
        style.textContent = `
@media (max-width: 991px) {
  .content_toc_wrap.is-collapsible { position: relative; top: auto; z-index: 5; }
  .is-collapsible.is-open { border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
  .is-collapsible .content_toc_body { position: absolute; left: 0; right: 0; top: 100%; padding: 0 1.5rem; background-color: #fff; border-bottom-left-radius: 1rem; border-bottom-right-radius: 1rem; box-shadow: 0 14px 20px -14px rgba(15, 45, 64, 0.28); }
  .is-collapsible .content_toc_list_wrap::after { content: ""; display: block; height: 1.5rem; }
  .is-collapsible .content_toc_header { cursor: pointer; }
  .is-collapsible .content_toc_title { white-space: nowrap; }
  .is-collapsible.is-flipping .content_toc_header { overflow: hidden; }
  .content_toc_wrap.is-flipping { transition: none !important; }
  .is-collapsible .content_toc_icon { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .is-collapsible.is-open .content_toc_icon { transform: rotate(180deg); }
  .is-collapsible .content_toc_body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
  .is-collapsible .content_toc_body > * { min-height: 0; overflow: hidden; }
  .is-collapsible.is-open .content_toc_body { grid-template-rows: 1fr; }
  .is-collapsible:not(.is-open) .content_toc_body { box-shadow: none; }
  /* Blog bar carries a 1px border on mobile; continue it around the open list. */
  .content_toc_wrap.is-blog.is-open:not(.is-fab) .content_toc_body { left: -1px; right: -1px; border: 1px solid var(--swatch--dark-900-o20); border-top: 0; }
  .content_toc_fab_icon { display: none; width: 1.375rem; height: 1.375rem; }
  /* The shadow is a drop-shadow on the wrap so it follows the clip-path as the
     circle grows into the panel (a box-shadow would be clipped away). */
  .content_toc_wrap.is-fab { position: fixed; top: auto; left: auto; right: 1rem; bottom: 1rem; width: 3.5rem; height: 3.5rem; margin: 0; z-index: 50; border-radius: 50%; box-shadow: none; filter: drop-shadow(0 4px 6px rgba(15, 45, 64, 0.18)) drop-shadow(0 0 0.5px rgba(15, 45, 64, 0.3)); opacity: 1 !important; transition: opacity 0.3s ease, scale 0.3s ease; }
  .is-fab.is-open { border-radius: 50%; }
  .is-fab .content_toc_header { position: relative; z-index: 2; width: 100%; height: 100%; padding: 0; justify-content: center; }
  .is-fab .content_toc_icon { display: none; }
  .is-fab .content_toc_fab_icon { display: block; }
  /* Open = the button's circle grows into the panel: the panel sits on the
     button's corner and its clip starts as exactly that circle. */
  .is-fab .content_toc_body { top: auto; left: auto; right: 0; bottom: 0; z-index: 1; width: min(20rem, calc(100vw - 2rem)); max-height: calc(100vh - 8rem); overflow: auto; padding: 0 1.5rem 3.5rem; border-radius: 0; box-shadow: none !important; grid-template-rows: 1fr; visibility: hidden; background-color: var(--toc-fab-bg, #f3f1ec); clip-path: inset(calc(100% - 3.5rem) 0 0 calc(100% - 3.5rem) round 1.75rem); transition: clip-path 0.34s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s ease, visibility 0s linear 0.34s; }
  .is-fab.is-open .content_toc_body { visibility: visible; background-color: #fff; clip-path: inset(0 round 1rem); transition: clip-path 0.52s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.4s ease, visibility 0s; }
  .is-fab .content_toc_list_wrap { opacity: 0; transform: translateY(0.5rem); transition: opacity 0.14s ease, transform 0.2s ease; }
  .is-fab.is-open .content_toc_list_wrap { opacity: 1; transform: none; transition: opacity 0.28s ease 0.08s, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.06s; }
  .is-fab .content_toc_list_wrap::before { content: ""; display: block; height: 1.5rem; }
  .is-fab .content_toc_list_wrap::after { height: 0.25rem; }
  /* The bar's label returns as the panel's footer, left of the close button. */
  .is-fab .content_toc_title { position: absolute; top: 50%; left: calc(3.5rem - min(20rem, 100vw - 2rem) + 1.5rem); translate: 0 -50%; visibility: hidden; opacity: 0; transition: opacity 0.12s ease, visibility 0s linear 0.12s; }
  .is-fab.is-open .content_toc_title { visibility: visible; opacity: 1; transition: opacity 0.28s ease 0.14s, visibility 0s; }
  /* Rail glyph morphs into a close X: the outer lines swing into the cross, the rest fade. */
  .content_toc_fab_icon path { transform-box: fill-box; transform-origin: center; transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease; }
  .is-fab.is-open .toc-fab-l1 { transform: translate(-2px, 5px) rotate(45deg) scaleX(0.8); }
  .is-fab.is-open .toc-fab-l2 { transform: scaleX(0); opacity: 0; }
  .is-fab.is-open .toc-fab-l3 { transform: translate(-0.5px, -5px) rotate(-45deg) scaleX(1.143); }
  .is-fab.is-open .toc-fab-rail { transform: translateX(-2px); opacity: 0; }
  .is-fab.is-fab-away { opacity: 0 !important; scale: 0.6; pointer-events: none; }
}
@media (prefers-reduced-motion: reduce) {
  .is-fab .content_toc_body, .is-fab .content_toc_list_wrap, .is-fab .content_toc_title, .content_toc_fab_icon path { transition: none !important; }
}
@media (min-width: 992px) {
  .content_toc_icon, .content_toc_fab_icon { display: none; }
  .content_toc_header { cursor: default; }
}`;
        document.head.appendChild(style);

        body.id = body.id || "content-toc-list";
        header.type = "button";
        header.setAttribute("aria-controls", body.id);
        // The label is hidden in FAB mode, so name the button directly.
        const title = toc.querySelector(".content_toc_title");
        header.setAttribute("aria-label", title ? title.textContent.trim() : "On this page");
        // FAB glyph: the list's own rail, with its orange active marker.
        header.insertAdjacentHTML("beforeend", `<svg class="content_toc_fab_icon" viewBox="0 0 22 22" fill="none" aria-hidden="true">
  <path class="toc-fab-l1" d="M8 6h10" stroke="#0f2d40" stroke-width="1.8" stroke-linecap="round"/>
  <path class="toc-fab-l2" d="M8 11h10" stroke="#0f2d40" stroke-width="1.8" stroke-linecap="round"/>
  <path class="toc-fab-l3" d="M8 16h7" stroke="#0f2d40" stroke-width="1.8" stroke-linecap="round"/>
  <path class="toc-fab-rail" d="M4 4.5v3" stroke="#e8512a" stroke-width="2.2" stroke-linecap="round"/>
  <path class="toc-fab-rail" d="M4 10v2M4 15v2" stroke="#0f2d40" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>
</svg>`);
        // The panel starts in the button's own colour, then settles to white.
        toc.style.setProperty("--toc-fab-bg", getComputedStyle(toc).backgroundColor);
        toc.classList.add("is-collapsible");
    }
    const isOpen = () => toc.classList.contains("is-open");
    const setOpen = (open) => {
        if (!header) return;
        toc.classList.toggle("is-open", open);
        header.setAttribute("aria-expanded", String(open || !mobile.matches));
        // Link rects are zero while folded; re-place the marker once open.
        if (open) setTimeout(() => { active = null; update(); }, 420);
    };
    if (header) {
        header.addEventListener("click", (event) => {
            if (!mobile.matches) return;
            event.stopPropagation();
            setOpen(!isOpen());
        });
        document.addEventListener("click", (event) => { if (isOpen() && !toc.contains(event.target)) setOpen(false); });
        document.addEventListener("keydown", (event) => { if (event.key === "Escape" && isOpen()) { setOpen(false); header.focus(); } });
        mobile.addEventListener("change", () => setOpen(false));
    }

    // Once the bar scrolls up under the nav, it morphs (GSAP Flip) into a
    // floating button whose list opens upward; scrolling back restores it.
    // A placeholder keeps the bar's slot so the page never jumps.
    const FlipPlugin = window.Flip;
    if (window.gsap && FlipPlugin) gsap.registerPlugin(FlipPlugin);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const placeholder = document.createElement("div");
    placeholder.setAttribute("aria-hidden", "true");
    const reviewsSection = toc.closest("section");
    let fab = false;
    let flipId = 0;
    const toFab = (on) => {
        if (on === fab || !header) return;
        fab = on;
        setOpen(false);
        const state = FlipPlugin && !reduceMotion ? FlipPlugin.getState(toc, { props: "borderRadius,boxShadow" }) : null;
        if (on) {
            // The blog sidebar is display: contents, so the bar is a flex item of
            // the layout and sits first via order (u-order-first). The placeholder
            // must take the same order and margins or it lands at the end and the
            // page jumps (and the FAB check reads the wrong spot and flickers).
            // Still in place if the flip back to the bar hasn't finished.
            if (!placeholder.isConnected) {
                const cs = getComputedStyle(toc);
                placeholder.style.cssText = `height:${toc.offsetHeight}px;order:${cs.order};margin:${cs.margin};flex:none;`;
                toc.before(placeholder);
            }
            // Float from <body>: an ancestor with container-type or z-index
            // (the blog layout has both) would trap position: fixed and z-index.
            document.body.appendChild(toc);
            toc.classList.add("is-fab");
        } else {
            toc.classList.remove("is-fab", "is-fab-away");
            // Keep the placeholder holding the bar's height while the box flips
            // back (absolute, below); otherwise Flip animates the in-flow height
            // from the FAB's 56px and the content under it shifts.
            placeholder.before(toc);
            if (!state) placeholder.remove();
        }
        if (state) {
            const id = ++flipId;
            // While the box resizes, clip its contents; on the way back to the
            // bar, hold the label and chevron until there's room for them.
            const barContent = toc.querySelectorAll(".content_toc_title, .content_toc_icon");
            toc.classList.add("is-flipping");
            if (!on) gsap.set(barContent, { opacity: 0 });
            FlipPlugin.from(state, {
                duration: 0.55,
                ease: "power3.inOut",
                scale: false,
                absolute: !on,
                onComplete: () => {
                    gsap.set(toc, { clearProps: "transform,width,height,top,left,position" });
                    toc.classList.remove("is-flipping");
                    // Only the latest flip back may drop it; an older one completing
                    // (getState or a newer flip interrupts it) must not.
                    if (!on && id === flipId) placeholder.remove();
                }
            });
            if (!on) gsap.to(barContent, { opacity: 1, duration: 0.25, delay: 0.38, ease: "power1.out", clearProps: "opacity" });
        }
    };
    const checkFab = () => {
        if (!header) return;
        if (!mobile.matches) { toFab(false); return; }
        const navEl = document.querySelector(".nav_component");
        const navBottom = navEl ? navEl.getBoundingClientRect().bottom : 0;
        const anchorBottom = (fab ? placeholder : toc).getBoundingClientRect().bottom;
        // A few px of hysteresis so it doesn't flicker at the boundary.
        toFab(fab ? anchorBottom < navBottom + 8 : anchorBottom < navBottom);
        if (fab && reviewsSection) {
            const away = reviewsSection.getBoundingClientRect().bottom < window.innerHeight * 0.75;
            toc.classList.toggle("is-fab-away", away);
            if (away && isOpen()) setOpen(false);
        }
    };
    let fabTicking = false;
    window.addEventListener("scroll", () => {
        if (fabTicking) return;
        fabTicking = true;
        requestAnimationFrame(() => { fabTicking = false; checkFab(); });
    }, { passive: true });
    window.addEventListener("resize", checkFab);

    // Webflow's and Lenis's anchor scrolling ignore the fixed nav, so the
    // heading lands under it. Scroll ourselves, stopping below the nav.
    const nav = document.querySelector(".nav_component");
    toc.addEventListener("click", (event) => {
        const link = event.target.closest("[data-toc-target]");
        if (!link) return;
        event.preventDefault();
        event.stopPropagation();
        const section = sections.get(link.dataset.tocTarget);
        // The open list overlays the page, so closing it shifts nothing.
        if (mobile.matches) setOpen(false);
        const offset = (nav ? nav.offsetHeight : 0) + 32;
        const top = section.getBoundingClientRect().top + window.scrollY - offset;
        if (window.lenis) window.lenis.scrollTo(top);
        else window.scrollTo({ top, behavior: "smooth" });
        history.replaceState(null, "", `#${section.id}`);
    });

    // One marker for the whole list, moved to the active link. The Designer
    // ships it inside the first link; lift it onto the list so it can slide.
    const list = links[0].closest(".content_toc_list_wrap") || links[0].parentElement.parentElement;
    const marker = toc.querySelector(".content_toc_border") || document.createElement("div");
    marker.classList.add("content_toc_border");
    list.style.position = "relative";
    list.appendChild(marker);
    marker.style.transition = "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), height 0.35s cubic-bezier(0.22, 1, 0.36, 1)";

    let active = null;
    const setActive = (link) => {
        if (link === active) return;
        if (active) active.removeAttribute("aria-current");
        active = link;
        link.setAttribute("aria-current", "location");
        const listTop = list.getBoundingClientRect().top;
        const rect = link.getBoundingClientRect();
        marker.style.transform = `translateY(${rect.top - listTop}px)`;
        marker.style.height = `${rect.height}px`;
    };

    // Active = the last section whose top has passed a line 35% down the viewport.
    const update = () => {
        const line = window.innerHeight * 0.35;
        let current = links[0];
        for (const link of links) {
            if (sections.get(link.dataset.tocTarget).getBoundingClientRect().top <= line) current = link;
        }
        setActive(current);
    };
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; update(); });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { active = null; update(); });
    update();
    setOpen(false);
});

// --- Booking widget (Schedule Appointment hero) ---
// Not an animation, so it runs on its own, without GSAP and regardless of
// reduced motion. The Webflow markup ships a static month as the fallback;
// this re-renders the month from today, and wires date, time and month
// navigation so the selection summary in the footer stays in sync.
runWhenReady(function initBookingWidget() {
    const root = document.querySelector("[data-booking]");
    if (!root) return;
    const datesEl = root.querySelector("[data-booking-dates]");
    const monthEl = root.querySelector("[data-booking-month]");
    const prevBtn = root.querySelector("[data-booking-prev]");
    const nextBtn = root.querySelector("[data-booking-next]");
    const dayEl = root.querySelector("[data-booking-day]");
    const fullEl = root.querySelector("[data-booking-selected-full]");
    const shortEl = root.querySelector("[data-booking-selected-short]");
    const slots = [...root.querySelectorAll("[data-booking-slot]")];
    if (!datesEl || !monthEl) return;

    const OPEN_DAYS = [1, 2, 3, 4]; // Monday to Thursday
    const fmt = (opts) => new Intl.DateTimeFormat("en-US", opts);
    const monthFmt = fmt({ month: "long", year: "numeric" });
    const dayFmt = fmt({ weekday: "long", month: "long", day: "numeric" });
    const shortFmt = fmt({ weekday: "short", month: "short", day: "numeric" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isOpen = (d) => d >= today && OPEN_DAYS.includes(d.getDay());
    const firstOpenFrom = (d) => {
        const c = new Date(d);
        for (let i = 0; i < 62; i++, c.setDate(c.getDate() + 1)) if (isOpen(c)) return new Date(c);
        return null;
    };

    let selected = firstOpenFrom(today);
    if (!selected) return;
    let view = new Date(selected.getFullYear(), selected.getMonth(), 1);
    const minView = new Date(today.getFullYear(), today.getMonth(), 1);
    let time = (slots.find((s) => s.classList.contains("is-selected")) || {}).textContent || "";
    time = time.trim();

    function updateSummary() {
        if (dayEl) dayEl.textContent = dayFmt.format(selected);
        if (fullEl) fullEl.textContent = time ? `${dayFmt.format(selected)} at ${time}` : `${dayFmt.format(selected)}, choose a time`;
        if (shortEl) shortEl.textContent = time ? `${shortFmt.format(selected)} at ${time}` : shortFmt.format(selected);
    }

    function render() {
        monthEl.textContent = monthFmt.format(view);
        const atMin = view <= minView;
        if (prevBtn) {
            prevBtn.setAttribute("aria-disabled", String(atMin));
            prevBtn.style.opacity = atMin ? "0.4" : "";
            prevBtn.style.cursor = atMin ? "default" : "";
        }
        const frag = document.createDocumentFragment();
        for (let i = 0; i < view.getDay(); i++) frag.appendChild(document.createElement("div"));
        const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
        for (let day = 1; day <= days; day++) {
            const d = new Date(view.getFullYear(), view.getMonth(), day);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = String(day);
            btn.className = "booking_date";
            btn.setAttribute("aria-label", dayFmt.format(d));
            if (isOpen(d)) {
                const on = d.getTime() === selected.getTime();
                btn.classList.add(on ? "is-selected" : "is-available");
                btn.setAttribute("aria-pressed", String(on));
                btn.addEventListener("click", () => {
                    selected = d;
                    render();
                    updateSummary();
                });
            } else {
                btn.disabled = true;
            }
            frag.appendChild(btn);
        }
        datesEl.replaceChildren(frag);
    }

    function step(delta) {
        const next = new Date(view.getFullYear(), view.getMonth() + delta, 1);
        if (next < minView) return;
        view = next;
        render();
    }
    if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => step(1));

    slots.forEach((slot) => {
        slot.setAttribute("aria-pressed", String(slot.classList.contains("is-selected")));
        slot.addEventListener("click", () => {
            slots.forEach((s) => {
                s.classList.toggle("is-selected", s === slot);
                s.setAttribute("aria-pressed", String(s === slot));
            });
            time = slot.textContent.trim();
            updateSummary();
        });
    });

    // Webflow reserves the type attribute; stop buttons defaulting to submit.
    root.querySelectorAll("button").forEach((b) => (b.type = "button"));

    render();
    updateSummary();
});

runWhenReady(() => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        document.documentElement.classList.add("gsap-not-found");
        return;
    }

    // Visitors who ask for reduced motion get the finished page with no
    // reveals at all. Reusing the fail-open class lifts the flicker-prevention
    // hiding in CSS, so every section is simply visible from the start.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.documentElement.classList.add("gsap-not-found");
        return;
    }
    gsap.registerPlugin(ScrollTrigger);
    // Section inits are shared across page templates; a section missing an
    // optional child passes null to a tween, which is harmless but warns.
    gsap.config({ nullTargetWarn: false });

    // Inject word-mask rules once instead of writing inline style.cssText on
    // hundreds of span elements per page.
    // vertical-align: bottom, not top: headings carry text-box: cap alphabetic,
    // and Safari trims the first line box so top-aligned masks pull line 2 up.
    if (!document.getElementById("gsap-word-mask-styles")) {
        const maskStyle = document.createElement("style");
        maskStyle.id = "gsap-word-mask-styles";
        maskStyle.textContent =
            ".word-mask{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:0.15em;margin-bottom:-0.15em}.word-inner{display:inline-block}";
        document.head.appendChild(maskStyle);
    }

    const min53RemQuery = window.matchMedia("(min-width: 53rem)");
    let cachedRootFontSize = 0;
    function getRootFontSize() {
        if (!cachedRootFontSize) {
            cachedRootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        }
        return cachedRootFontSize;
    }
    window.addEventListener("resize", () => {
        cachedRootFontSize = 0;
    }, { passive: true });

    const deferredInits = [];
    let queuedScrollTriggers = [];
    let initComplete = false;
    let needsRefresh = false;

    // Track every pending reveal check so any ScrollTrigger.refresh() or late
    // scroll restoration can immediately settle sections/cards that landed at
    // or above their trigger line without waiting for a scroll event.
    const pendingReveals = [];

    // Each check returns true once settled so flush can drop it — keeps the
    // indefinite low-rate poll cheap instead of walking every section forever.
    function flushPendingReveals() {
        for (let i = pendingReveals.length - 1; i >= 0; i -= 1) {
            if (pendingReveals[i]()) pendingReveals.splice(i, 1);
        }
    }

    // ScrollTrigger's own onEnter only fires on a continuous scroll that
    // actually crosses a trigger's start line on a tracked frame. A fast or
    // instant jump (scrollTo, an anchor link, keyboard End, programmatic
    // restore) can land past a section's start and end with the native
    // "scroll" event never firing at all, so onEnter never runs and a
    // once-only reveal never happens — confirmed in testing, where neither
    // "scroll" nor requestAnimationFrame fired reliably in a backgrounded
    // automation tab even though document.hidden reported false. setInterval
    // keeps running regardless of that throttling, so the fallback poll uses
    // it instead of rAF: it re-checks every pending section's own rect-based
    // checkPosition on a short interval for the first few seconds after load
    // (when a jump is most likely — an anchor link or scroll restoration
    // lands immediately), then keeps polling at a much lower rate
    // indefinitely as a final safety net, since the array is tiny and each
    // check is just a couple of getBoundingClientRect reads.
    window.addEventListener("scroll", flushPendingReveals, { passive: true });
    window.addEventListener("hashchange", flushPendingReveals, { passive: true });

    const revealObserver = typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) flushPendingReveals();
        }, { rootMargin: "0px 0px -15% 0px" })
        : null;

    // Fallback poll covers the post-load window (scroll restoration, anchor jumps,
    // backgrounded tabs) then stops so the page does not wake the CPU forever.
    const pollStart = Date.now();
    let pollTimer = setInterval(() => {
        flushPendingReveals();
        const elapsed = Date.now() - pollStart;
        if (!pendingReveals.length || elapsed >= 15000) {
            clearInterval(pollTimer);
            pollTimer = null;
        } else if (elapsed >= 3000 && pollTimer) {
            clearInterval(pollTimer);
            pollTimer = setInterval(() => {
                flushPendingReveals();
                if (!pendingReveals.length || Date.now() - pollStart >= 15000) {
                    clearInterval(pollTimer);
                    pollTimer = null;
                }
            }, 750);
        }
    }, 150);

    function mountScrollTrigger(sectionRoot, tl, start = "top 80%") {
        let settled = false;
        let trigger = null;
        let checkCount = 0;

        // Image wipes leave a rounded inset() clip-path on the element when they
        // finish. Drop it once the timeline is done, so a full-bleed image (e.g.
        // the About hero on phones) doesn't keep rounded corners; any rounding
        // the design wants comes from the element's own CSS border-radius.
        // Same for .image_element: its hover zoom is a CSS transform
        // (scale off the hover trigger), and the inline transform GSAP leaves
        // after a reveal (ending at scale 1, x 0) overrides it, so hover did nothing.
        const clearClips = () => {
            const tweens = tl.getChildren(true, true, false);
            const wiped = tweens
                .filter((t) => t.vars && t.vars.clipPath !== undefined)
                .flatMap((t) => t.targets());
            if (wiped.length) gsap.set(wiped, { clearProps: "clipPath" });
            const imgs = tweens.flatMap((t) => t.targets()).filter((el) => el instanceof Element && el.matches(".image_element"));
            if (imgs.length) gsap.set(imgs, { clearProps: "transform,translate,rotate,scale" });
        };

        const settle = (skipToEnd) => {
            if (settled) return;
            settled = true;
            if (revealObserver) revealObserver.unobserve(sectionRoot);

            if (skipToEnd) {
                tl.progress(1);
                clearClips();
            } else {
                tl.eventCallback("onComplete", clearClips);
                // .play() alone only schedules the next GSAP ticker tick; force
                // one synchronous render now so the visibility/set state lands
                // immediately rather than waiting on the next rAF-driven tick.
                tl.progress(0).play();
                gsap.ticker.tick();
            }

            if (trigger) {
                const st = trigger;
                trigger = null;
                // Defer kill so we never mutate ScrollTrigger's internal array
                // while ScrollTrigger.refresh() is iterating over it.
                gsap.delayedCall(0, () => st.kill());
            }
        };

        const checkPosition = () => {
            if (settled) return true;
            checkCount += 1;
            const rect = sectionRoot.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;

            // "Already scrolled completely past" only means something once the
            // page's own layout has settled. On the very first check — called
            // synchronously while ScrollTrigger.create() is still running at
            // DOMContentLoaded — every section above this one may still be its
            // pre-image collapsed height, so a low section like a closing CTA
            // can measure as rect.bottom <= 0 against a page that LOOKS short
            // but isn't really. Treating that as "scrolled past" here would
            // permanently settle (and kill the trigger for) a section nobody
            // has scrolled past yet, leaving it stuck hidden forever once
            // real layout kicks in. So the bottom<=0 fast-path only applies
            // from the second check onward (a real refresh/resize/scroll
            // event), never the first.
            if (checkCount > 1 && rect.bottom <= 0) {
                settle(true);
                return true;
            }

            if (rect.top <= vh * 0.8) {
                settle(false);
            }
            return settled;
        };

        // Do not pass `once: true` here: GSAP 3.15 can recursively refresh and
        // self-kill earlier `once: true` triggers during subsequent trigger
        // creation, shrinking its internal array mid-loop and throwing
        // "Cannot read properties of undefined (reading 'end')".
        const st = ScrollTrigger.create({
            trigger: sectionRoot,
            start,
            onEnter: () => {
                const rect = sectionRoot.getBoundingClientRect();
                settle(rect.bottom <= 0);
            },
            onEnterBack: () => settle(false),
            onRefresh: checkPosition
        });
        trigger = st;

        // If onRefresh already settled this trigger synchronously during
        // ScrollTrigger.create(), `trigger` was still null inside settle();
        // schedule cleanup now.
        if (settled) {
            trigger = null;
            gsap.delayedCall(0, () => st.kill());
        } else {
            pendingReveals.push(checkPosition);
            if (revealObserver) revealObserver.observe(sectionRoot);
            checkPosition();
        }
    }

    function revealSectionOnScroll(sectionRoot, tl, start = "top 80%") {
        if (queuedScrollTriggers !== null) {
            queuedScrollTriggers.push([sectionRoot, tl, start]);
            return;
        }
        mountScrollTrigger(sectionRoot, tl, start);
    }

    function flushQueuedScrollTriggers() {
        if (!queuedScrollTriggers || !queuedScrollTriggers.length) return;
        const batch = queuedScrollTriggers;
        queuedScrollTriggers = [];
        for (let i = 0; i < batch.length; i += 1) {
            mountScrollTrigger(batch[i][0], batch[i][1], batch[i][2]);
        }
    }

    function splitHeadingIntoWords(heroRoot, headingSelector) {
        const heading = heroRoot.querySelector(headingSelector);
        // Usually the selector resolves to a wrapper div containing the real
        // h1-h3/p; some headings (a plain div carrying heading text directly,
        // an h3 with no wrapper, or a styled div with no heading tag at all)
        // ARE the text element themselves, so fall back to the matched
        // element itself when it has no such child.
        const h2 = heading && (heading.matches("h1, h2, h3, p") ? heading : heading.querySelector("h1, h2, h3, p") || heading);
        // Scoped to this heading's own subtree, not the whole heroRoot — a
        // section can split more than one heading (e.g. the main title plus
        // two smaller ones), and they all share the .word-inner class, so a
        // heroRoot-wide query would return every split heading's words
        // pooled together instead of just this call's own.
        if (!h2) return [];
        // Page H1s stay as plain text: splitting re-renders the heading after
        // the scripts load, and Chrome counts that as the page's Largest
        // Contentful Paint (2.6 s on mobile instead of ~1.2 s). Returning no
        // words leaves the H1 static; the rest of the hero still animates.
        if (h2.tagName === "H1") return [];
        if (h2.dataset.split) return h2.querySelectorAll(".word-inner");

        // Screen readers get the original text (aria-label on headings, a hidden copy
        // elsewhere, see below); the split
        // markup that builds the word-mask animation is hidden from them so
        // nothing gets read out word-by-word or garbled by the extra spans.
        const fullText = h2.textContent;
        const isHeadingTag = /^H[1-6]$/.test(h2.tagName);
        // aria-label is only permitted on elements with a role. Real headings
        // have one; a p or div styled as a heading does not, so those get a
        // visually hidden copy of the text instead.
        if (isHeadingTag) h2.setAttribute("aria-label", fullText);

        const visual = document.createElement("span");
        visual.setAttribute("aria-hidden", "true");
        while (h2.firstChild) visual.appendChild(h2.firstChild);
        if (!isHeadingTag) {
            const srText = document.createElement("span");
            srText.textContent = fullText;
            srText.style.cssText =
                "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;";
            h2.appendChild(srText);
        }
        h2.appendChild(visual);

        const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) textNodes.push(node);

        const inners = [];
        textNodes.forEach((textNode) => {
            const parts = textNode.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
                if (part.trim() === "") {
                    frag.appendChild(document.createTextNode(part));
                    return;
                }
                const mask = document.createElement("span");
                mask.className = "word-mask";
                const inner = document.createElement("span");
                inner.className = "word-inner";
                inner.textContent = part;
                mask.appendChild(inner);
                frag.appendChild(mask);
                inners.push(inner);
            });
            textNode.parentNode.replaceChild(frag, textNode);
        });
        h2.dataset.split = "true";
        return inners;
    }

    function animateHeroBackdrop(tl, heroRoot, bgImageClass) {
        bgImageClass = bgImageClass || "hero_bg_image";
        // DOM order of the mobile/desktop bg images isn't fixed — the CSS picks
        // which one is on screen per breakpoint via a data attribute, so animate
        // whichever one is actually visible, never a fixed DOM position. Some
        // heroes (home) keep both displayed and stack the mobile one on top, so
        // take the last displayed image: later siblings paint above earlier ones.
        const topImage = [...heroRoot.querySelectorAll("." + bgImageClass)]
            .filter((img) => img.tagName === "IMG" && getComputedStyle(img).display !== "none")
            .pop();
        if (!topImage) return;

        // Every section background (heroes, how/cover/first-visit sections, CTA)
        // settles the same way at every size: from 1.05 down to 1, never up
        // from smaller (that left the image's edges showing on phones).
        tl.set(topImage, { scale: 1.05, autoAlpha: 0 }, 0)
            // Image settles from a slight zoom. Overlay is CSS-driven, never animated here.
            .to(topImage, { autoAlpha: 1, scale: 1, duration: 1.3, ease: "power2.out" }, 0);
    }

    // Every clip-path wipe below rounds its corners with "round 1rem" so the
    // wrap's own border radius survives the animation. Same radius at every
    // size by default; mobileRadiusRem lets one call site use a smaller radius
    // on mobile instead (only the Who section's image pair does this).
    // Tween these with fromTo, never a bare .to: Chrome shortens the start
    // value it reads back ("100% 0px 0px 0px" -> "100% 0px 0px"), so GSAP pairs
    // the wrong numbers and the corners and edges jump mid-wipe.
    function roundedClip(insetValues, radiusRem = 1, mobileRadiusRem = radiusRem) {
        const radius = !min53RemQuery.matches ? mobileRadiusRem : radiusRem;
        return `inset(${insetValues} round ${radius}rem)`;
    }

    // Timeline list wipe only: same rule, checked via an actual media query
    // (not the shared width math above) per its own breakpoint.
    function roundedClipTimeline(insetValues, radiusRem = 1) {
        const radius = !min53RemQuery.matches ? 0 : radiusRem;
        return `inset(${insetValues} round ${radius}rem)`;
    }

    // Shared beats for section timelines so pages read as one system.
    const rise = (tl, targets, at, opts = {}) => {
        if (!targets || targets.length === 0) return;
        tl.set(targets, { opacity: 0, y: opts.y || 14 }, 0).to(
            targets,
            {
                opacity: 1,
                y: 0,
                duration: opts.duration || 0.6,
                stagger: opts.stagger || 0,
                ease: opts.ease || "power2.out"
            },
            at
        );
    };
    const riseWords = (tl, words, at) => {
        if (!words || !words.length) return;
        tl.set(words, { yPercent: 115, rotate: 3 }, 0).to(
            words,
            { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" },
            at
        );
    };
    // Image wrap wipes open toward its own outer edge while the photo inside
    // settles from a slight zoom. "fromRight" = content sits to the left.
    const wipeImage = (tl, wrap, at, fromRight = true) => {
        if (!wrap) return;
        const img = wrap.querySelector("img");
        tl.set(wrap, { clipPath: roundedClip(fromRight ? "0px 100% 0px 0px" : "0px 0px 0px 100%") }, 0)
            .fromTo(wrap, { clipPath: roundedClip(fromRight ? "0px 100% 0px 0px" : "0px 0px 0px 100%") }, { immediateRender: false, clipPath: roundedClip(fromRight ? "0px 0% 0px 0px" : "0px 0px 0px 0%"), duration: 1.2, ease: "power4.inOut" }, at);
        if (img) {
            tl.set(img, { scale: 1.15, xPercent: fromRight ? 6 : -6 }, 0)
                .to(img, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, at);
        }
    };
    // The spine mark beside a heading draws open top-down, same as every other section using it.
    const drawIcon = (tl, icon, at) => {
        if (!icon) return;
        tl.set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
            .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, at);
    };
    const isLeftOf = (a, b) => a && b && a.getBoundingClientRect().left < b.getBoundingClientRect().left;
    const primeStartState = (tl) => tl.progress(1, true).progress(0, true);
    const landButtons = (tl, buttons, at) => {
        if (!buttons || !buttons.length) return;
        tl.set(buttons, { opacity: 0, y: 10 }, 0)
            .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, at);
    };

    // --- Main homepage hero: eyebrow tag -> headline -> copy -> buttons -> divider -> badge -> features ---
    (function initHeroMain() {
        const heroRoot = document.querySelector('[data-animation-trigger="hero-main"]');
        if (!heroRoot) return;

        const tag = heroRoot.querySelector(".tag_wrap");
        const copy = heroRoot.querySelector(".u-text.u-rich-text");
        const buttons = heroRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
        const divider = heroRoot.querySelector(".hero_main_divider");
        const badge = heroRoot.querySelector(".reviews-badge_outer");
        const features = heroRoot.querySelectorAll(".icon-label_wrap");

        const tl = gsap.timeline({ paused: true });

        animateHeroBackdrop(tl, heroRoot);
        const words = splitHeadingIntoWords(heroRoot, ".hero_main_content .u-heading");

        // Set visibility in the same tick as every hidden start state, so the
        // section never becomes visible before its animation is ready to run.
        tl.set(heroRoot, { visibility: "visible" }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(tag, { opacity: 0, x: -8 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(buttons, { opacity: 0, y: 10 }, 0)
            .set(divider, { scaleX: 0, transformOrigin: "left center" }, 0)
            .set(badge, { opacity: 0, y: 10 }, 0)
            .set(features, { opacity: 0, y: 10 }, 0)
            // Eyebrow tag slides in fast and quiet, overlapping the backdrop settle.
            .to(tag, { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, 0.05)
            // Headline rises word by word out of its mask, slight tilt settling to level.
            .to(words, { yPercent: 0, rotate: 0, duration: 0.75, stagger: 0.035, ease: "power4.out" }, 0.08)
            // Paragraph settles in slower and plainer — it's secondary, not a feature.
            .to(copy, { opacity: 1, y: 0, duration: 0.5, ease: "power1.out" }, 0.22)
            // Buttons land with a touch of anticipation, no cartoon bounce.
            .to(buttons, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "back.out(1.4)" }, 0.32)
            // Divider draws open left-to-right, then the proof row drops in after it.
            .to(divider, { scaleX: 1, duration: 0.45, ease: "power3.inOut" }, 0.45)
            .to(badge, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0.55)
            .to(features, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out" }, 0.62);

        revealSectionOnScroll(heroRoot, tl);
    })();

    // --- Services/condition page hero: badge -> headline -> copy -> buttons -> divider -> features ---
    (function initHeroServices() {
        const heroRoot = document.querySelector('[data-animation-trigger="services-hero"]');
        if (!heroRoot) return;

        // Same trigger serves two hero layouts: the secondary hero (condition
        // and service pages) and the tertiary hero (forms pages, with a
        // breadcrumb and no badge/divider/features). Missing pieces resolve to
        // empty and GSAP skips them.
        const isTertiary = heroRoot.classList.contains("hero_tertiary_wrap");
        const layout = heroRoot.querySelector(".hero_secondary_layout, .hero_tertiary_layout") || heroRoot;
        const crumbs = heroRoot.querySelector(".hero_tertiary_crumbs");
        const badge = heroRoot.querySelector(".reviews-badge_outer");
        const copy = heroRoot.querySelector(".u-text.u-rich-text");
        const buttons = heroRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
        const divider = heroRoot.querySelector(".hero_secondary_divider");
        const features = heroRoot.querySelectorAll(".icon-label_wrap");

        const tl = gsap.timeline({ paused: true });

        animateHeroBackdrop(tl, heroRoot, isTertiary ? "hero_tertiary_bg_image" : undefined);
        const words = splitHeadingIntoWords(layout, ".u-heading");

        if (crumbs) {
            // Breadcrumb leads, in the slot the rating badge takes on the secondary hero.
            tl.set(crumbs, { opacity: 0, x: -8 }, 0)
                .to(crumbs, { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, 0.05);
        }

        tl.set(heroRoot, { visibility: "visible" }, 0)
            .set(badge, { opacity: 0, y: 10 }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(buttons, { opacity: 0, y: 10 }, 0)
            .set(divider, { scaleX: 0, transformOrigin: "left center" }, 0)
            .set(features, { opacity: 0, y: 10 }, 0)
            // Badge leads here — it sits above the headline in this layout.
            .to(badge, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.05)
            // Headline rises word by word out of its mask, slight tilt settling to level.
            .to(words, { yPercent: 0, rotate: 0, duration: 0.75, stagger: 0.035, ease: "power4.out" }, 0.1)
            // Paragraph settles in slower and plainer — it's secondary, not a feature.
            .to(copy, { opacity: 1, y: 0, duration: 0.5, ease: "power1.out" }, 0.24)
            // Buttons land with a touch of anticipation, no cartoon bounce.
            .to(buttons, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "back.out(1.4)" }, 0.34)
            // Divider draws open left-to-right, then the features row drops in after it.
            .to(divider, { scaleX: 1, duration: 0.45, ease: "power3.inOut" }, 0.48)
            .to(features, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out" }, 0.58);

        revealSectionOnScroll(heroRoot, tl);
    })();

    // --- Scroll-reveal content + image gallery section: icon -> headline -> copy -> button -> images ---
    deferredInits.push(function initGallerySection() {
        const sections = document.querySelectorAll('[data-animation-trigger="gallery"]');
        sections.forEach((sectionRoot) => {
            const icon = sectionRoot.querySelector(".heading_icon");
            const copy = sectionRoot.querySelector(".u-text.u-rich-text");
            const callout = sectionRoot.querySelectorAll(".services_who_content .card_quote_wrap");
            const buttons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            const largeImage = sectionRoot.querySelector(".services_who_visual_wrap.is-large");
            const smallImage = sectionRoot.querySelector(".services_who_visual_wrap.is-small");
            const largeImg = largeImage && largeImage.querySelector("img");
            const smallImg = smallImage && smallImage.querySelector("img");
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                .set(callout, { opacity: 0, y: 14 }, 0)
                .set(buttons, { opacity: 0, y: 10 }, 0)
                // Each wrap's own box clips the reveal; the wipe direction differs per
                // image so the two frames don't feel like one mechanical repeat.
                // "round 1rem" keeps the wrap's own corner radius intact mid-wipe
                // instead of squaring it off while the clip shape animates.
                .set(largeImage, { clipPath: roundedClip("0px 100% 0px 0px", 1, 0.625) }, 0)
                .set(smallImage, { clipPath: roundedClip("0px 0px 0px 100%", 1, 0.625) }, 0)
                // Counter-scale + shift the photo itself against the wipe so the
                // image reads as uncovered rather than just a box growing open.
                .set(largeImg, { scale: 1.15, xPercent: 6 }, 0)
                .set(smallImg, { scale: 1.15, xPercent: -6 }, 0)
                // The spine icon draws open first, in place of the eyebrow tag used elsewhere.
                .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
                // Headline rises word by word out of its mask, slight tilt settling to level.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
                // The callout box lands after the paragraph, quiet and without anticipation.
                .to(callout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.78)
                // Button lands with a touch of anticipation, no cartoon bounce.
                .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.95)
                // Large frame wipes open left-to-right; its photo settles back into place as the clip reveals it.
                // Paced to land alongside the text sequence instead of finishing early.
                .fromTo(largeImage, { clipPath: roundedClip("0px 100% 0px 0px", 1, 0.625) }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px", 1, 0.625), duration: 1.1, ease: "power4.inOut" }, 0.2)
                .to(largeImg, { scale: 1, xPercent: 0, duration: 1.3, ease: "power3.out" }, 0.2)
                // Small frame wipes open right-to-left, offset later so the two don't land together.
                .fromTo(smallImage, { clipPath: roundedClip("0px 0px 0px 100%", 1, 0.625) }, { immediateRender: false, clipPath: roundedClip("0px 0px 0px 0%", 1, 0.625), duration: 1, ease: "power4.inOut" }, 0.5)
                .to(smallImg, { scale: 1, xPercent: 0, duration: 1.2, ease: "power3.out" }, 0.5);

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Scroll-reveal content + single image section: icon -> headline -> copy -> callout -> image ---
    deferredInits.push(function initCausesSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="causes"]');
        sections.forEach((sectionRoot) => {
            const icon = sectionRoot.querySelector(".heading_icon");
            const copy = sectionRoot.querySelector(".u-text.u-rich-text");
            const callout = sectionRoot.querySelector(".services_causes_content > div:last-child");
            const imageWrap = sectionRoot.querySelector(".services_causes_visual");
            const img = imageWrap && imageWrap.querySelector("img");
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                .set(callout, { opacity: 0, y: 14 }, 0)
                // "round 1rem" keeps the image wrap's own corner radius intact
                // mid-wipe instead of squaring it off while the clip animates.
                .set(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, 0)
                .set(img, { scale: 1.15, xPercent: 6 }, 0)
                // The spine icon draws open first, in place of the eyebrow tag used elsewhere.
                .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
                // Headline rises word by word out of its mask, slight tilt settling to level.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
                // The callout box lands after the paragraph, quiet and without anticipation.
                .to(callout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.78)
                // The image wipes open left-to-right; the photo settles back into place as the clip reveals it.
                // Paced to land alongside the text sequence instead of finishing early.
                .fromTo(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px"), duration: 1.2, ease: "power4.inOut" }, 0.2)
                .to(img, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0.2);

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Scroll-reveal process tabs section: tag -> headline -> cards -> closing copy/button ---
    deferredInits.push(function initProcessSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="process"]');
        sections.forEach((sectionRoot) => {
            const tag = sectionRoot.querySelector(".tag_wrap");
            const tabsWrap = sectionRoot.querySelector(".process_tabs_wrap");
            const cards = sectionRoot.querySelectorAll(".process_tabs_card_wrap");
            // Animate the inner content block for the y-rise, never the card wrap
            // itself: a transform on .process_tabs_card_wrap makes it the CSS
            // containing block for its absolutely-positioned .process_tabs_card_image,
            // which is meant to position against .process_tabs_wrap instead — adding
            // any transform here (even an identity one left behind by GSAP) collapses
            // that image's width to 0 and hides it entirely.
            const cardContents = sectionRoot.querySelectorAll(".process_tabs_card_content");
            const closingCopy = sectionRoot.querySelector(".u-text.u-rich-text");
            const closingButtons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            const words = splitHeadingIntoWords(sectionRoot, ".services_process_contain .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(tag, { opacity: 0, x: -8 }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                // Opacity only here too — same containing-block trap as the
                // individual card wraps below: a transform on .process_tabs_wrap
                // would break the absolutely-positioned card images inside it.
                .set(tabsWrap, { opacity: 0 }, 0)
                .set(cards, { opacity: 0 }, 0)
                .set(cardContents, { y: 20 }, 0)
                .set(closingButtons, { opacity: 0, y: 10 }, 0)
                // Eyebrow tag leads, same as every other section's opener.
                .to(tag, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, 0)
                // Headline rises word by word out of its mask, slight tilt settling to level.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.15)
                // The whole tabs block fades in first, then the three cards rise
                // in sequence inside it — this stands in for the tab-cycle that
                // otherwise runs on this same card set above 53em. Opacity only
                // on both the outer wrap and each card wrap (see notes above);
                // the rise motion lives on the content block inside each card.
                .to(tabsWrap, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0.45)
                .to(cards, { opacity: 1, duration: 0.55, stagger: 0.12, ease: "power3.out" }, 0.55)
                .to(cardContents, { y: 0, duration: 0.55, stagger: 0.12, ease: "power3.out" }, 0.55)
                // Button lands with a touch of anticipation, no cartoon bounce.
                .to(closingButtons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 1.2);

            if (closingCopy) {
                tl.set(closingCopy, { opacity: 0, y: 14 }, 0)
                    // Closing paragraph settles in slower and plainer — secondary, not a feature.
                    .to(closingCopy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 1.05);
            }

            // ER callout (car accident articles): the panel settles, then the alert icon lands with one short shake.
            const warning = sectionRoot.querySelector(".card_warning_wrap");
            if (warning) {
                const warnIcon = warning.querySelector(".icon_wrap");
                tl.set(warning, { opacity: 0, y: 16 }, 0)
                    .to(warning, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.95);
                if (warnIcon) {
                    tl.set(warnIcon, { scale: 0, transformOrigin: "50% 50%" }, 0)
                        .to(warnIcon, { scale: 1, duration: 0.45, ease: "back.out(2)" }, 1.15)
                        .to(warnIcon, { keyframes: { rotate: [0, -10, 8, -4, 0] }, duration: 0.5, ease: "power1.inOut" }, 1.5);
                }
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Dark bg-image section: backdrop settle -> headline -> numbered steps -> closing copy ---
    deferredInits.push(function initFirstVisitSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="first-visit"]');
        sections.forEach((sectionRoot) => {
            const isCover = sectionRoot.classList.contains("timeline_cover_wrap");
            // Numbered steps, or the icon bullet list some cover sections use
            // instead (the /insurance "In a wreck?" block).
            const steps = sectionRoot.querySelectorAll(".steps_list_item, .steps_list_wrap > .li-icon_wrap");
            // Cover variant: the paragraph under the heading is an intro, so it
            // comes in before the steps; the copy and button under the list
            // (.timeline_cover_bottom) settle in last.
            const introCopy = isCover ? sectionRoot.querySelector(".timeline_cover_content > .u-text.u-rich-text") : null;
            const closingCopy = isCover ? null : sectionRoot.querySelector(".u-text.u-rich-text");
            const bottomItems = isCover
                ? sectionRoot.querySelectorAll(".timeline_cover_bottom > .u-text, .timeline_cover_bottom > .button_main_wrap, .timeline_cover_bottom > .u-button-wrapper")
                : [];

            const tl = gsap.timeline({ paused: true });

            // Reuses the hero's backdrop treatment: whichever bg image variant
            // is actually visible settles in from a slight zoom. This section's
            // bg image class is "how_bg_image" (or "timeline_cover_bg_image" on
            // the cover variant), not the hero's default.
            // Condition pages use the same layout with a services_first_bg_image.
            const bgClass = isCover
                ? "timeline_cover_bg_image"
                : sectionRoot.querySelector(".services_first_bg_image")
                  ? "services_first_bg_image"
                  : "how_bg_image";
            animateHeroBackdrop(tl, sectionRoot, bgClass);

            // Pass the heading's own wrapper, not .how_content — that block also
            // contains the steps list's own h3 titles, and querySelector would grab
            // whichever h-tag comes first in the DOM, which is fragile here.
            // The new-patients "Timeline Cover" variant wraps its heading in
            // .timeline_cover_content instead of .how_content.
            const words = splitHeadingIntoWords(sectionRoot, ".how_content > .u-heading, .timeline_cover_content > .u-heading");

            // Cover variant closes with a quote card under the steps.
            const bottomCallout = sectionRoot.querySelectorAll(".timeline_cover_bottom .card_quote_wrap");
            if (bottomCallout.length) {
                tl.set(bottomCallout, { opacity: 0, y: 14 }, 0)
                    .to(bottomCallout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 1.25);
            }

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(steps, { opacity: 0, y: 16 }, 0)
                // Headline rises word by word out of its mask — no eyebrow tag in this layout.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.3)
                // The three numbered steps rise in sequence.
                .to(steps, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power3.out" }, 0.7);

            if (introCopy) {
                tl.set(introCopy, { opacity: 0, y: 14 }, 0)
                    .to(introCopy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.55);
            }
            if (bottomItems.length) {
                tl.set(bottomItems, { opacity: 0, y: 14 }, 0)
                    .to(bottomItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.1, ease: "power2.out" }, 1.2);
            }

            // Not every usage of this layout has a trailing paragraph below
            // the steps (e.g. the homepage's how_wrap doesn't).
            if (closingCopy) {
                tl.set(closingCopy, { opacity: 0, y: 14 }, 0)
                    // Closing paragraph settles in slower and plainer — secondary, not a feature.
                    .to(closingCopy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 1.25);
            }

            // Right-hand photo: wipes open from the content side, same as the other image sections.
            const visualWrap = sectionRoot.querySelector(".how_visual_wrap .image_wrap");
            const visualImg = visualWrap && visualWrap.querySelector("img");
            if (visualWrap) {
                tl.set(visualWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, 0)
                    .set(visualImg, { scale: 1.15, xPercent: 6 }, 0)
                    .fromTo(visualWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px"), duration: 1.2, ease: "power4.inOut" }, 0.4)
                    .to(visualImg, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0.4);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Icon/heading/copy/callout + timeline card list (causes-style content, no image wipe) ---
    deferredInits.push(function initTimelineSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="timeline"]');
        sections.forEach((sectionRoot) => {
            const icon = sectionRoot.querySelector(".heading_icon");
            const copy = sectionRoot.querySelector(".u-text.u-rich-text");
            const callout = sectionRoot.querySelectorAll(".services_timeline_content > .card_quote_wrap");
            const listWrap = sectionRoot.querySelector(".services_timeline_list_list");
            const timelineCards = sectionRoot.querySelectorAll(".card_timeline_wrap");
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                // The "round" token is never part of a tweened clip-path:
                // GSAP's inset() interpolator was injecting a spurious
                // left-inset value whenever "round" rode along in the
                // animated property (a CSSPlugin quirk), dragging the card
                // sideways mid-wipe. So the wipe itself tweens a plain,
                // round-free inset(); the rounded corners are restored with
                // a plain .set() the instant the wipe finishes.
                .set(listWrap, { clipPath: () => roundedClipTimeline("0% 0% 100% 0%") }, 0)
                .set(timelineCards, { opacity: 0, y: 20 }, 0)
                // The spine icon draws open first, in place of the eyebrow tag used elsewhere.
                .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
                // Headline rises word by word out of its mask, slight tilt settling to level.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
                // The list wipes open top-to-bottom first, then the cards inside
                // it rise in sequence once the wipe has mostly cleared them.
                .fromTo(listWrap, { clipPath: () => roundedClipTimeline("0% 0% 100% 0%") }, { immediateRender: false, clipPath: () => roundedClipTimeline("0% 0% 0% 0%"), duration: 0.9, ease: "power4.inOut" }, 0.2)
                .set(listWrap, { clipPath: () => roundedClipTimeline("0% 0% 0% 0%") })
                .to(timelineCards, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power3.out" }, 0.65);

            if (callout.length) {
                tl.set(callout, { opacity: 0, y: 14 }, 0)
                    // The callout box lands after the paragraph, quiet and without anticipation.
                    .to(callout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.78);
            }

            // New-patients "New Visit Timeline" variant: a vertical rail with an
            // arrow tip and four milestone items instead of timeline cards.
            const rail = sectionRoot.querySelector(".new-visit_timeline_list_line");
            const railArrow = sectionRoot.querySelector(".new-visit_timeline_list_arrow");
            const milestones = sectionRoot.querySelectorAll(".new-visit_timeline_list_item");
            if (rail) {
                tl.set(rail, { scaleY: 0, transformOrigin: "top center" }, 0)
                    // The rail draws downward like time passing, then the arrow lands at its tip.
                    .to(rail, { scaleY: 1, duration: 1.2, ease: "power2.inOut" }, 0.4);
            }
            if (railArrow) {
                tl.set(railArrow, { autoAlpha: 0, y: -8 }, 0)
                    .to(railArrow, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 1.45);
            }
            if (milestones.length) {
                tl.set(milestones, { opacity: 0, x: 16 }, 0)
                    .to(milestones, { opacity: 1, x: 0, duration: 0.55, stagger: 0.22, ease: "power3.out" }, 0.55);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Centered heading + review cards + closing button/badge ---
    deferredInits.push(function initReviewSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="review"]');
        sections.forEach((sectionRoot) => {
            const closingButtons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            // The rating badge under the closing buttons (never one inside a review card).
            const closingBadge = [...sectionRoot.querySelectorAll(".reviews-badge_outer")].filter(
                (el) => !el.closest(".card_reviews_outer")
            );
            const words = splitHeadingIntoWords(sectionRoot, ".reviews_contain .u-heading");
            // Optional subtitle under the headline (pregnancy page), never card text.
            const subtitle = [...sectionRoot.querySelectorAll(".reviews_contain .u-text.u-rich-text")].filter(
                (el) => !el.closest(".card_reviews_outer")
            );

            const tl = gsap.timeline({ paused: true });

            if (subtitle.length) {
                tl.set(subtitle, { opacity: 0, y: 14 }, 0)
                    .to(subtitle, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.5);
            }

            // "Banner" variant (auto accident hub): a photo strip opens over the
            // section top, the strip uncovering top-down while the photo settles
            // from a slight zoom. Whichever banner image the breakpoint shows is
            // driven; the other stays untouched.
            const banner = sectionRoot.querySelector(".reviews_banner_wrap");
            if (banner && getComputedStyle(banner).display !== "none") {
                const bannerImgs = [...banner.querySelectorAll(".reviews_banner_image")].filter(
                    (img) => getComputedStyle(img).display !== "none"
                );
                tl.set(banner, { clipPath: "inset(0% 0% 100% 0%)" }, 0)
                    .set(bannerImgs, { scale: 1.12 }, 0)
                    .fromTo(banner, { clipPath: "inset(0% 0% 100% 0%)" }, { immediateRender: false, clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut" }, 0)
                    .to(bannerImgs, { scale: 1, duration: 1.5, ease: "power3.out" }, 0);
            }

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(closingButtons, { opacity: 0, y: 10 }, 0)
                .set(closingBadge, { opacity: 0, y: 10 }, 0)
                // Headline rises word by word out of its mask — centered, no eyebrow tag here.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0)
                // Button and trailing rating badge land last, button with a touch of anticipation.
                .to(closingButtons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.85)
                .to(closingBadge, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 1.0);

            revealSectionOnScroll(sectionRoot, tl);

            // The review cards are CMS-rendered (Webflow's .w-dyn-list). On some
            // loads they aren't in the DOM yet at DOMContentLoaded, so querying
            // them here can grab an empty list and silently wire nothing. Poll
            // briefly until they exist, then set up the batch reveal.
            let attempts = 0;
            const trySetupCards = () => {
                const reviewItems = [...sectionRoot.querySelectorAll(".reviews_list_item")];
                if (!reviewItems.length) {
                    attempts += 1;
                    if (attempts < 120) requestAnimationFrame(trySetupCards);
                    return;
                }

                const revealedCards = new WeakSet();
                let activeCards = [];
                let batchTriggers = [];

                const revealCards = (items, immediate) => {
                    const pending = items.filter((item) => !revealedCards.has(item));
                    if (!pending.length) return;
                    pending.forEach((item) => revealedCards.add(item));
                    activeCards = activeCards.filter((item) => !revealedCards.has(item));

                    if (immediate) {
                        gsap.set(pending, { opacity: 1, y: 0 });
                    } else {
                        // Stagger in reading order (row by row), not DOM order,
                        // since dealReviewColumns groups the cards by column.
                        const pos = new Map(pending.map((el) => [el, el.getBoundingClientRect()]));
                        pending.sort((a, b) => {
                            const ra = pos.get(a), rb = pos.get(b);
                            return Math.abs(ra.top - rb.top) > 40 ? ra.top - rb.top : ra.left - rb.left;
                        });
                        gsap.to(pending, {
                            opacity: 1,
                            y: 0,
                            duration: 0.55,
                            stagger: 0.1,
                            ease: "power3.out",
                            overwrite: "auto"
                        });
                    }

                    if (batchTriggers.length && !activeCards.length) {
                        const triggersToKill = batchTriggers;
                        batchTriggers = [];
                        gsap.delayedCall(0, () => triggersToKill.forEach((st) => st.kill()));
                    }
                };

                const checkCards = () => {
                    if (!activeCards.length) return true;
                    const vh = window.innerHeight || document.documentElement.clientHeight;
                    const passed = [];
                    const visible = [];
                    for (let i = 0; i < activeCards.length; i += 1) {
                        const item = activeCards[i];
                        const rect = item.getBoundingClientRect();
                        if (rect.bottom <= 0) {
                            passed.push(item);
                        } else if (rect.top <= vh * 0.85) {
                            visible.push(item);
                        }
                    }
                    if (passed.length) revealCards(passed, true);
                    if (visible.length) revealCards(visible, false);
                    return !activeCards.length;
                };

                // Only hide cards that are not already scrolled past above the
                // viewport, and that sit inside the visible part of the 720px
                // clipped card box. Cards below the clip can never be seen or
                // cross the viewport line, so hiding them would leave them stuck.
                const clip = sectionRoot.querySelector(".card_reviews_outer");
                const clipBottom = clip ? clip.getBoundingClientRect().bottom : Infinity;
                const cardsToWatch = [];
                reviewItems.forEach((item) => {
                    const rect = item.getBoundingClientRect();
                    if (rect.bottom <= 0 || rect.top >= clipBottom) {
                        revealedCards.add(item);
                    } else {
                        cardsToWatch.push(item);
                    }
                });

                if (cardsToWatch.length) {
                    activeCards = cardsToWatch;
                    gsap.set(cardsToWatch, { opacity: 0, y: 20 });
                    // Omit `once: true` to avoid GSAP 3.15's recursive Te.refresh
                    // self-kill array mutation bug; revealCards deduplicates and
                    // cleans up triggers once all cards are shown.
                    batchTriggers = ScrollTrigger.batch(cardsToWatch, {
                        start: "top 85%",
                        onEnter: (batch) => {
                            const passed = [];
                            const visible = [];
                            batch.forEach((el) => {
                                if (el.getBoundingClientRect().bottom <= 0) passed.push(el);
                                else visible.push(el);
                            });
                            if (passed.length) revealCards(passed, true);
                            if (visible.length) revealCards(visible, false);
                        },
                        onEnterBack: (batch) => revealCards(batch, false)
                    });
                    pendingReveals.push(checkCards);
                    checkCards();
                }

                // If cards arrived asynchronously after initial setup, refresh
                // downstream triggers against the final grid height.
                if (attempts > 0) scheduleRefresh();
            };
            trySetupCards();
        });
    });

    // --- Dark card group (cost cards): header then cards staggered ---
    deferredInits.push(function initCardGroupSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="card-group"]');
        sections.forEach((sectionRoot) => {
            const headerWords = splitHeadingIntoWords(sectionRoot, ".card-group_header .u-heading");
            const headerCopy = sectionRoot.querySelector(".card-group_header .u-text.u-rich-text");
            const cards = sectionRoot.querySelectorAll(".card_primary_element");
            const content = sectionRoot.querySelectorAll(".card_primary_content");
            const imgs = sectionRoot.querySelectorAll(".card_primary_image");
            // Stat-style cards (For Attorneys "What your client can expect") and any
            // note paragraph under the grid (Records footnote).
            const stats = sectionRoot.querySelectorAll(".credentials_stats_item");
            const footnote = sectionRoot.querySelectorAll(
                ".card-group_contain > :not(.card-group_header):not(.card-group_layout) .u-text.u-rich-text"
            );

            const tl = gsap.timeline({ paused: true });

            rise(tl, stats, 0.55, { y: 24, stagger: 0.12, duration: 0.7, ease: "power3.out" });
            rise(tl, footnote, cards.length ? 1.2 : 0.8, { ease: "power1.out" });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(headerWords, { yPercent: 115, rotate: 3 }, 0)
                .set(headerCopy, { opacity: 0, y: 14 }, 0)
                .set(content, { y: 24 }, 0)
                .set(imgs, { scale: 1.15, yPercent: 6 }, 0)
                // Headline rises word by word out of its mask.
                .to(headerWords, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(headerCopy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.4)
                .to(content, { y: 0, duration: 1.3, stagger: 0.14, ease: "power3.out" }, 0.55)
                .to(imgs, { scale: 1, yPercent: 0, duration: 1.4, stagger: 0.14, ease: "power3.out" }, 0.5)
                // Cards wipe up out of their own frames one after another, same
                // beat as the Team hero portraits.
                .set(cards, { clipPath: roundedClip("100% 0px 0px 0px") }, 0)
                .fromTo(cards, { clipPath: roundedClip("100% 0px 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0% 0px 0px 0px"), duration: 1.2, stagger: 0.14, ease: "power4.inOut" }, 0.5)
                // Drop the clip once open so hover states and focus rings aren't cropped.
                .set(cards, { clearProps: "clipPath" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Final CTA: hero-pattern backdrop -> headline -> copy -> buttons -> closing address line ---
    deferredInits.push(function initCtaSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="cta"]');
        sections.forEach((sectionRoot) => {
            const copy = sectionRoot.querySelector(".u-text.u-rich-text.u-color-faded");
            const buttons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            const closingLine = sectionRoot.querySelector(".cta_contain > .u-text.u-rich-text");
            const words = splitHeadingIntoWords(sectionRoot, ".cta_contain .u-heading");

            const tl = gsap.timeline({ paused: true });

            // Same bg-image treatment as the hero, scoped to this section's own
            // mobile/desktop image pair class.
            animateHeroBackdrop(tl, sectionRoot, "cta_bg_image");

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                .set(buttons, { opacity: 0, y: 10 }, 0)
                .set(closingLine, { opacity: 0, y: 10 }, 0)
                // Headline rises word by word out of its mask — no eyebrow tag in this layout.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.3)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.7)
                // Buttons land with a touch of anticipation, no cartoon bounce.
                .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.85)
                // The closing address/hours line settles in last, quiet.
                .to(closingLine, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 1.0);

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Cost section: heading -> covered-items list -> image -> closing text -> logo marquee -> buttons ---
    deferredInits.push(function initCostSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="cost"]');
        sections.forEach((sectionRoot) => {
            const dividers = sectionRoot.querySelectorAll(".services_cost_divider");
            const listItems = sectionRoot.querySelectorAll(".services_cost_list_item");
            const closingText = sectionRoot.querySelector(".services_cost_text");
            const imageWrap = sectionRoot.querySelector(".services_cost_visual_wrap");
            const img = imageWrap && imageWrap.querySelector("img");
            // Either the note under the image (condition pages) or the
            // "Using insurance? / Paying yourself?" note closing the content
            // column (new patients page).
            const belowText = sectionRoot.querySelectorAll(
                ".u-order-last-medium .u-text.u-rich-text, .services_cost_content > .u-text.u-rich-text"
            );
            const logoWrap = sectionRoot.querySelector(".insurance_logo_wrap");
            const buttons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            const words = splitHeadingIntoWords(sectionRoot, ".u-container > .u-content-wrapper .u-heading");
            // Some cost sections carry an intro line under the heading (the
            // auto accident hub's "This is the part that stops most people...").
            const introCopy = sectionRoot.querySelector(".u-container > .u-content-wrapper .u-text.u-rich-text");
            // "YOUR FIRST VISIT" (a plain styled div) and "This Covers" (an
            // unwrapped h3) above the covered-items list.
            const visitWords = splitHeadingIntoWords(sectionRoot, ".services_cost_content > .u-text-style-h3");
            const coversWords = splitHeadingIntoWords(sectionRoot, ".services_cost_content > h3.u-text-style-large");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(listItems, { opacity: 0, y: 16 }, 0)
                .set(closingText, { opacity: 0, y: 10 }, 0)
                // This wrap has no border-radius (checked via getComputedStyle,
                // unlike the gallery/causes image wraps) — plain square clip.
                .set(imageWrap, { clipPath: "inset(0px 100% 0px 0px)" }, 0)
                .set(img, { scale: 1.15, xPercent: 6 }, 0)
                .set(logoWrap, { opacity: 0, y: 14 }, 0)
                .set(buttons, { opacity: 0, y: 10 }, 0)
                // Headline rises word by word out of its mask.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0)
                // The covered-items list rises in sequence.
                .to(listItems, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 0.45)
                // Closing cost line settles in quiet.
                .to(closingText, { opacity: 1, y: 0, duration: 0.5, ease: "power1.out" }, 1.05)
                // The image wipes open left-to-right alongside the text column's reveal.
                .to(imageWrap, { clipPath: "inset(0px 0% 0px 0px)", duration: 1.1, ease: "power4.inOut" }, 0.2)
                .to(img, { scale: 1, xPercent: 0, duration: 1.3, ease: "power3.out" }, 0.2)
                // The insurance logo marquee, then buttons.
                .to(logoWrap, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 1.4)
                .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 1.6);

            if (visitWords.length) {
                tl.set(visitWords, { yPercent: 115, rotate: 3 }, 0)
                    // "Your First Visit" rises right after — small word-mask reveal.
                    .to(visitWords, { yPercent: 0, rotate: 0, duration: 0.7, stagger: 0.03, ease: "power4.out" }, 0.15);
            }
            if (coversWords.length) {
                tl.set(coversWords, { yPercent: 115, rotate: 3 }, 0)
                    .to(coversWords, { yPercent: 0, rotate: 0, duration: 0.7, stagger: 0.03, ease: "power4.out" }, 0.35);
            }
            if (dividers.length) {
                tl.set(dividers, { scaleX: 0, transformOrigin: "left center" }, 0);
                // The top divider draws open first, framing "Your First Visit" / "This Covers".
                if (dividers[0]) tl.to(dividers[0], { scaleX: 1, duration: 0.5, ease: "power3.inOut" }, 0.3);
                if (dividers[1]) tl.to(dividers[1], { scaleX: 1, duration: 0.5, ease: "power3.inOut" }, 0.9);
            }
            // Optional eyebrow tag above the headline (spinal decompression).
            const tag = sectionRoot.querySelector(".u-container > .u-content-wrapper .tag_wrap");
            if (tag) {
                tl.set(tag, { opacity: 0, x: -8 }, 0)
                    .to(tag, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, 0);
            }
            if (introCopy) {
                tl.set(introCopy, { opacity: 0, y: 14 }, 0)
                    .to(introCopy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.3);
            }
            if (belowText.length) {
                tl.set(belowText, { opacity: 0, y: 14 }, 0)
                    .to(belowText, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power1.out" }, 1.2);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- FAQ section: heading -> accordion items staggered ---
    deferredInits.push(function initFaqSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="faqs"]');
        sections.forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".faq_contain > .u-content-wrapper .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                // Headline rises word by word out of its mask.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0);

            const wireItems = (items) => {
                tl.set(items, { opacity: 0, y: 16 }, 0)
                    // Stagger items right behind the heading so no cards sit
                    // invisible inside the lower viewport when the section lands.
                    .to(items, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 0.25);
            };

            const initialItems = sectionRoot.querySelectorAll(".accordion_item");
            if (initialItems.length) {
                wireItems(initialItems);
                revealSectionOnScroll(sectionRoot, tl);
                return;
            }

            revealSectionOnScroll(sectionRoot, tl);

            // Fallback if CMS accordion items hydrate after DOMContentLoaded.
            let attempts = 0;
            const trySetupAccordion = () => {
                const items = sectionRoot.querySelectorAll(".accordion_item");
                if (!items.length) {
                    attempts += 1;
                    if (attempts < 120) requestAnimationFrame(trySetupAccordion);
                    return;
                }

                if (tl.progress() === 1) {
                    scheduleRefresh();
                    return;
                }

                if (tl.isActive()) {
                    gsap.fromTo(
                        items,
                        { opacity: 0, y: 16 },
                        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }
                    );
                } else {
                    wireItems(items);
                }
                scheduleRefresh();
            };
            requestAnimationFrame(trySetupAccordion);
        });
    });

    // --- Who-single (Auto Accident variant): icon -> headline -> copy -> callout -> button -> image ---
    deferredInits.push(function initWhoSingleSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="who-single"]');
        sections.forEach((sectionRoot) => {
            const icon = sectionRoot.querySelector(".heading_icon");
            const copy = sectionRoot.querySelector(".services_who_content .u-text.u-rich-text");
            const callout = sectionRoot.querySelectorAll(".services_who_content .card_quote_wrap");
            const buttons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            const imageWrap = sectionRoot.querySelector(".services_who_visual_wrap");
            const img = imageWrap && imageWrap.querySelector("img");
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                .set(callout, { opacity: 0, y: 14 }, 0)
                .set(buttons, { opacity: 0, y: 10 }, 0)
                // "round 1rem" keeps the image wrap's own corner radius intact
                // mid-wipe instead of squaring it off while the clip animates.
                .set(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, 0)
                .set(img, { scale: 1.15, xPercent: 6 }, 0)
                // The spine icon draws open first, in place of the eyebrow tag used elsewhere.
                .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
                // Headline rises word by word out of its mask, slight tilt settling to level.
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
                // Paragraph settles in slower and plainer — it's secondary, not a feature.
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
                // The callout box lands after the paragraph, quiet and without anticipation.
                .to(callout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.78)
                // Button lands with a touch of anticipation, no cartoon bounce.
                .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.95)
                // The image wipes open left-to-right alongside the text column's reveal.
                .fromTo(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px"), duration: 1.2, ease: "power4.inOut" }, 0.2)
                .to(img, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0.2);

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Split section (image left, icon/heading/copy/callout right — causes mirrored) ---
    deferredInits.push(function initSplitSection() {
        const sections = document.querySelectorAll('[data-animation-trigger="split"]');
        sections.forEach((sectionRoot) => {
            const icon = sectionRoot.querySelector(".heading_icon");
            const copy = sectionRoot.querySelector(".split_content .u-text.u-rich-text");
            const callout = sectionRoot.querySelectorAll(".split_content .card_quote_wrap");
            const imageWrap = sectionRoot.querySelector(".split_visual_wrap .u-image-wrapper");
            const img = imageWrap && imageWrap.querySelector("img");
            const words = splitHeadingIntoWords(sectionRoot, ".split_content .heading_wrap .u-heading");

            // This section's "Position Desktop" setting can put the image on
            // either side, so detect which one is actually true at runtime
            // (rect comparison, not a class/order check — Webflow can flip
            // this via DOM order, grid placement, or flex order depending on
            // the breakpoint) rather than assuming a fixed layout. The wipe
            // should always uncover from the content's side toward the image's
            // own outer edge, never a mirrored copy of the causes/gallery wipe.
            const imageOnLeft =
                sectionRoot.querySelector(".split_visual_wrap").getBoundingClientRect().left <
                sectionRoot.querySelector(".split_content").getBoundingClientRect().left;
            const closedClip = roundedClip(imageOnLeft ? "0px 0px 0px 100%" : "0px 100% 0px 0px");
            const openClip = roundedClip(imageOnLeft ? "0px 0px 0px 0%" : "0px 0% 0px 0px");
            const imgStartXPercent = imageOnLeft ? -6 : 6;

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
                .set(words, { yPercent: 115, rotate: 3 }, 0)
                .set(copy, { opacity: 0, y: 14 }, 0)
                .set(imageWrap, { clipPath: closedClip }, 0)
                .set(img, { scale: 1.15, xPercent: imgStartXPercent }, 0)
                .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
                .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
                .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
                .fromTo(imageWrap, { clipPath: closedClip }, { immediateRender: false, clipPath: openClip, duration: 1.2, ease: "power4.inOut" }, 0.2)
                .to(img, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0.2);

            if (callout.length) {
                tl.set(callout, { opacity: 0, y: 14 }, 0)
                    .to(callout, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.78);
            }

            // The CTA wrapper rises last (not the button itself, so the
            // button's own hover transforms stay untouched).
            const buttonWrap = sectionRoot.querySelector(".split_content .u-button-wrapper");
            if (buttonWrap) {
                tl.set(buttonWrap, { opacity: 0, y: 10 }, 0)
                    .to(buttonWrap, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.95);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Intro (conditions video teaser): visual wipe + headline/copy ---
    deferredInits.push(function initIntroSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="intro"]');
        if (!sectionRoot) return;

        const visual = sectionRoot.querySelector(".intro_visual_wrap");
        const img = visual && visual.querySelector("img");
        const playIcon = sectionRoot.querySelector(".intro_visual_icon");
        const tag = sectionRoot.querySelector(".tag_wrap");
        const words = splitHeadingIntoWords(sectionRoot, ".u-heading");
        const listItems = sectionRoot.querySelectorAll(".intro_list_item");
        const listIcons = sectionRoot.querySelectorAll(".intro_list_item svg");
        const button = sectionRoot.querySelector(".button_main_wrap");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(visual, { clipPath: roundedClip("0px 0px 0px 100%") }, 0)
            .set(img, { scale: 1.15, xPercent: -6 }, 0)
            .set(playIcon, { scale: 0.4, opacity: 0, transformOrigin: "50% 50%" }, 0)
            .set(tag, { opacity: 0, y: 10 }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(listItems, { opacity: 0, y: 14 }, 0)
            .set(listIcons, { scale: 0, transformOrigin: "50% 50%" }, 0)
            .set(button, { opacity: 0, y: 10 }, 0)
            // Video thumbnail wipes open right-to-left, since it's the left
            // column here (mirror of the gallery/causes wipe direction).
            .fromTo(visual, { clipPath: roundedClip("0px 0px 0px 100%") }, { immediateRender: false, clipPath: roundedClip("0px 0px 0px 0%"), duration: 1.2, ease: "power4.inOut" }, 0)
            .to(img, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0)
            // Play button pops in as the wipe finishes, so it lands on a visible thumbnail.
            .to(playIcon, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" }, 0.8)
            .to(tag, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
            .to(listItems, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 0.6)
            .to(listIcons, { scale: 1, duration: 0.4, stagger: 0.08, ease: "back.out(2)" }, 0.75)
            .to(button, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" }, 0.9);

        // Sits directly below a full-viewport hero — trigger as soon as it
        // starts entering the viewport (not the usual "top 80%") so it never
        // leaves a blank gap while the hero is still fully in view.
        revealSectionOnScroll(sectionRoot, tl, "top 100%");
    });

    // --- Conditions grid: headline/copy -> symptom tiles staggered in a wave ---
    deferredInits.push(function initConditionsSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="conditions"]');
        if (!sectionRoot) return;

        const words = splitHeadingIntoWords(sectionRoot, ".u-heading");
        const copy = sectionRoot.querySelector(".u-text.u-rich-text");
        const items = sectionRoot.querySelectorAll(".conditions_list_item");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(items, { opacity: 0, y: 14 }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.35)
            // 29 tiles — a tight stagger (0.025s) keeps the wave fast and
            // cheap rather than visibly crawling across a grid this size.
            .to(items, { opacity: 1, y: 0, duration: 0.45, stagger: 0.025, ease: "power3.out" }, 0.55);

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- Team/bio section: slider visual settle -> headline/copy -> button ---
    deferredInits.push(function initTeamSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="team"]');
        if (!sectionRoot) return;

        const sliderWrap = sectionRoot.querySelector(".team_slider_element");
        const sliderImg = sectionRoot.querySelector(".team_slider_item img");
        const words = splitHeadingIntoWords(sectionRoot, ".team_visual_content .u-heading");
        const copy = sectionRoot.querySelector(".team_visual_content .u-text.u-rich-text");
        const bioButton = sectionRoot.querySelector(".team_visual_content .button_main_wrap");

        // Bottom block ("The people who make the visit easy") is a separate
        // heading/card grid below the bio slider, not part of it — needs its
        // own word-split and its own reveal beats.
        const bottomWords = splitHeadingIntoWords(sectionRoot, ".team_bottom .u-heading");
        const cards = sectionRoot.querySelectorAll(".team_card_wrap");
        const teamButton = sectionRoot.querySelector(".team_bottom > .button_main_wrap");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(sliderWrap, { opacity: 0 }, 0)
            .set(sliderImg, { scale: 1.1 }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(bioButton, { opacity: 0, y: 10 }, 0)
            .set(bottomWords, { yPercent: 115, rotate: 3 }, 0)
            .set(cards, { opacity: 0, y: 14 }, 0)
            .set(teamButton, { opacity: 0, y: 10 }, 0)
            // Fade only on the slider wrap (its own swiper library manages
            // transforms on slides internally — animating anything but
            // opacity/scale on the outer wrap risks fighting swiper's layout).
            .to(sliderWrap, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
            .to(sliderImg, { scale: 1, duration: 1.3, ease: "power3.out" }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.25)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.65)
            .to(bioButton, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" }, 0.95)
            .to(bottomWords, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 1.1)
            .to(cards, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 1.45)
            .to(teamButton, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" }, 1.75);

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- New-patient first-visit grid: headline/copy -> icon items staggered ---
    deferredInits.push(function initNewPatientSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="new-patient"]');
        if (!sectionRoot) return;

        const words = splitHeadingIntoWords(sectionRoot, ".u-heading");
        const copy = sectionRoot.querySelector(".u-text.u-rich-text");
        const items = sectionRoot.querySelectorAll(".new_grid_item");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(items, { opacity: 0, y: 16 }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.35)
            .to(items, { opacity: 1, y: 0, duration: 0.55, stagger: 0.1, ease: "power3.out" }, 0.55);

        // Photo beside the grid wipes open; the closing buttons + note rise last.
        const imageWrap = sectionRoot.querySelector(".image_visual_wrap .image_wrap");
        const image = imageWrap && imageWrap.querySelector("img");
        if (imageWrap) {
            tl.set(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, 0)
                .set(image, { scale: 1.15, xPercent: 6 }, 0)
                .fromTo(imageWrap, { clipPath: roundedClip("0px 100% 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px"), duration: 1.2, ease: "power4.inOut" }, 0.4)
                .to(image, { scale: 1, xPercent: 0, duration: 1.4, ease: "power3.out" }, 0.4);
        }
        const closing = sectionRoot.querySelector(".new_contain > .u-content-wrapper:last-child");
        if (closing) {
            tl.set(closing, { opacity: 0, y: 12 }, 0)
                .to(closing, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 1.1);
        }

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- Auto accident callout card: gradient card settles -> headline/copy -> button ---
    deferredInits.push(function initAccidentSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="accident"]');
        if (!sectionRoot) return;

        const card = sectionRoot.querySelector(".accident_layout");
        const visual = sectionRoot.querySelector(".accident_visual_wrap");
        const img = visual && visual.querySelector("img");
        const words = splitHeadingIntoWords(sectionRoot, ".u-heading");
        const copy = sectionRoot.querySelector(".u-text.u-rich-text");
        const buttons = sectionRoot.querySelectorAll(".button_main_wrap");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(card, { opacity: 0, y: 20 }, 0)
            .set(visual, { clipPath: roundedClip("0px 100% 0px 0px") }, 0)
            .set(img, { scale: 1.15, xPercent: 6 }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(buttons, { opacity: 0, y: 10 }, 0)
            // Card settles in as one plate first — it's a single contained
            // unit on the gradient background, not a text-then-image reveal.
            .to(card, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0)
            .fromTo(visual, { clipPath: roundedClip("0px 100% 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0px"), duration: 1.1, ease: "power4.inOut" }, 0.1)
            .to(img, { scale: 1, xPercent: 0, duration: 1.3, ease: "power3.out" }, 0.1)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.3)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.65)
            .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.9);

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- Insurance section: icon/title/copy -> logo wall staggered in a wave ---
    deferredInits.push(function initInsuranceSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="insurance"]');
        if (!sectionRoot) return;

        const icon = sectionRoot.querySelector(".icon_wrap");
        // Same word-mask reveal as every other section headline.
        const words = splitHeadingIntoWords(sectionRoot, ".insuranse_title");
        const copy = sectionRoot.querySelector(".u-text.u-rich-text");
        const logos = sectionRoot.querySelectorAll(".insurance_logo_item");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(icon, { opacity: 0, y: 10 }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(logos, { opacity: 0, y: 12 }, 0)
            .to(icon, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.15)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.4)
            // A dozen-plus logos — tight stagger keeps the wave fast and cheap.
            .to(logos, { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: "power3.out" }, 0.65);

        // Closing note + button below the logo wall rise once the wave has mostly landed.
        const closing = sectionRoot.querySelector(".insuranse_contain > .u-content-wrapper:last-child");
        if (closing) {
            tl.set(closing, { opacity: 0, y: 12 }, 0)
                .to(closing, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 1.1);
        }

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- Contact/map section: icon -> headline/copy -> map frame -> contact rows ---
    deferredInits.push(function initContactSection() {
        const sectionRoot = document.querySelector('[data-animation-trigger="contact"]');
        if (!sectionRoot) return;

        const icon = sectionRoot.querySelector(".heading_icon");
        const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");
        const copy = sectionRoot.querySelector(".u-text.u-rich-text");
        const mapWrap = sectionRoot.querySelector(".contact_map_wrap");
        const rows = sectionRoot.querySelectorAll(".contact_map_content > div, .contact_map_content > a, .contact_list_item");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(icon, { autoAlpha: 0, scaleY: 0, transformOrigin: "top center" }, 0)
            .set(words, { yPercent: 115, rotate: 3 }, 0)
            .set(copy, { opacity: 0, y: 14 }, 0)
            .set(mapWrap, { opacity: 0, y: 16 }, 0)
            // The spine icon draws open first, same as every other section using it.
            .to(icon, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0)
            .to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, 0.2)
            .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power1.out" }, 0.6)
            // Map settles in as a plain fade — a wipe/clip reveal on an
            // embedded Google Map risks clipping its own internal tiles mid-load.
            .to(mapWrap, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.4);

        if (rows.length) {
            tl.set(rows, { opacity: 0, y: 10 }, 0)
                .to(rows, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "power2.out" }, 0.85);
        }

        revealSectionOnScroll(sectionRoot, tl);
    });

    // --- Footer: about block -> nav columns (staggered) -> wordmark settles last ---
    deferredInits.push(function initFooterSection() {
        const sectionRoot = document.querySelector(".footer_wrap");
        if (!sectionRoot) return;

        const about = sectionRoot.querySelector(".footer_about_wrap");
        // Each nav column (Navigation / Conditions / Locations / Working Hours)
        // plus the contact/hours block sits as a direct child of footer_row
        // alongside .footer_about_wrap — grab every sibling column generically
        // instead of hardcoding four separate selectors that break if Webflow
        // reorders or renames one of them.
        const columns = [...sectionRoot.querySelectorAll(".footer_row > *")].filter((el) => el !== about);
        const wordmark = sectionRoot.querySelector(".footer_logo, .footer_brand, [class*='logo']");

        const tl = gsap.timeline({ paused: true });

        tl.set(sectionRoot, { visibility: "visible" }, 0)
            .set(about, { opacity: 0, y: 20 }, 0)
            .set(columns, { opacity: 0, y: 20 }, 0)
            // About block and nav columns rise together, offset slightly so it
            // reads as one wave sweeping left to right across the row.
            .to(about, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0)
            .to(columns, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" }, 0.1);

        // Bottom strip (copyright + links) and the legal disclaimer settle last.
        const bottom = sectionRoot.querySelectorAll(".footer_bottom_layout, .footer_disclaimer_wrap");
        if (bottom.length) {
            tl.set(bottom, { opacity: 0, y: 12 }, 0)
                .to(bottom, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.7);
        }

        if (wordmark) {
            tl.set(wordmark, { opacity: 0, y: 12 }, 0)
                // The big wordmark gets its own quiet moment after the columns
                // land, instead of appearing flat with everything else.
                .to(wordmark, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.5);
        }

        revealSectionOnScroll(sectionRoot, tl, "top 90%");
    });

    // --- Report-of-findings graph (new patient page embed): the long decline draws, the fall, then the climb ---
    // Markup lives in an HTML embed (.rof-graph). It is fully drawn and visible
    // with no JS, so this only ever animates on top of a complete chart.
    deferredInits.push(function initReportGraph() {
        const charts = document.querySelectorAll(".rof-graph");
        if (!charts.length) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // getPointAtLength and getTotalLength cost ~0.3 ms each on these paths
        // (1+ ms on a throttled phone); the old 800-sample scan blocked the main
        // thread ~900 ms. Sample the path once, then refine each answer locally.
        function pathSampler(path) {
            const total = path.getTotalLength();
            const at = (f) => path.getPointAtLength(total * f);
            const STEPS = 24;
            const samples = [];
            for (let i = 0; i <= STEPS; i += 1) samples.push(at(i / STEPS));
            return {
                // Fraction (0-1) of the point nearest to x,y: best sample, then a
                // golden-section search inside its neighbouring steps.
                near(x, y) {
                    const dist = (p) => (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
                    let best = 0;
                    samples.forEach((p, i) => { if (dist(p) < dist(samples[best])) best = i; });
                    let lo = Math.max(0, best - 1) / STEPS;
                    let hi = Math.min(STEPS, best + 1) / STEPS;
                    for (let i = 0; i < 10; i += 1) {
                        const m1 = lo + (hi - lo) * 0.382;
                        const m2 = lo + (hi - lo) * 0.618;
                        if (dist(at(m1)) < dist(at(m2))) hi = m2; else lo = m1;
                    }
                    return (lo + hi) / 2;
                },
                // Fraction (0-1) where the path first reaches y: first sample past
                // it, then bisect inside that step.
                atY(y) {
                    const i = samples.findIndex((p) => p.y >= y);
                    if (i < 0) return 1;
                    if (i === 0) return 0;
                    let lo = (i - 1) / STEPS;
                    let hi = i / STEPS;
                    for (let k = 0; k < 6; k += 1) {
                        const mid = (lo + hi) / 2;
                        if (at(mid).y >= y) hi = mid; else lo = mid;
                    }
                    return hi;
                },
            };
        }

        charts.forEach((root) => {
            // The embed holds a desktop and a mobile <svg>; the container query
            // hides one, so only drive the one that is actually showing.
            const svg = [...root.querySelectorAll(".rof-graph__svg")].find(
                (el) => getComputedStyle(el).display !== "none"
            );
            if (!svg) return;

            const part = (name) => svg.querySelector(".rof-graph__" + name);
            const label = (key) => root.querySelector('[data-rof="' + key + '"]');
            const decline = part("decline");
            const climb = part("climb");
            const then = part("then");
            const arrow = part("arrowhead");
            const fallDot = part("dot--fall");
            const findDot = part("dot--find");
            const zone = part("zone");
            const labels = root.querySelectorAll(".rof-graph__label");
            if (!decline || !climb || !then || !arrow || !fallDot || !findDot || !zone) return;

            const lengths = new Map([decline, climb, then].map((path) => [path, path.getTotalLength()]));
            const length = (path) => lengths.get(path);
            // Where the hollow dot ("fell off the horse") and the symptom-zone line
            // sit along the decline path, so the timing follows the drawing.
            const fall = decline.dataset.fall.split(",").map(Number);
            const declineSampler = pathSampler(decline);
            const fractionFall = declineSampler.near(fall[0], fall[1]);
            const fractionZone = declineSampler.atY(Number(decline.dataset.zoneY));

            // Lines start undrawn and hidden: a round cap on a zero-length dash
            // would otherwise leave a dot at the path's origin.
            [decline, climb, then].forEach((path) => {
                gsap.set(path, { strokeDasharray: length(path), strokeDashoffset: length(path), autoAlpha: 0 });
            });
            gsap.set([fallDot, findDot], { scale: 0, transformOrigin: "50% 50%" });
            gsap.set(arrow, { autoAlpha: 0, x: -6 });
            gsap.set(labels, { autoAlpha: 0, y: 8 });

            const show = { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" };
            const pop = { scale: 1, duration: 0.35, ease: "back.out(2.5)" };
            const DRIFT = 1.5; // the slow years
            const DROP = 0.75; // the fall
            const tDrop = DRIFT + 0.45; // a beat after "fell off the horse"
            // The drop eases with power2.in (progress = t squared), so invert that
            // to find when the line crosses into the symptom zone.
            const tZone = tDrop + DROP * Math.sqrt((fractionZone - fractionFall) / (1 - fractionFall));
            const tBottom = tDrop + DROP;
            const tClimb = tBottom + 0.5;
            const CLIMB = 1.2;

            const tl = gsap.timeline({ paused: true });

            tl.set(decline, { autoAlpha: 1 }, 0)
                .to(label("optimal"), show, 0)
                .to(decline, { strokeDashoffset: length(decline) * (1 - fractionFall), duration: DRIFT, ease: "none" }, 0)
                .to(label("years"), show, DRIFT * 0.4)
                .to(fallDot, pop, DRIFT - 0.05)
                .to(label("moment"), show, DRIFT + 0.05)
                .to(decline, { strokeDashoffset: 0, duration: DROP, ease: "power2.in" }, tDrop)
                // The zone flashes as the line crosses into it, then settles back.
                .to(zone, { fillOpacity: 0.34, duration: 0.25, ease: "power1.out", yoyo: true, repeat: 1 }, tZone)
                .to(label("symptom"), show, tZone)
                .to(findDot, pop, tBottom - 0.05)
                .to(label("find"), show, tBottom + 0.05)
                .set(climb, { autoAlpha: 1 }, tClimb)
                .to(climb, { strokeDashoffset: 0, duration: CLIMB, ease: "power2.in" }, tClimb)
                .to(label("plan"), show, tClimb + CLIMB * 0.45)
                .set(then, { autoAlpha: 1 }, tClimb + CLIMB)
                .to(then, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, tClimb + CLIMB)
                .to(arrow, { autoAlpha: 1, x: 0, duration: 0.3, ease: "power2.out" }, tClimb + CLIMB + 0.3)
                .to(label("then"), show, tClimb + CLIMB + 0.25);

            revealSectionOnScroll(root, tl, "top 70%");
        });
    });

    // --- About / Team hero: tag -> headline -> copy, portraits wipe up in sequence ---
    (function initAboutHeroSection() {
        document.querySelectorAll('[data-animation-trigger="about-hero"]').forEach((sectionRoot) => {
            const tag = sectionRoot.querySelector(".hero_about_content .tag_wrap");
            const copy = sectionRoot.querySelector(".hero_about_content .u-text.u-rich-text");
            const words = splitHeadingIntoWords(sectionRoot, ".hero_about_content .u-heading");
            // One large portrait on About, three small ones on Team.
            const visuals = sectionRoot.querySelectorAll(".hero_about_visual_wrap");
            const imgs = sectionRoot.querySelectorAll(".hero_about_visual_image");

            const tl = gsap.timeline({ paused: true });

            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(tag, { opacity: 0, x: -8 }, 0)
                .set(visuals, { clipPath: roundedClip("100% 0px 0px 0px") }, 0)
                .set(imgs, { scale: 1.15, yPercent: 6 }, 0)
                .to(tag, { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, 0.03)
                // Portraits rise out of their frames bottom-up, one after another.
                .fromTo(visuals, { clipPath: roundedClip("100% 0px 0px 0px") }, { immediateRender: false, clipPath: roundedClip("0% 0px 0px 0px"), duration: 0.95, stagger: 0.12, ease: "power4.inOut" }, 0)
                .to(imgs, { scale: 1, yPercent: 0, duration: 1.1, stagger: 0.12, ease: "power3.out" }, 0);
            riseWords(tl, words, 0.05);
            rise(tl, copy, 0.12, { duration: 0.45, ease: "power1.out" });

            revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    })();

    // --- Story (About Morgan): headline -> copy -> quote card with portrait -> closing line ---
    deferredInits.push(function initStorySection() {
        document.querySelectorAll('[data-animation-trigger="story"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");
            const blocks = sectionRoot.querySelectorAll(".about_layout > .u-text.u-rich-text");
            const quote = sectionRoot.querySelector(".team_quote_wrap");
            const quoteImg = sectionRoot.querySelector(".team_quote_visual_image");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0);
            riseWords(tl, words, 0.2);
            rise(tl, blocks[0], 0.5, { ease: "power1.out" });
            rise(tl, quote, 0.75, { y: 18, duration: 0.7 });
            if (quoteImg) {
                tl.set(quoteImg, { scale: 1.2 }, 0).to(quoteImg, { scale: 1, duration: 1.3, ease: "power3.out" }, 0.65);
            }
            rise(tl, blocks[1], 0.95, { ease: "power1.out" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Credentials: tag/headline -> photo wipe -> credential rows (icons pop) -> divider -> stats ---
    deferredInits.push(function initCredentialsSection() {
        document.querySelectorAll('[data-animation-trigger="credentials"]').forEach((sectionRoot) => {
            const tag = sectionRoot.querySelector(".tag_wrap");
            const words = splitHeadingIntoWords(sectionRoot, ".credentials_column .u-heading");
            const visual = sectionRoot.querySelector(".credentials_visual_wrap");
            const rows = sectionRoot.querySelectorAll(".credentials_list_item");
            const icons = sectionRoot.querySelectorAll(".credentials_list_item .icon_wrap");
            const divider = sectionRoot.querySelector(".credentials_divider");
            const stats = sectionRoot.querySelectorAll(".credentials_stats_item");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0)
                .set(tag, { opacity: 0, x: -8 }, 0)
                .to(tag, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, 0);
            riseWords(tl, words, 0.15);
            wipeImage(tl, visual, 0.35);
            rise(tl, rows, 0.45, { y: 16, stagger: 0.12, duration: 0.55, ease: "power3.out" });
            if (icons.length) {
                tl.set(icons, { scale: 0, transformOrigin: "50% 50%" }, 0)
                    .to(icons, { scale: 1, duration: 0.45, stagger: 0.12, ease: "back.out(2)" }, 0.6);
            }
            if (divider) {
                tl.set(divider, { scaleX: 0, transformOrigin: "left center" }, 0)
                    .to(divider, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, 0.95);
            }
            rise(tl, stats, 1.1, { stagger: 0.12, duration: 0.55 });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Approach: headline -> copy -> photo card -> copy -> quote, tall photo wipes alongside ---
    deferredInits.push(function initApproachSection() {
        document.querySelectorAll('[data-animation-trigger="approach"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");
            const blocks = sectionRoot.querySelectorAll(".approach_layout .u-text.u-rich-text");
            const card = sectionRoot.querySelector(".approach_card_wrap");
            const cardImg = sectionRoot.querySelector(".approach_card_image");
            const quote = sectionRoot.querySelector(".card_quote_wrap");
            const visual = sectionRoot.querySelector(".approach_visual_wrap");
            const content = visual && visual.previousElementSibling;

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0);
            riseWords(tl, words, 0.2);
            rise(tl, blocks[0], 0.5, { ease: "power1.out" });
            rise(tl, card, 0.7, { y: 18, duration: 0.7 });
            if (cardImg) {
                tl.set(cardImg, { scale: 1.2 }, 0).to(cardImg, { scale: 1, duration: 1.3, ease: "power3.out" }, 0.6);
            }
            rise(tl, blocks[1], 0.85, { ease: "power1.out" });
            rise(tl, quote, 1.05, { duration: 0.55 });
            wipeImage(tl, visual, 0.2, !isLeftOf(visual, content));

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Qualities: headline -> three cards rise in sequence ---
    deferredInits.push(function initQualitiesSection() {
        document.querySelectorAll('[data-animation-trigger="qualities"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".u-heading");
            const items = sectionRoot.querySelectorAll(".qualities_list_item");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            riseWords(tl, words, 0);
            rise(tl, items, 0.4, { y: 20, stagger: 0.12, duration: 0.6, ease: "power3.out" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- After work: photo wipes from its side -> headline -> copy -> badge stamps on ---
    deferredInits.push(function initAfterWorkSection() {
        document.querySelectorAll('[data-animation-trigger="after-work"]').forEach((sectionRoot) => {
            const visual = sectionRoot.querySelector(".home_visual_wrap");
            const content = visual && visual.nextElementSibling;
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");
            const copy = sectionRoot.querySelector(".home_layout .u-text.u-rich-text");
            const badge = sectionRoot.querySelector(".home_visual_badge");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            // Photo is the left column on desktop: wipe toward its outer (left) edge.
            wipeImage(tl, visual, 0, !isLeftOf(visual, content));
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0.1);
            riseWords(tl, words, 0.3);
            rise(tl, copy, 0.7, { ease: "power1.out" });
            if (badge) {
                // The round badge stamps on last with a small turn, like a sticker.
                tl.set(badge, { scale: 0.4, rotate: -24, autoAlpha: 0, transformOrigin: "50% 50%" }, 0)
                    .to(badge, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(1.8)" }, 1.0);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Goal: headline -> quote card with portrait ---
    deferredInits.push(function initGoalSection() {
        document.querySelectorAll('[data-animation-trigger="goal"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".u-content-wrapper .u-heading");
            const quote = sectionRoot.querySelector(".team_quote_wrap");
            const quoteImg = sectionRoot.querySelector(".team_quote_visual_image");
            const quoteBlocks = sectionRoot.querySelectorAll(".team_quote_content .u-text.u-rich-text");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            riseWords(tl, words, 0);
            rise(tl, quote, 0.35, { y: 18, duration: 0.7 });
            if (quoteImg) {
                tl.set(quoteImg, { scale: 1.2 }, 0).to(quoteImg, { scale: 1, duration: 1.3, ease: "power3.out" }, 0.35);
            }
            rise(tl, quoteBlocks, 0.6, { y: 10, stagger: 0.15, duration: 0.55 });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Team list: each bio card reveals on its own as it scrolls in ---
    // Cards are tall and stacked, so one section-wide timeline would play the
    // lower cards before anyone can see them.
    deferredInits.push(function initTeamListSection() {
        document.querySelectorAll('[data-animation-trigger="team-list"]').forEach((sectionRoot) => {
            const cards = sectionRoot.querySelectorAll(".card_team_wrap");
            const timelines = [];

            cards.forEach((card) => {
                const visual = card.querySelector(".card_team_visual");
                const content = card.querySelector(".card_team_content");
                // Bio cards are large enough to carry the name's word reveal
                // (small article cards elsewhere keep their titles static).
                const words = splitHeadingIntoWords(card, ".card_team_title");
                const subhead = card.querySelector(".card_team_subhead");
                const copy = card.querySelector(".card_team_content .u-text.u-rich-text");
                const button = card.querySelector(".button_main_wrap");

                const tl = gsap.timeline({ paused: true });
                wipeImage(tl, visual, 0, !isLeftOf(visual, content));
                riseWords(tl, words, 0.2);
                rise(tl, subhead, 0.5, { y: 8, duration: 0.45 });
                rise(tl, copy, 0.65, { ease: "power1.out" });
                if (button) {
                    tl.set(button, { opacity: 0, y: 10 }, 0)
                        .to(button, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" }, 0.9);
                }
                primeStartState(tl);
                timelines.push([card, tl]);
            });

            // Every card's hidden start state is in place (primed above), so the
            // section itself can show now; this keeps its screen-reader heading
            // exposed throughout.
            gsap.set(sectionRoot, { visibility: "visible" });
            timelines.forEach(([card, tl]) => revealSectionOnScroll(card, tl));
        });
    });

    // --- Forms: headline -> form card (icon pops, buttons land) | divider -> directions -> sign-off ---
    deferredInits.push(function initFormsEmbedSection() {
        document.querySelectorAll('[data-animation-trigger="forms-embed"]').forEach((sectionRoot) => {
            const headings = sectionRoot.querySelectorAll(".form_embed_layout > .u-heading");
            const card = sectionRoot.querySelector(".form_embed_card");
            const icon = sectionRoot.querySelector(".form_embed_header .icon_wrap");
            const headerText = sectionRoot.querySelector(".form_embed_header_text");
            const buttons = sectionRoot.querySelectorAll(".form_embed_card .button_main_wrap");
            const divider = sectionRoot.querySelector(".form_embed_divider");
            // Directions steps: the list component (.list_item), or a plain rich-text
            // <ol> (the forms pages now use one; its numbers are CSS ::before markers,
            // so they ride in with their item).
            const listItems = sectionRoot.querySelectorAll(".list_item");
            const items = listItems.length ? listItems : sectionRoot.querySelectorAll(".form_embed_layout > .content_text li");
            const numbers = sectionRoot.querySelectorAll(".list_number");
            const signoff = sectionRoot.querySelector(".form_embed_layout > .u-text.u-rich-text:last-child");

            const topWords = headings[0] ? splitHeadingIntoWords(headings[0], "h1, h2, h3") : [];
            // The directions heading is a <p> styled as h3 on the forms pages.
            const bottomWords = headings[1] ? splitHeadingIntoWords(headings[1], "h1, h2, h3, p") : [];

            // Part one: the form card.
            const top = gsap.timeline({ paused: true });
            top.set(sectionRoot, { visibility: "visible" }, 0);
            riseWords(top, topWords, 0);
            rise(top, card, 0.3, { y: 20, duration: 0.7 });
            if (icon) {
                top.set(icon, { scale: 0, transformOrigin: "50% 50%" }, 0)
                    .to(icon, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 0.6);
            }
            rise(top, headerText, 0.7, { y: 10, duration: 0.5 });
            if (buttons.length) {
                top.set(buttons, { opacity: 0, y: 10 }, 0)
                    .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 0.9);
            }
            // Variants add blocks between the card and the divider (the
            // personal injury forms page has a note card and a self-pay
            // button there). Whatever sits in that gap rises right after.
            const layoutKids = card ? [...card.parentElement.children] : [];
            const gapEnd = divider ? layoutKids.indexOf(divider) : layoutKids.length;
            const extras = layoutKids.slice(layoutKids.indexOf(card) + 1, gapEnd);
            rise(top, extras, 1.05, { y: 12, stagger: 0.1, duration: 0.55 });
            revealSectionOnScroll(sectionRoot, top);

            // Part two (below the fold of this tall section): directions list,
            // triggered by its own divider so it plays when it is actually seen.
            if (divider) {
                const bottom = gsap.timeline({ paused: true });
                bottom.set(divider, { scaleX: 0, transformOrigin: "left center" }, 0)
                    .to(divider, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, 0);
                riseWords(bottom, bottomWords, 0.2);
                rise(bottom, items, 0.5, { y: 12, stagger: 0.12, duration: 0.5, ease: "power3.out" });
                if (numbers.length) {
                    bottom.set(numbers, { scale: 0, transformOrigin: "50% 50%" }, 0)
                        .to(numbers, { scale: 1, duration: 0.4, stagger: 0.12, ease: "back.out(2)" }, 0.6);
                }
                rise(bottom, signoff, 1.0, { y: 10, duration: 0.5 });
                primeStartState(bottom);
                revealSectionOnScroll(divider, bottom);
            }
        });
    });

    // --- Prerequisite: headline -> two numbered steps (numbers pop) -> note, photo wipes ---
    deferredInits.push(function initPrerequisiteSection() {
        document.querySelectorAll('[data-animation-trigger="prerequisite"]').forEach((sectionRoot) => {
            // The reviews page binds the heading from CMS: a bare h2 in .heading_wrap.
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading, .heading_wrap > h2");
            const steps = sectionRoot.querySelectorAll(".steps_list_item");
            const numbers = sectionRoot.querySelectorAll(".steps_list_number");
            // The pregnancy page's benefits layout reuses this trigger with
            // split_content / benefits_visual_wrap instead of the uneven_* classes.
            // ...and the reviews page nests its copy one level deeper, in .u-margin-trim.
            const note = sectionRoot.querySelector(
                ".uneven_content > .u-text.u-rich-text, .uneven_content > .u-margin-trim > .u-text.u-rich-text, .split_content > .u-text.u-rich-text"
            );
            const badge = sectionRoot.querySelector(".uneven_content .reviews-badge_outer");
            const visuals = [...sectionRoot.querySelectorAll(".uneven_visual, .benefits_visual_wrap")].filter(
                (el) => getComputedStyle(el).display !== "none"
            );
            const content = sectionRoot.querySelector(".uneven_content, .split_content");
            const buttons = sectionRoot.querySelectorAll(".uneven_content .button_main_wrap");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0);
            riseWords(tl, words, 0.2);
            rise(tl, steps, 0.5, { y: 16, stagger: 0.14, duration: 0.55, ease: "power3.out" });
            if (numbers.length) {
                tl.set(numbers, { scale: 0, transformOrigin: "50% 50%" }, 0)
                    .to(numbers, { scale: 1, duration: 0.45, stagger: 0.14, ease: "back.out(2)" }, 0.5);
            }
            rise(tl, note, 0.9, { ease: "power1.out" });
            if (buttons.length) {
                tl.set(buttons, { opacity: 0, y: 10 }, 0)
                    .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 1.05);
            }
            rise(tl, badge, 1.2, { y: 10, duration: 0.5 });
            visuals.forEach((visual, i) => wipeImage(tl, visual, 0.2 + i * 0.15, !isLeftOf(visual, content)));

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Reviews by condition (reviews page): TOC panel rises; each condition block
    // reveals its headline + "Learn more"; each card rises as it reaches the viewport ---
    deferredInits.push(function initReviewsByConditionSection() {
        document.querySelectorAll("section.reviews_wrap").forEach((sectionRoot) => {
            const toc = sectionRoot.querySelector(".content_toc_wrap");
            if (toc) {
                const tocTl = gsap.timeline({ paused: true });
                rise(tocTl, toc, 0, { y: 20, duration: 0.7, ease: "power3.out" });
                primeStartState(tocTl);
                revealSectionOnScroll(sectionRoot, tocTl);
            }

            sectionRoot.querySelectorAll(".curated_reviews_section").forEach((block) => {
                const header = block.querySelector(".reviews_header");
                if (header) {
                    const words = splitHeadingIntoWords(block, ".reviews_header h2");
                    const headTl = gsap.timeline({ paused: true });
                    riseWords(headTl, words, 0);
                    landButtons(headTl, header.querySelectorAll(".button_main_wrap"), 0.35);
                    // Render the hidden start state now; a paused timeline would
                    // otherwise leave it visible until its trigger fires, then blink.
                    primeStartState(headTl);
                    revealSectionOnScroll(header, headTl, "top 85%");
                }

                // One trigger per card: blocks are taller than the viewport, so a
                // block-level trigger would play the lower cards unseen. The second
                // card of a pair waits a beat so each row reads left to right.
                // The cards list is a sibling of .curated_reviews_section (which
                // only holds the header), so look in their shared wrapper.
                let prevTop = null;
                (block.parentElement || block).querySelectorAll(".curated_reviews_list > .w-dyn-item").forEach((card) => {
                    const top = card.offsetTop;
                    const delay = top === prevTop ? 0.12 : 0;
                    prevTop = top;
                    const cardTl = gsap.timeline({ paused: true });
                    rise(cardTl, card, delay, { y: 24, duration: 0.7, ease: "power3.out" });
                    primeStartState(cardTl);
                    revealSectionOnScroll(card, cardTl, "top 90%");
                });

                // Help banner under the cards: panel rises, then its lines settle
                // in reading order and the button lands last.
                const banner = (block.parentElement || block).querySelector(".reviews_help_wrap");
                if (banner) {
                    const bannerTl = gsap.timeline({ paused: true });
                    rise(bannerTl, banner, 0, { y: 24, duration: 0.7, ease: "power3.out" });
                    rise(bannerTl, banner.querySelectorAll(".reviews_help_content > *"), 0.15, { y: 12, duration: 0.6, stagger: 0.08, ease: "power3.out" });
                    landButtons(bannerTl, banner.querySelectorAll(".button_main_wrap"), 0.4);
                    primeStartState(bannerTl);
                    revealSectionOnScroll(banner, bannerTl, "top 90%");
                }
            });
        });
    });

    // --- Report of findings: headline -> copy (graph animates itself) -> closing copy below the graph ---
    // --- Credentials & Compliance body: TOC rises, then each section's heading
    // words and content settle as it scrolls in (same beats as the reviews page) ---
    deferredInits.push(function initLegalSection() {
        document.querySelectorAll("section.legal_wrap").forEach((sectionRoot) => {
            const toc = sectionRoot.querySelector(".content_toc_wrap");
            if (toc) {
                const tocTl = gsap.timeline({ paused: true });
                rise(tocTl, toc, 0, { y: 20, duration: 0.7, ease: "power3.out" });
                primeStartState(tocTl);
                revealSectionOnScroll(sectionRoot, tocTl);
            }
            sectionRoot.querySelectorAll(".legal_section").forEach((block) => {
                const words = splitHeadingIntoWords(block, "h2");
                const rest = [...block.children].filter((el) => !el.matches("h2"));
                const tl = gsap.timeline({ paused: true });
                riseWords(tl, words, 0);
                rise(tl, rest, 0.2, { y: 16, duration: 0.6, stagger: 0.08, ease: "power3.out" });
                primeStartState(tl);
                revealSectionOnScroll(block, tl, "top 85%");
            });
        });
    });

    deferredInits.push(function initReportSection() {
        document.querySelectorAll('[data-animation-trigger="report"]').forEach((sectionRoot) => {
            const contents = sectionRoot.querySelectorAll(".report_content");
            const words = splitHeadingIntoWords(sectionRoot, ".heading_wrap .u-heading");
            const intro = contents[0] && contents[0].querySelector(".u-text.u-rich-text");
            const closing = contents[1] && contents[1].querySelector(".u-text.u-rich-text");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0);
            riseWords(tl, words, 0.2);
            rise(tl, intro, 0.6, { ease: "power1.out" });
            revealSectionOnScroll(sectionRoot, tl);

            // Closing copy sits under the tall graph: give it its own trigger.
            if (closing) {
                const end = gsap.timeline({ paused: true });
                rise(end, closing, 0, { ease: "power1.out" });
                primeStartState(end);
                revealSectionOnScroll(contents[1], end);
            }
        });
    });

    // --- Booking hero (schedule page): badge -> headline -> copy -> booking widget -> notes ---
    // Sits outside .page_main, so it needs its own init.
    (function initAppointmentHeroSection() {
        document.querySelectorAll('[data-animation-trigger="appointment-hero"]').forEach((sectionRoot) => {
            const intro = sectionRoot.querySelector(".hero_appointment_contain > .u-content-wrapper");
            const badge = intro && intro.querySelector(".reviews-badge_outer");
            const words = splitHeadingIntoWords(sectionRoot, ".hero_appointment_contain > .u-content-wrapper .u-heading");
            const copy = intro && intro.querySelector(".u-text");
            const widget = sectionRoot.querySelector(".booking_wrap");
            const notes = sectionRoot.querySelectorAll(".hero_appointment_layout ~ .u-content-wrapper .u-text");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            rise(tl, badge, 0.03, { y: 10, duration: 0.4 });
            riseWords(tl, words, 0.06);
            rise(tl, copy, 0.14, { duration: 0.45, ease: "power1.out" });
            rise(tl, widget, 0.25, { y: 24, duration: 0.7, ease: "power3.out" });
            rise(tl, notes, 0.45, { stagger: 0.06, ease: "power1.out" });
            animateHeroBackdrop(tl, sectionRoot, "hero_appointment_bg_image");

            revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    })();

    // --- Thank-you hero: only the backdrop animates, same settle as every other section background ---
    (function initThankHeroBackdrop() {
        document.querySelectorAll(".hero_thank_wrap").forEach((sectionRoot) => {
            const tl = gsap.timeline({ paused: true });
            animateHeroBackdrop(tl, sectionRoot, "how_thank_bg_image");
            if (tl.getChildren().length) revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    })();

    // --- Slim CTA strip: headline -> copy -> buttons ---
    deferredInits.push(function initCtaStripSection() {
        document.querySelectorAll('[data-animation-trigger="cta-strip"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".cta_strip_text .u-heading");
            const copy = sectionRoot.querySelector(".cta_strip_text .u-text");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            riseWords(tl, words, 0);
            rise(tl, copy, 0.4, { ease: "power1.out" });
            landButtons(tl, sectionRoot.querySelectorAll(".cta_strip_buttons .button_main_wrap"), 0.6);

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Location (area pages): eyebrow + headline -> copy -> quote + address -> buttons; map card settles ---
    deferredInits.push(function initLocationSection() {
        document.querySelectorAll('[data-animation-trigger="location"]').forEach((sectionRoot) => {
            const header = sectionRoot.querySelector(".location_header");
            const texts = header ? [...header.querySelectorAll(":scope > .u-text")] : [];
            const words = splitHeadingIntoWords(sectionRoot, ".location_header > .u-heading");
            const quote = sectionRoot.querySelector(".location_content .card_quote_wrap");
            const address = sectionRoot.querySelector(".location_content .icon-label_wrap");
            const map = sectionRoot.querySelector(".location_map_wrap");
            const mapCard = sectionRoot.querySelector(".location_address_wrap");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            // First text block is the eyebrow above the headline, the rest is body copy.
            rise(tl, texts[0], 0, { y: 10, duration: 0.45 });
            riseWords(tl, words, 0.15);
            rise(tl, texts.slice(1), 0.55, { ease: "power1.out" });
            rise(tl, quote, 0.75, { duration: 0.55 });
            rise(tl, address, 0.9, { y: 10, duration: 0.45 });
            landButtons(tl, sectionRoot.querySelectorAll(".location_content .button_main_wrap"), 1.0);
            rise(tl, map, 0.2, { y: 24, duration: 0.9, ease: "power3.out" });
            rise(tl, mapCard, 0.9, { y: 12, duration: 0.5 });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Employers / in-network plans: eyebrow + headline -> copy -> quote/buttons; plan cards or tags in a wave ---
    deferredInits.push(function initEmployersSection() {
        document.querySelectorAll('[data-animation-trigger="employers"]').forEach((sectionRoot) => {
            const content = sectionRoot.querySelector(".employers_content");
            const textWrap = content && content.querySelector(".u-margin-trim");
            const words = splitHeadingIntoWords(sectionRoot, ".employers_content .u-heading");
            const texts = textWrap ? [...textWrap.querySelectorAll(":scope > .u-text")] : [];
            const headingIdx = textWrap
                ? [...textWrap.children].indexOf(textWrap.querySelector(":scope > .u-heading"))
                : -1;
            // Text above the headline is an eyebrow; text below it is body copy.
            const eyebrow = texts.filter((t) => [...textWrap.children].indexOf(t) < headingIdx);
            const body = texts.filter((t) => [...textWrap.children].indexOf(t) > headingIdx);
            const quote = content && content.querySelector(".card_quote_wrap");
            const items = sectionRoot.querySelectorAll(
                ".employers_list_item_wrap, .employers_list_wrap > h3, .employers_tag_item"
            );

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            rise(tl, eyebrow, 0, { y: 10, duration: 0.45 });
            riseWords(tl, words, eyebrow.length ? 0.15 : 0);
            rise(tl, body, 0.55, { stagger: 0.08, ease: "power1.out" });
            rise(tl, quote, 0.8, { duration: 0.55 });
            landButtons(tl, content ? content.querySelectorAll(".button_main_wrap") : [], 0.9);
            rise(tl, items, 0.35, { y: 12, stagger: 0.06, duration: 0.5, ease: "power3.out" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Partners (insurance page): headline -> carrier logo grid in a wave -> note -> quote -> button ---
    deferredInits.push(function initPartnersSection() {
        document.querySelectorAll('[data-animation-trigger="partners"]').forEach((sectionRoot) => {
            // The container lost its partner_contain class in the Designer, so
            // also match the plain u-container wrapper.
            const words = splitHeadingIntoWords(
                sectionRoot,
                ".partner_contain > .u-content-wrapper .u-heading, .u-container > .u-content-wrapper .u-heading"
            );
            const logos = sectionRoot.querySelectorAll(".insurance_logo_item");
            const note = sectionRoot.querySelector(
                ".partner_contain > .u-content-wrapper .u-text.u-rich-text, .u-container > .u-content-wrapper .u-text.u-rich-text"
            );
            const quote = sectionRoot.querySelector(".partner_quote");
            const buttons = sectionRoot.querySelectorAll(".u-button-wrapper .button_main_wrap");
            // Optional eyebrow tag above the headline (schedule page).
            const tag = sectionRoot.querySelector(".u-content-wrapper .tag_wrap");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            if (tag) {
                tl.set(tag, { opacity: 0, x: -8 }, 0)
                    .to(tag, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, 0);
            }
            riseWords(tl, words, tag ? 0.15 : 0);
            // A dozen logos: tight stagger keeps the wave quick, same as the homepage logo wall.
            rise(tl, logos, 0.35, { y: 12, stagger: 0.04, duration: 0.45, ease: "power3.out" });
            rise(tl, note, 0.85, { ease: "power1.out" });
            rise(tl, quote, 1.0, { duration: 0.55 });
            if (buttons.length) {
                tl.set(buttons, { opacity: 0, y: 10 }, 0)
                    .to(buttons, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 1.15);
            }

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- ER warning (car accident articles): dark panel settles, alert icon pops, headline/copy, then the four warning cards ---
    deferredInits.push(function initWarningSection() {
        document.querySelectorAll('[data-animation-trigger="warning"]').forEach((sectionRoot) => {
            const panel = sectionRoot.querySelector(".warning_banner_wrap");
            const alertIcon = sectionRoot.querySelector(".warning_banner_wrap .icon_wrap");
            const words = splitHeadingIntoWords(sectionRoot, ".warning_banner_title");
            const lead = sectionRoot.querySelector(".warning_banner_text");
            const note = sectionRoot.querySelector(".warning_banner_bottom");
            const cards = sectionRoot.querySelectorAll(".warning_list_wrap .card_primary_wrap");
            const cardIcons = sectionRoot.querySelectorAll(".warning_list_wrap .icon_wrap");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            rise(tl, panel, 0, { y: 20, duration: 0.7 });
            if (alertIcon) {
                // The alert lands with one short shake: urgent, not playful.
                tl.set(alertIcon, { scale: 0, transformOrigin: "50% 50%" }, 0)
                    .to(alertIcon, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 0.3)
                    .to(alertIcon, { keyframes: { rotate: [0, -10, 8, -4, 0] }, duration: 0.5, ease: "power1.inOut" }, 0.75);
            }
            riseWords(tl, words, 0.4);
            // Safety copy: it lands right after the panel instead of trailing the headline.
            rise(tl, lead, 0.2, { ease: "power1.out" });
            rise(tl, note, 0.3, { y: 10, duration: 0.55 });
            rise(tl, cards, 0.5, { y: 16, stagger: 0.1, duration: 0.55, ease: "power3.out" });
            if (cardIcons.length) {
                tl.set(cardIcons, { scale: 0, transformOrigin: "50% 50%" }, 0)
                    .to(cardIcons, { scale: 1, duration: 0.4, stagger: 0.1, ease: "back.out(2)" }, 0.7);
            }

            // Reveal as soon as the section enters the screen: the ER warning should never wait on scroll depth.
            revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    });

    // --- Why early (car accident articles): headline, the orange panel opens, then the two reason cards and their tags ---
    deferredInits.push(function initWhyEarlySection() {
        document.querySelectorAll('[data-animation-trigger="why-early"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".why_early_contain > .u-content-wrapper .u-heading");
            const panel = sectionRoot.querySelector(".why_early_list");
            const cards = sectionRoot.querySelectorAll(".why_early_list .card_timeline_element");
            const tags = sectionRoot.querySelectorAll(".why_early_list .tag_wrap");
            const texts = sectionRoot.querySelectorAll(".why_early_list .card_timeline_text");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            drawIcon(tl, sectionRoot.querySelector(".heading_icon"), 0);
            riseWords(tl, words, 0.1);
            if (panel) {
                // The panel opens from its centre outward, so both reasons arrive as a pair.
                tl.set(panel, { clipPath: roundedClip("0px 50% 0px 50%") }, 0)
                    .fromTo(panel, { clipPath: roundedClip("0px 50% 0px 50%") }, { immediateRender: false, clipPath: roundedClip("0px 0% 0px 0%"), duration: 1, ease: "power4.inOut" }, 0.35);
            }
            rise(tl, cards, 0.8, { y: 18, stagger: 0.12, duration: 0.6, ease: "power3.out" });
            if (tags.length) {
                tl.set(tags, { scale: 0.6, opacity: 0, transformOrigin: "0% 50%" }, 0)
                    .to(tags, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.12, ease: "back.out(2)" }, 1.05);
            }
            rise(tl, texts, 1.2, { y: 8, stagger: 0.12, ease: "power1.out" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Nav: one hover highlight that slides between links (GSAP Flip) ---
    // The single .nav_link_hover lives in one .nav_links_inner. On hover it is
    // re-parented into the hovered link's inner and Flip animates the jump, so
    // it glides and resizes to fit the new label. It fades in on the first
    // hover and out when the pointer leaves the whole link row.
    (function initNavHoverFlip() {
        if (typeof Flip === "undefined") return;
        const pill = document.querySelector(".nav_link_hover");
        const wrap = pill && pill.closest(".nav_links_wrap");
        if (!wrap) return;
        gsap.registerPlugin(Flip);
        gsap.set(pill, { opacity: 0 });
        let shown = false;

        function moveTo(inner) {
            if (shown && pill.parentElement === inner) return;
            if (!shown) {
                // First hover: appear in place, no slide in from the old link.
                inner.appendChild(pill);
                shown = true;
                gsap.to(pill, { opacity: 1, duration: 0.2, ease: "power1.out", overwrite: "auto" });
                return;
            }
            const state = Flip.getState(pill);
            inner.appendChild(pill);
            Flip.from(state, { duration: 0.45, ease: "power3.out" });
        }

        wrap.querySelectorAll(".nav_links_item").forEach((item) => {
            const inner = item.querySelector(".nav_links_inner");
            if (!inner) return;
            item.addEventListener("mouseenter", () => moveTo(inner));
            item.addEventListener("focusin", () => moveTo(inner));
        });

        function hide() {
            shown = false;
            gsap.to(pill, { opacity: 0, duration: 0.2, ease: "power1.out", overwrite: "auto" });
        }
        wrap.addEventListener("mouseleave", hide);
        wrap.addEventListener("focusout", (e) => {
            if (!wrap.contains(e.relatedTarget)) hide();
        });
    })();

    // --- Nav: switching between open dropdowns keeps the panel open ---
    // The nav CSS closes the old dropdown (400ms) and only then opens the new
    // one (400ms). When a dropdown opens while another is still open, this
    // skips both CSS transitions, hides the old panel at once, and morphs the
    // white panel from the old height to the new one while its columns fade in.
    (function initNavDropdownSwitch() {
        const desk = document.querySelector(".nav_desktop_wrap");
        if (!desk) return;
        const dds = [...desk.querySelectorAll(".nav_dropdown_component")]
            .map((el) => ({
                toggle: el.querySelector(":scope > .w-dropdown-toggle"),
                list: el.querySelector(":scope > .w-dropdown-list"),
                panel: el.querySelector(".nav_dropdown_mega_layout"),
            }))
            .filter((d) => d.toggle && d.list && d.panel);
        if (dds.length < 2) return;
        let restore = null;

        // Height of a panel as it looks right now: clipped while its list is
        // still opening or closing, its own height once fully open.
        function visibleHeight(d) {
            const listBottom = d.list.getBoundingClientRect().bottom;
            const top = d.panel.getBoundingClientRect().top;
            return Math.max(0, Math.min(d.panel.offsetHeight, listBottom - top));
        }

        function onOpen(target) {
            const prev = dds.find(
                (d) => d !== target && d.toggle.classList.contains("w--open")
            );
            if (!prev) return; // nothing open: let the normal CSS open run
            const fromH = visibleHeight(prev);
            clearTimeout(restore);
            // The old panel's content (as it looks right now, even mid-fade) is
            // cloned into the new panel as a ghost layer, so both sit inside one
            // white frame and crossfade there.
            dds.forEach((d) => d.panel.querySelectorAll(".nav_slide_ghost").forEach((g) => g.remove()));
            const ghost = prev.panel.cloneNode(true);
            ghost.classList.add("nav_slide_ghost");
            ghost.setAttribute("aria-hidden", "true");
            ghost.inert = true;
            ghost.removeAttribute("id");
            ghost.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
            ghost.style.cssText =
                "position:absolute;top:0;left:0;width:100%;height:auto;margin:0;" +
                "background:transparent;box-shadow:none;overflow:visible;pointer-events:none;";

            dds.forEach((d) => {
                gsap.killTweensOf([d.panel, ...d.panel.children]);
                gsap.set(d.panel, { clearProps: "height,overflow,position" });
                gsap.set(d.panel.children, { clearProps: "opacity,transform" });
                gsap.set(d.list, {
                    transition: "none",
                    visibility: d === target ? "" : "hidden",
                });
            });

            const slides = [...target.panel.children];
            target.panel.appendChild(ghost);

            // Morph: the white panel eases to the new height (0.4s) while the
            // old and new content crossfade in place (0.2s). No sideways travel:
            // the surface changes shape, the content just swaps.
            gsap.fromTo(
                target.panel,
                { height: fromH > 0 ? fromH : "auto", overflow: "hidden", position: "relative" },
                { height: "auto", duration: 0.4, ease: "power2.out", clearProps: "height,overflow,position" }
            );
            gsap.fromTo(slides, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out", clearProps: "opacity" });
            gsap.to(ghost, { opacity: 0, duration: 0.2, ease: "power1.out", onComplete: () => ghost.remove() });
            // Give the old toggle time to drop w--open, then hand the lists
            // back to the CSS transitions. setTimeout, not gsap.delayedCall, so
            // a paused GSAP ticker (hidden tab) can never leave them stuck.
            restore = setTimeout(() => {
                dds.forEach((d) => gsap.set(d.list, { clearProps: "transition,visibility" }));
            }, 450);
        }

        const observer = new MutationObserver((records) => {
            records.forEach((r) => {
                if (r.target.getAttribute("aria-expanded") !== "true") return;
                const target = dds.find((d) => d.toggle === r.target);
                if (target) onOpen(target);
            });
        });
        dds.forEach((d) =>
            observer.observe(d.toggle, { attributes: true, attributeFilter: ["aria-expanded"] })
        );
    })();

    // --- Nav dropdowns: hover, click and keyboard play nicely together ---
    // Webflow's dropdowns are set to open on hover, and a click toggles them.
    // With a mouse that meant: hover opens the menu, the click that follows
    // closes it again. Capture-phase listeners run before Webflow's own.
    (function initNavDropdownInput() {
        const desk = document.querySelector(".nav_desktop_wrap");
        const drawer = document.querySelector(".nav_mobile_wrap");
        const isOpen = (t) => t.getAttribute("aria-expanded") === "true";

        // Desktop: a mouse click on a trigger whose menu is already open (it
        // opened on hover) keeps it open; moving away closes it as before.
        // Webflow toggles on mouseup (its "tap"), so that is the event to stop.
        // Keyboard Enter/Space don't fire mouseup and still toggle.
        document.addEventListener("mouseup", (e) => {
            const t = e.button === 0 && e.target.closest && e.target.closest(".nav_desktop_wrap .w-dropdown-toggle");
            if (!t || !isOpen(t)) return;
            e.stopImmediatePropagation();
        }, true);

        // Drawer (below 1440px): menus there are accordions; a mouse passing
        // over one must not open it, so the click opens and closes it.
        if (drawer) {
            const stopHover = (e) => {
                if (e.target.closest && e.target.closest(".nav_mobile_wrap .w-dropdown")) e.stopPropagation();
            };
            ["mouseover", "mouseout", "mouseenter", "mouseleave"].forEach((type) =>
                document.addEventListener(type, stopHover, true)
            );
        }

        if (!desk) return;
        desk.querySelectorAll(".nav_dropdown_component").forEach((dd) => {
            const toggle = dd.querySelector(":scope > .w-dropdown-toggle");
            const list = dd.querySelector(":scope > .w-dropdown-list");
            if (!toggle || !list) return;
            // (Short windows need nothing here: .nav_dropdown_mega_scroll already
            // caps its height to the screen, scrolls, and carries data-lenis-prevent.)
            // ArrowDown on a trigger opens its menu and moves to the first link.
            toggle.addEventListener("keydown", (e) => {
                if (e.key !== "ArrowDown") return;
                e.preventDefault();
                const focusFirst = () => {
                    const first = list.querySelector("a[href]");
                    if (first) first.focus();
                };
                if (isOpen(toggle)) return focusFirst();
                toggle.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true }));
                setTimeout(focusFirst, 60);
            });
        });
    })();

    // --- Mobile menu panel: open/close animation ---
    // Webflow's navbar drew the drawer in one frame. Opening now wipes the
    // white panel down from under the bar, then the rows rise in one after
    // another and the two buttons follow; closing wipes it back up before
    // Webflow hides it (its close takes 400ms). Webflow still owns show/hide:
    // if this never runs, the menu simply appears as before.
    (function initMobileMenuAnim() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const btn = document.querySelector(".nav_mobile_wrap .w-nav-button");
        const panel = document.querySelector(".nav_mobile_menu_bg");
        if (!btn || !panel) return;
        const rows = panel.querySelectorAll(".nav_links_wrap > .nav_links_item");
        const actions = panel.querySelectorAll(".nav_actions_wrap > *");
        const rise = { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity" };
        let open = false;
        new MutationObserver(() => {
            const now = btn.classList.contains("w--open");
            if (now === open) return;
            open = now;
            gsap.killTweensOf([panel, ...rows, ...actions]);
            if (now) {
                gsap.fromTo(panel, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.out", clearProps: "clipPath" });
                gsap.fromTo(rows, { y: 18, opacity: 0 }, { ...rise, stagger: 0.045, delay: 0.12 });
                gsap.fromTo(actions, { y: 18, opacity: 0 }, { ...rise, stagger: 0.06, delay: 0.32 });
            } else {
                // Left clipped (not cleared) so it doesn't flash back before
                // Webflow hides it; the next open's fromTo resets it.
                gsap.to(panel, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.3, ease: "power2.in" });
            }
        }).observe(btn, { attributes: true, attributeFilter: ["class"] });
    })();

    // --- Resources slider dots: keep the 8px dot, give it a 24px tap area ---
    // ponytail: CSS injected here because Webflow styles can't set ::after.
    if (document.querySelector(".resources_slider_dots")) {
        const s = document.createElement("style");
        s.textContent =
            ".resources_slider_dot{position:relative}" +
            ".resources_slider_dot::after{content:'';position:absolute;left:50%;top:50%;width:24px;height:24px;transform:translate(-50%,-50%)}";
        document.head.appendChild(s);
    }

    // --- Blog post header: crumbs -> headline -> dek -> meta -> photo. The post body stays static. ---
    (function initBlogHeader() {
        document.querySelectorAll(".blog_header_wrap").forEach((sectionRoot) => {
            const top = sectionRoot.querySelector(".blog_header_top");
            if (!top) return;
            const crumbs = top.querySelectorAll(".blog_header_crums_wrap");
            const words = splitHeadingIntoWords(top, ".blog_header_title");
            const dek = top.querySelector(".blog_header_text");
            const meta = top.querySelector(".blog_header_meta");
            const visual = sectionRoot.querySelector(".blog_header_visual");
            const caption = sectionRoot.querySelector(".blog_header_caption");

            const tl = gsap.timeline({ paused: true });
            rise(tl, crumbs, 0, { y: 10, duration: 0.4, stagger: 0.05 });
            riseWords(tl, words, 0.05);
            rise(tl, dek, 0.15, { duration: 0.45, ease: "power1.out" });
            rise(tl, meta, 0.22, { y: 10, duration: 0.45 });
            rise(tl, visual, 0.2, { y: 24, duration: 0.8, ease: "power3.out" });
            rise(tl, caption, 0.45, { y: 8, duration: 0.4 });

            revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    })();

    // --- Resources hero: eyebrow -> headline -> copy + author -> featured card -> slider controls ---
    (function initResourcesHero() {
        document.querySelectorAll('[data-animation-trigger="resources-hero"]').forEach((sectionRoot) => {
            const layout = sectionRoot.querySelector(".resources_hero_layout");
            if (!layout) return;
            const tag = layout.querySelector(".tag_wrap");
            const words = splitHeadingIntoWords(layout, ".u-heading");
            const copy = layout.querySelector(".resources_hero_row .u-text");
            const author = layout.querySelector(".resources_hero_author_wrap");
            const featured = sectionRoot.querySelector(".resources_featured_list");
            const controls = sectionRoot.querySelector(".resources_slider_controls");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            rise(tl, tag, 0.03, { y: 10, duration: 0.4 });
            riseWords(tl, words, 0.06);
            rise(tl, copy, 0.14, { duration: 0.45, ease: "power1.out" });
            rise(tl, author, 0.22, { y: 10, duration: 0.45 });
            // The featured card is the page's focal object: a longer, heavier settle.
            rise(tl, featured, 0.18, { y: 24, duration: 0.8, ease: "power3.out" });
            rise(tl, controls, 0.45, { y: 10, duration: 0.45 });

            revealSectionOnScroll(sectionRoot, tl, "top 100%");
        });
    })();

    // --- Resources latest articles: headline -> topic pills in a wave -> visible cards in reading order ---
    deferredInits.push(function initResourcesLatest() {
        document.querySelectorAll('[data-animation-trigger="resources-latest"]').forEach((sectionRoot) => {
            const words = splitHeadingIntoWords(sectionRoot, ".resources_contain > div > .u-heading");
            const pills = sectionRoot.querySelectorAll(".resources_filters_item");
            // Only the cards on screen now; the rest show when a topic is picked
            // and must not be left at a start state.
            const cards = [...sectionRoot.querySelectorAll(".resources_list > .w-dyn-item")].filter((c) => c.offsetParent);

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            riseWords(tl, words, 0);
            rise(tl, pills, 0.3, { y: 10, stagger: 0.04, duration: 0.45 });
            rise(tl, cards, 0.45, { y: 20, stagger: 0.07, duration: 0.7, ease: "power3.out" });

            revealSectionOnScroll(sectionRoot, tl);
        });
    });

    // --- Resources topic rows: eyebrow + headline for the section, then each row reveals on its own ---
    deferredInits.push(function initResourcesTopics() {
        document.querySelectorAll('[data-animation-trigger="resources-topics"]').forEach((sectionRoot) => {
            const header = sectionRoot.querySelector(".resources_contain > div");
            const eyebrow = header && header.querySelector(".u-text");
            const words = splitHeadingIntoWords(sectionRoot, ".resources_contain > div > .u-heading");

            const tl = gsap.timeline({ paused: true });
            tl.set(sectionRoot, { visibility: "visible" }, 0);
            rise(tl, eyebrow, 0, { y: 10, duration: 0.45 });
            riseWords(tl, words, 0.15);
            revealSectionOnScroll(sectionRoot, tl);

            sectionRoot.querySelectorAll(".resources_topic_wrap").forEach((row) => {
                if (!row.offsetParent) return; // empty topic rows are hidden
                const title = row.querySelector(".resources_topic_title");
                const desc = row.querySelector(".resources_topic_desc");
                const link = row.querySelector(".resources_topic_header .button_main_wrap");
                const cards = row.querySelectorAll(".resources_topic_item > *");

                const rowTl = gsap.timeline({ paused: true });
                rise(rowTl, title, 0, { y: 12, duration: 0.55 });
                rise(rowTl, desc, 0.12, { ease: "power1.out" });
                rise(rowTl, link, 0.2, { y: 8, duration: 0.45 });
                rise(rowTl, cards, 0.25, { y: 20, stagger: 0.07, duration: 0.7, ease: "power3.out" });
                // Render the start state now: the section turns visible before
                // lower rows reach their own trigger.
                primeStartState(rowTl);
                revealSectionOnScroll(row, rowTl, "top 85%");
            });
        });
    });

    // --- Catch-all: any section headline no section timeline claimed ---
    // Runs after every section init, so it only touches headings that are
    // still unsplit (sections with no trigger, or secondary headings a
    // section timeline skips). Each one gets the same word-mask reveal on
    // its own scroll trigger. Text stays visible if this never runs.
    deferredInits.push(function initStrayHeadings() {
        document.querySelectorAll(".page_main .u-heading, .page_main h2").forEach((el) => {
            const h = el.matches("h1, h2, h3, p") ? el : el.querySelector("h1, h2, h3, p") || el;
            // Callout titles ride in with their box, card titles ride in with
            // their card (no word reveal inside cards), and everything in the
            // blog post body stays static (only the blog header animates).
            if (h.tagName === "H1" || h.dataset.split || h.closest('[data-split], [class*="card_"], .blog_content_text, .blog_content_wrap')) return;
            const words = splitHeadingIntoWords({ querySelector: () => h }, "");
            if (!words.length) return;
            const tl = gsap.timeline({ paused: true });
            riseWords(tl, words, 0);
            revealSectionOnScroll(h, tl, "top 85%");
        });
    });

    // --- Nav: solid background grows in as soon as the page scrolls ---
    // .nav_background sits at height 0 inside the fixed nav. On the first pixel of
    // scroll it grows to fill the nav (100%), and shrinks back at the very top.
    // It used to wait for the banner height and take 0.5s, so the hero text slid
    // under a see-through nav for a moment; now it starts at 1px and takes 0.2s.
    (function initNavBackground() {
        const bg = document.querySelector(".nav_background");
        if (!bg) return;
        // The element carries a CSS `transition: all`, which would fight the tween.
        gsap.set(bg, { height: "0%", transition: "none" });
        const tween = gsap.to(bg, { height: "100%", duration: 0.2, ease: "power2.out", paused: true });
        ScrollTrigger.create({
            start: 1,
            end: "max",
            onEnter: () => tween.play(),
            onLeaveBack: () => tween.reverse(),
        });
    })();

    // Keep ScrollTrigger positions accurate across images, async webfont swaps,
    // CMS hydration, lazy image loads, and browser scroll-restoration.
    let refreshRaf = 0;
    function scheduleRefresh() {
        if (!initComplete) {
            needsRefresh = true;
            return;
        }
        if (refreshRaf) return;
        refreshRaf = requestAnimationFrame(() => {
            refreshRaf = 0;
            ScrollTrigger.refresh();
            flushPendingReveals();
        });
    }

    // Flush hero & nav triggers immediately so above-the-fold reveals run on frame 0,
    // then initialize below-the-fold sections in small non-blocking slices.
    flushQueuedScrollTriggers();

    let deferredIdx = 0;
    function runDeferredChunk() {
        const chunkStart = performance.now();
        while (deferredIdx < deferredInits.length) {
            deferredInits[deferredIdx]();
            deferredIdx += 1;
            if (deferredIdx < deferredInits.length && performance.now() - chunkStart >= 10) {
                flushQueuedScrollTriggers();
                setTimeout(runDeferredChunk, 0);
                return;
            }
        }
        flushQueuedScrollTriggers();
        queuedScrollTriggers = null;
        initComplete = true;
        if (needsRefresh || document.readyState === "complete") {
            needsRefresh = false;
            ScrollTrigger.refresh();
            flushPendingReveals();
        }
    }
    setTimeout(runDeferredChunk, 0);

    runWhenLoaded(() => {
        if (!initComplete) {
            needsRefresh = true;
            return;
        }
        ScrollTrigger.refresh();
        flushPendingReveals();
    });

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(scheduleRefresh);
    }

    if (typeof ResizeObserver !== "undefined" && document.body) {
        let lastHeight = document.body.scrollHeight;
        let resizeDebounce = 0;
        const bodyObserver = new ResizeObserver(() => {
            const nextHeight = document.body.scrollHeight;
            if (nextHeight !== lastHeight) {
                lastHeight = nextHeight;
                clearTimeout(resizeDebounce);
                resizeDebounce = setTimeout(scheduleRefresh, 150);
            }
        });
        bodyObserver.observe(document.body);
    }
});
