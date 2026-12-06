# TODO — HM Group

## Working list (2026-09-20)

Audit of the deployed build, then worked through A -> B -> E1 -> C -> D.
`[x]` = done and verified; `[ ]` = still open.

Verification: Playwright sweep over 8 routes x 5 widths (320/375/768/1024/
1440) against the production build, plus per-route metadata, scroll reset,
reduced-motion, pixel-level nav contrast and mobile-menu hit testing.

### A - Bugs

- [x] **A1. No scroll-to-top on route change.** `ScrollToTop` resets on
      pathname change, using `behavior: 'instant'` because `html` sets
      `scroll-behavior: smooth`. *Verified: 1121px -> 0 across a navigation.*
- [x] **A2. No 404 route.** Added `path="*"`; `PlaceholderPage` rebuilt with
      copy, links out and its own title. `vercel.json` rewrites everything to
      `index.html`, so unknown URLs previously rendered a blank gap between
      header and footer.
- [x] **A3. Journal article body not width-constrained.** `Container` now
      takes an explicit `width` prop. A `max-w-*` passed via `className` sat
      at equal specificity to the default and lost on Tailwind's output
      order. *Verified in the compiled CSS before the fix.*
- [x] **A4. `100vh` on mobile.** All five sections moved to `svh`.
- [x] **A5. Marquee unstoppable on touch.** Pause control added; also pauses
      on `:focus-within`.
- [x] **A6. Homepage had no `<h1>`.** *(found during verification)* The hero
      statement was a `<p>`, so the main page had no top-level heading at
      all. Now an `h1`.
- [x] **A7. Mobile menu could not be closed.** *(found during verification —
      pre-existing on the live site)* The panel (`z-40`, later in the DOM)
      painted over the bar, which was only `relative` with `z-auto`, so the
      close button swallowed clicks. `elementFromPoint` on the deployed site
      returns the panel, not the button. The bar is now `z-50`, and the logo
      and toggle stay light while the menu is open.
- [x] **A8. Journal marquee images never loaded.** *(found during
      verification)* The strip is ~4150px wide inside a 1280px window, so
      most cards never intersect the viewport and `loading="lazy"` left them
      permanently blank — the animation only carries them past at ~58px/s.
      Images now mount when the section itself comes near.

### B - Responsive

- [x] **B1. `PurposeBanner` headline overflowed small phones.** 48px -> 36px
      at mobile; it needed ~290px inside a 272px box at 320px wide.
- [x] **B2. `PageHeader` h1 didn't scale.** Now 4xl/5xl/6xl, and 32px less
      top padding below `sm`.
- [x] **B3. `AreasOfExpertise` on mobile.** Sticky only from `lg` up; three
      stacked full-height sticky panels were three scroll-traps on a phone.
      Heading cleared of the fixed header.
- [x] **B4. `Hero` crowding.** `min-h-[600px]` stops the bottom-pinned
      content crushing in landscape.
- [x] **B5. Definition-list rows collided.** They wrap now.
- [x] **B6. Systematic sweep.** All routes at 320/375/768/1024/1440:
      **no horizontal overflow, no console errors, no empty pages.**
      Section rhythm and heading sizes also stepped down below `sm`.

### C - Accessibility

- [x] **C1. `prefers-reduced-motion`.** CSS media query for the marquee,
      spinner and transitions; `<MotionConfig reducedMotion="user">` for
      framer-motion; hero autoplay defers to it. *Verified: the hero control
      reads "Play" under an emulated reduce-motion preference.*
- [x] **C2. Focus states.** One `:focus-visible` ring using `currentColor`,
      so it reads on both paper and ink surfaces. Inputs no longer set
      `outline-none` with nothing in its place, and carry `text-base`, which
      also stops iOS Safari zooming on focus.
- [x] **C3. Hero carousel controls.** Pause button plus real slide buttons.
      An explicit click overrides the OS motion preference either way,
      otherwise the control is dead for reduced-motion visitors.
- [x] **C4. Nav contrast over hero photography.** **Measured 9 of 12
      link/slide combinations below the 4.5:1 AA threshold, worst 2.57:1.**
      The cause was structural: `mix-blend-difference` on a fixed `z-50`
      header only ever had the scrim to blend against, and the scrim was too
      light. Strengthening it fixed contrast but painted a heavy grey band
      across every white page; removing it there made the nav white-on-white
      and invisible. Replaced the blend with explicit colours driven by route
      and scroll position: scrim plus light text over photo heroes, ink text
      on white pages, and a translucent paper bar once scrolled past the
      hero. **Now 0 of 12 below threshold, worst 5.31:1.**
- [x] **C5. Contact form error semantics.** `aria-invalid`,
      `aria-describedby`, `role="alert"`, focus moves to the first invalid
      field, and errored inputs thicken their border since the palette has
      no error colour.

### D - Performance & SEO

- [x] **D1. Image weight — premise was wrong.** The images are *already*
      well-optimised Wikimedia JPEGs at 4:2:0. Re-encoding with mozjpeg made
      them **larger** (344kB -> 369kB at q78) and WebP also lost, so nothing
      was recompressed. Layout shift is likewise not a risk: every image
      already sits in a fixed aspect-ratio box or `absolute inset-0`.
- [x] **D2/D3. Metadata.** Per-route title, description, canonical, Open
      Graph and Twitter tags via `src/components/Seo.tsx` (React 19 hoists
      these itself — no helmet). Static defaults in `index.html` for social
      scrapers, which don't run JS. *Verified: 8 routes, all unique titles.*
- [x] **D4. Load order.** Hero mounts the current slide plus the next rather
      than all four; below-the-fold panels are lazy; above-the-fold page
      heroes get `fetchPriority="high"`. Homepage image payload, measured on
      the production build: **phone 1754kB -> 1144kB (-35%)**, desktop
      1754kB -> 1416kB (-19%).
- [x] **D5. `robots.txt` and `sitemap.xml`** (20 URLs, generated from the
      data files).
- [ ] **D6. Per-breakpoint `srcset`.** *(new, carved out of D1)* One size is
      served to every device; a 320px phone still gets a 1600px image. This
      is the remaining real performance win and needs either build tooling
      (`vite-imagetools`) or pre-generated variants.

### E - Content & features

- [x] **E1. Brand identity.** Not actually inconsistent in code: everything
      already says "HM Group" / construction, and `CREDITS.md` documents
      the move away from the old placeholder. Only the stale `TODO.md`
      heading referred to "Larch Studio"; relabelled as history.
- [x] **E2. Journal posts were stubs.** All six now have real article bodies
      (4-5 paragraphs each) via a `body: string[]` field.
- [x] **E6. `README.md`** rewritten: stack, how to run, how deploys actually
      work (CLI, no GitHub), layout, and the conventions worth knowing.
- [x] **E3. Contact form is wired (2026-10-15).** `api/contact.ts` is a
      Vercel serverless function that posts to Resend's REST API and delivers
      to `Hmgroup888@mail.ru` with the visitor's address as Reply-To. The
      form has sending / error states in both languages and a honeypot field.
      Verified: 17 stubbed checks (validation, size caps, honeypot, missing
      key, payload shape, HTML escaping, env overrides, Resend failure) and
      the route served by `vercel dev`. **Not yet live:** `RESEND_API_KEY`
      is not set on the Vercel project, and `hm-group.ge` must be verified
      as a sending domain in Resend before the default `From` will deliver.
      See README "Contact form".
- [x] **E4. Real email and phone (2026-10-15).** `Hmgroup888@mail.ru` and
      `+995 571 25 25 02`, supplied by the client, live in
      `src/data/contact.ts` and render as `mailto:` / `tel:` links in the
      footer and on `/contact`. The address is still the generic
      "Batumi, Georgia" (`common.footer.address`, in `placeholder-keys.json`).
- [ ] **E5. Dead legal links.** Privacy / Terms / Cookies are non-interactive
      text, so there's no false affordance, but there are no pages behind
      them either.

### F - Bilingual site (2026-09-21)

- [x] **F1. i18n via i18next + react-i18next**, locale in the URL (`/en`, `/ka`).
      `/` and locale-less paths redirect to the detected locale; the URL always
      wins once present. Verified: 23 checks covering redirects, browser
      detection, `<html lang>`, switcher round-trip, hreflang and canonical.
- [x] **F2. Client's Georgian copy is in, verbatim.** `ka.json` is generated
      from the supplied `.docx` rather than retyped, and a test asserts all 14
      source lines render on `/ka` character-for-character.
- [x] **F3. New `Systems` section** — the nine product categories from the
      client's document, on the homepage. Hero and the closing banner now carry
      the client's headline, intro and call to action.
- [x] **F4. Duplicate/conflicting meta tags fixed.** `index.html`'s static
      canonical, hreflang, `og:url`, `og:title` and `og:locale` sat alongside
      the ones `Seo.tsx` renders — React does not dedupe `<link>`/`<meta>`. On
      `/ka/projects` they actively contradicted (static said `/en`). They are
      now marked `data-static-seo` and removed at boot, so non-JS scrapers
      still get a generic card and everyone else gets the real per-route tags.
- [x] **F5. Georgian webfont.** Archivo has no Georgian glyphs; `Noto Sans
      Georgian` is now in the stack so Georgian doesn't depend on the device.
- [x] **F6. Sitemap is a script** (`npm run sitemap`) — 40 URLs, both locales,
      with hreflang alternates and x-default.

**Placeholders in place (2026-09-21).** UI, form, labels, page headers, months
and dates are properly translated into Georgian. The 92 strings that still need
copy from the client hold **classic lorem ipsum**, length-matched per field so
the layout reads realistically, and are tracked in
`src/locales/placeholder-keys.json`. The testimonial names are kept as they are.

Because the placeholders are Latin text, "is there English left on /ka" is no
longer a useful check on its own — use `placeholder-keys.json` as the source of
truth for what is still outstanding.

- [x] **F7-F11. Everything else wired to i18n.** Pages, contact form (labels,
      selects, validation messages), section headings, project and journal
      content, expertise, testimonials, footer, handwritten note, carousel
      controls. Content that lives in `src/data/` is looked up by key with the
      English as `defaultValue`, so nothing had to be restructured.
- [x] **F14. Dates are formatted from the locale files, not `Intl`.**
      `Intl.DateTimeFormat.supportedLocalesOf(['ka'])` came back empty in
      testing and dates silently rendered as "Jun 12, 2026" on the Georgian
      page. Month names now live in the translations (`src/lib/formatDate.ts`),
      so output is identical everywhere and the client can adjust wording.
- [x] **F15. Horizontal overflow at 320px on `/ka`.** The closed mobile menu is
      parked off-screen with `translate-x-full`, which extended the scroll area
      once the Georgian labels made it wider. Fixed with `overflow-x-clip` on
      the app root — `clip`, not `hidden`, because `hidden` would have made it a
      scroll container and broken the sticky expertise panels (verified they
      still pin at `top: 0`).
- [x] **F16. Copy-request document for the client:**
      `HM-Group-ვებგვერდის-ტექსტები.docx`, generated from
      `placeholder-keys.json` so it cannot drift. 92 numbered fields grouped by
      page, each with where it appears and the current English for reference,
      plus a confirmations list (phone, address, email, legal name) and the
      business-direction question below.

- [ ] **F12. Review my Georgian for the site chrome.** Nav, footer headings,
      form labels, month names, 404 copy and the tagline were translated by me,
      not supplied by the client. Worth a native check before launch.
- [ ] **F17. Testimonial names** (Rhona P., Marcus D., Ines A., Owen T.) are
      kept for now by request. If the quotes are ever presented as real, they
      need real attribution and permission.

- [ ] **F13. The content contradicts the client's actual business.** Their text
      describes a supplier of Turkish-made aluminium and PVC systems, glass
      balconies, railings, automatic doors and interior doors. Projects, Studio,
      Journal and Testimonials still present a developer of residential towers
      and hotels. The hero, systems section and closing banner are correct; the
      rest is not. **The .docx asks the client to choose**: keep those sections
      and supply real content, drop them entirely, or keep Projects as a simple
      gallery of completed work.

### G - Catalogue page (2026-09-21)

- [x] **G1. `/categories`** with four categories — Projects, PVC, Aluminium,
      Door & window accessories — plus All. Filter pills show a count each and
      stick under the header while scrolling; on phones they scroll sideways
      inside their own strip. The active filter lives in `?category=`, so a
      filtered view is linkable and Back restores it.
- [x] **G2. Items reuse the client's wording.** All six aluminium items and PVC
      profiles point at the `home.systems.items.*` keys the homepage already
      uses, so their text is stored once. The Projects category draws from
      `projects.ts`, the same data as `/projects`, so the two cannot drift.
- [x] **G3. Added to nav, footer and sitemap** (42 URLs). Verified: 21 checks
      covering filter state, per-category counts, URL sync, no raw keys, both
      locales and the sticky bar; bilingual sweep clean at all widths.

- [ ] **G4. Six catalogue items are my suggestions**, not the client's: PVC
      windows, PVC doors, PVC sliding systems, handles, hinges and locks, seals
      and gaskets. Listed in section F of the .docx to confirm, replace or drop.
- [ ] **G5. No product photography.** Catalogue cards reuse building photos, so
      "Accessories" currently shows a hotel. Requested in the .docx.
- [ ] **G6. `/projects` and the Projects category overlap.** Both list the same
      9 projects. Worth deciding whether `/projects` stays as its own page or
      the catalogue becomes the single entry point.

### H - Structure and imagery (2026-09-23)

- [x] **H1. Trimmed to three sections** — Catalogue, About, Contact. Projects
      list page and the whole Journal removed, along with the locale keys only
      they used.
- [x] **H2. Each category is its own URL** (`/categories/pvc` etc.) with its own
      `<h1>`, `<title>`, canonical and sitemap entry. Filter pills are links,
      not buttons, so categories are crawlable. Old `/projects` URLs redirect;
      `/journal` is left to 404 since that content was removed, not moved.
- [x] **H3. Catalogue placeholder artwork.** Searched Commons and Openverse for
      product photography and reviewed the candidates: the free-licence pools
      have nothing usable for uPVC profiles, handles, hinges or seals — the
      best "automatic doors" result was a sign reading *"Automatic Sliding
      Doors Are Closed Today"*, and "glass balconies" returned a church tower
      in scaffolding. Using those would look worse than nothing, so catalogue
      items now use drawn line-art glyphs in the site palette
      (`CatalogueThumb`), which read as "photo pending". Swap in a real photo
      per item by setting `image` in `categories.ts`.

- [ ] **H4. Product photography from the client.** Already requested in the
      .docx. Three decent CC photos were found if an interim photo is wanted:
      a glass curtain wall, aluminium extrusions on a powder-coating line, and
      a house with white uPVC windows.
- [ ] **H5. Move the QA scripts into the repo.** The responsive, i18n,
      structure and contrast checks live in a temp folder and were lost when
      the last session ended. They should be `npm run check`.

### I - Real copy in both languages (2026-09-23)

- [x] **I1. Lorem ipsum replaced with realistic draft copy, EN + KA**, across
      all 84 keys: studio intro and the four process steps, contact intro,
      section headings, footer blurb, the handwritten note, six catalogue
      items, four expertise areas, four testimonials and nine projects.
- [x] **I2. Projects reframed as installation references.** They described
      tower development, which is not what the client does. Each is now the
      work itself — "Hotel window replacement", "Pool terrace enclosure" —
      with the systems fitted, in Batumi and Kobuleti.
- [x] **I3. No claims about real businesses.** The old project names were real
      Batumi hotels (Ramada Plaza, Era Palace) and one photo shows a Ramada
      sign, so presenting them as our work would have been a false statement
      about companies that exist. Names are now descriptions of the work, and
      testimonial roles are generic ("Developer, residential complex in
      Batumi") rather than naming a building.
- [x] **I4. No invented verifiable claims** — no company age, certifications,
      accreditations or performance figures anywhere in the draft copy.
- [x] **I5. `npm run check:locales`** — parity check that every string exists
      in both files, none empty, none identical across languages, and every
      Georgian value actually contains Georgian. Currently 222 = 222, passing.
- [x] **I6. Client document rewritten** to match: it now shows our Georgian
      draft for review rather than English, states plainly that the text is
      ours and unapproved, and asks them to confirm the project list and the
      testimonials.

- [ ] **I7. All of this copy is still ours, not the client's.** It reads as
      real, which makes it easier to mistake for approved text — that is the
      trade-off of dropping lorem ipsum. Everything stays listed in
      `placeholder-keys.json` and in the .docx until they confirm it.
- [x] **I8. Native Georgian review — done, corrections applied.** 15 edits:
      case agreement (`შეზღუდული რაოდენობის`), plural (`ჩართულები ვრჩებით`),
      `ამოწმებს ნამუშევრის ... შესაბამისობას`, `დამმონტაჟებელი` -> `მემონტაჟე`,
      `ხმაბლოკირება` -> `ხმის იზოლაცია`, the colloquial `ნომერ-ნომერ` and
      `სახლ-სახლ` replaced with `ეტაპობრივად` phrasing, the ambiguous
      `სპეციფიკაცია ერთხელ არ გადაიხედება` rewritten, `რომ` -> `რათა`,
      `მოხერხებულობაზე` -> `სიმარტივეზე`, and `ჯამ-ბალკონი` -> `აივნის შემინვა`
      / `შემინული აივნები` in our five uses. The reviewer also suggested
      `ფუტერი` -> `ქვედა ველი`; that word only appears in the client document's
      labels, which were updated.
- [ ] **I9. `ჯამ-ბალკონი` in the client's own text.** The reviewer flagged it as
      Turkish-derived slang. It is the client's word, from their document, and
      one instance remains on the homepage where their text is reproduced
      verbatim — changing it there is their call, not ours. Worth raising with
      them, since our wording now differs from theirs.

### Notes on process

- **Brand: HM Group. Production domain: hm-group.ge** (registered 2026-09-20
  onward). Canonical/OG/sitemap URLs already point there; they will not
  resolve until the domain is added to the Vercel project. The Vercel project
  itself is still named `demo-web-construction` — renaming changes its
  `*.vercel.app` URL, so it was left alone.
- No GitHub remote. Deploys go out with `vercel --prod` from this folder.
- Local git repo initialised 2026-09-20 as an undo buffer.
- `public/sitemap.xml` is generated, not automatic — regenerate when routes
  change.
- Styling: Tailwind v4 (`@theme` tokens in `src/index.css`).
- Animation: framer-motion. Routing: react-router-dom.

---

# Earlier notes — Larch Studio pivot

**Pivot (2026-08-21):** the project was rebuilt from scratch as a residential
architecture studio, visually and structurally inspired by
www.storeyarchitecture.co.uk (studied via browser screenshots for layout,
interaction, and design-token research — no text, images, or code copied).
The original "Demo Web Construction" facade-engineering-supplier direction
(Phases 0–4 below the divider) has been fully superseded.

## Current build — done

- [x] Full re-theme: monochrome palette (`--color-ink` / `--color-paper` /
      `--color-paper-dim` / `--color-mid` / `--color-line`), Archivo grotesk
      type, Caveat handwriting accent for the note card
- [x] Content pivot: Projects / Studio / Journal / Contact nav (old
      Systems/Catalog/Partners/FAQs pages and data removed)
- [x] `DotSpinner` — reusable rotating dotted-ring brand motif
- [x] `HandwrittenNote` — signature "note from the studio" card
- [x] Header: fixed, `mix-blend-difference` nav text over a scrim gradient
      (guarantees legibility over any hero photo) + solid Contact pill
- [x] Footer: Site index / Legal / Get in touch columns on black
- [x] **Hero** — 4-photo crossfade carousel with segmented progress bar,
      two-column intro copy, CTA
- [x] **ScatteredGallery** — the big interactive piece: framer-motion
      scroll-triggered scattered project cards (rotated, staggered entrance,
      hover lift) + a synced mini-map navigator in the corner (desktop only;
      simple grid fallback below `lg`)
- [x] **AreasOfExpertise** — numbered (1/2/3) ghost-number sections, reused
      on both Home and the new Studio page
- [x] **PurposeBanner** — full-bleed photo with large centered statement text
      + CTA
- [x] **StudioProcess** — handwritten note + two-column philosophy text on
      black
- [x] **Testimonials** — rewritten as text quote cards (was video-style)
- [x] **JournalTeaser** — 4-post homepage grid linking to `/journal`
- [x] New pages: `/studio` (mission, 4-step process, expertise, note),
      `/journal` + `/journal/:slug` (renamed from Blog), `/projects` +
      `/projects/:slug` (9 original projects), `/contact` (rebuilt intake
      form: name/email/phone/project type/timeline/location/message)
- [x] All data centralized in `src/data/`: `projects.ts`, `expertise.ts`,
      `testimonials.ts`, `blogPosts.ts`
- [x] 16 new CC-licensed residential photos (Farnsworth House, Glass House by
      Bill & Ruth Lucas, Ben Perrone House, Paul Schweiker House kitchen,
      etc.) sourced from Wikimedia Commons, credited in `CREDITS.md`; old
      facade/glass-tower image set removed
- [x] Self-audit pass for copy: caught and rewrote several lines that were
      too close to the reference site's actual copy (hero paragraph, the
      "We shape space into purpose" banner headline, the handwritten note,
      footer blurb, section heading) — everything is now original wording
- [x] Caught and fixed a real issue myself: had initially put Storey's real
      address/phone in the footer — replaced with placeholders, since reusing
      a real business's real contact details for a fictional brand isn't OK
- [x] Verified via Playwright screenshots across every route: build/lint
      clean, zero console errors, zero broken images, header legibility
      fixed after first pass showed nav text washing out over light sky

**Not yet done:** mobile/tablet responsive pass — still desktop-first per
standing instruction. The ScatteredGallery has a basic grid fallback below
`lg`, but the rest of the site hasn't had a breakpoint pass. Also open:
scroll-reveal polish beyond the gallery, accessibility pass (focus states,
contrast on the mix-blend-difference nav in edge cases), SEO meta tags,
image compression (new set is also large, uncompressed).

---

## Superseded — original facade-engineering-supplier build

Kept for history. This was the first direction (inspired by luminor.ge),
fully replaced by the pivot above.

- Phase 0 — Project setup (done)
- Phase 1 — Home page, section by section (done)
- Phase 2 — Secondary pages: Projects/Systems/Partners/FAQs/Catalog/Blog/Contact (done)
- Phase 3 — Shared components & polish (partially done: primitives, mobile
  nav, real photography)
- Phase 4 — "Bigger and more explosive" improvements (not started)

## Notes

- Styling: Tailwind CSS v4 (`@theme` tokens in `src/index.css`)
- Routing: `react-router-dom`
- Animation: `framer-motion` (ScatteredGallery only, so far)
- Image sourcing: Wikimedia Commons, CC-licensed, attributed in `CREDITS.md`
  — no assets copied from either reference site

### J - Domain and email (2026-10-15)

- [x] **J1. hm-group.ge is live.** DNS is hosted on AWS Route 53 (awsdns
      nameservers, managed from the registrar's panel). Apex A record to
      Vercel; `www` CNAME to the project-specific `vercel-dns-017.com` target.
      Vercel now serves the **apex as primary** and 308-redirects `www` to it
      (changed via `vercel api` PATCH on the project domains). Previously the
      apex redirected to `www`, and `www` had no DNS record at all, so the site
      was unreachable; the zone's 24h negative-cache TTL meant resolvers that
      saw the miss kept returning NXDOMAIN for `www` even after the record was
      added, hence the flip.
- [x] **J2. Resend DNS records are live** (DKIM TXT at `resend._domainkey`,
      `send` / `rsend` CNAMEs to `forge.rmta.net`).
- [ ] **J3. Resend API key rejected.** The key stored on Vercel returns
      "API key is invalid" from Resend. Needs to be removed and re-added with a
      full `re_...` key, then `vercel --prod` and a live form test.
