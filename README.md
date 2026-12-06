# HM Group

Marketing site for HM Group, a construction and development company — towers,
hotels, and residential developments.

- **Production domain:** https://hm-group.ge *(being registered; not live yet)*
- **Current Vercel URL:** https://demo-web-construction.vercel.app

Canonical, Open Graph and sitemap URLs already point at `hm-group.ge`. Until
that domain is registered and added to the Vercel project, those URLs will not
resolve — see "Deploying" below.

## Stack

| | |
|---|---|
| Build | Vite 8 |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 — tokens in `@theme` in `src/index.css` |
| Routing | react-router-dom 7 |
| Animation | framer-motion |
| Lint | oxlint |

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
npm run dev -- --host   # also serve on the LAN, for testing on a real phone
```

Other scripts:

```bash
npm run build     # tsc -b && vite build
npm run preview   # serve the production build
npm run lint      # oxlint
```

## Deploying

**There is no GitHub remote and no Git integration on Vercel.** Deploys are
pushed straight from a local working copy with the Vercel CLI:

```bash
vercel          # preview deployment
vercel --prod   # production
```

The project is linked through `.vercel/project.json` (gitignored, not shared).
Because nothing is wired to a repository, pushing a commit does nothing on its
own — a deploy only happens when someone runs the CLI.

### Connecting hm-group.ge

Once the domain is registered:

```bash
vercel domains add hm-group.ge
vercel alias                     # or set the domain in the Vercel dashboard
```

Then point the registrar's nameservers (or an A/CNAME record) at Vercel. The
site's own URLs are already written for that domain, so nothing in the code
needs changing. The Vercel **project** is still named `demo-web-construction`;
renaming it changes the `*.vercel.app` URL, so it's left alone deliberately.

## Contact form

The form on `/contact` POSTs JSON to `/api/contact`, a Vercel serverless
function in `api/contact.ts` (Node.js runtime, Web `Request`/`Response`
signature). It validates and caps every field, drops submissions where the
hidden honeypot field is filled, and sends the enquiry through
[Resend](https://resend.com)'s REST API with the visitor's address as
`Reply-To`. No SDK — one `fetch`.

Real contact details (email, phone) are in `src/data/contact.ts`; the footer
and the contact page both read from there.

Environment variables, set on the Vercel project (see `.env.example`):

| | |
|---|---|
| `RESEND_API_KEY` | required |
| `CONTACT_TO` | optional, defaults to `Hmgroup888@mail.ru` |
| `CONTACT_FROM` | optional, defaults to `HM Group <website@hm-group.ge>` |

```bash
vercel env add RESEND_API_KEY production
```

**The sender domain must be verified in Resend.** Resend only delivers from
domains you have added and verified with DNS records (SPF/DKIM); a mail.ru
address cannot be the sender, which is why the default `From` is on
`hm-group.ge`. Until the domain is verified, the function returns
`send_failed` and the form shows its error message, which includes the
email address as a fallback. `vite` alone does not serve `/api`; use
`vercel dev` to run the function locally (reads `.env.local`).


English and Georgian, chosen by URL prefix: `/en/...` and `/ka/...`.

- `src/i18n.ts` — i18next setup, locale helpers, browser detection.
- `src/locales/en.json`, `src/locales/ka.json` — all translated strings.
- `src/components/LocaleLink.tsx` — `Link`/`NavLink` that prefix the active
  locale. **Import these, not react-router's**, or the link drops the locale.
- `src/hooks/useLocale.ts` — current locale, read from the path.
- `src/components/LanguageSwitcher.tsx` — EN/KA, stays on the same page.

`/` redirects to `/ka` for Georgian browsers and `/en` for everyone else. A URL
without a locale (`/projects`) redirects to the detected one, so older links
keep working. Once the URL has a locale it always wins, so a shared link opens
in the language it was shared in.

Content stored in `src/data/` is looked up by key with the English as
`defaultValue`, e.g. ``t(`content.projects.${slug}.summary`, { defaultValue:
project.summary })`` — so the data files stay as they are and Georgian can be
filled in progressively.

`src/locales/placeholder-keys.json` lists the keys whose Georgian is a
placeholder rather than approved copy. Those hold classic lorem ipsum, sized to
match the field so the layout stays realistic. Remove a key from that list once
the client supplies real text. `HM-Group-ვებგვერდის-ტექსტები.docx` in the
repo root is generated from that same list and is what goes to the client.

Dates are formatted from the locale files (`src/lib/formatDate.ts`), not via
`Intl` — `Intl.DateTimeFormat.supportedLocalesOf(['ka'])` can come back empty,
and when it does `toLocaleDateString` silently renders English instead.

Archivo has no Georgian glyphs, so the font stack lists `Noto Sans Georgian`
after it. The browser falls back per glyph: Latin stays Archivo, Georgian
resolves to Noto rather than to whatever the device happens to ship.

## Layout

```
src/
  components/   Header, Footer, Container, Seo, ScrollToTop, shared primitives
  sections/     Homepage sections (Hero, ScatteredGallery, AreasOfExpertise, …)
  pages/        One per route
  data/         projects.ts, blogPosts.ts, expertise.ts
  assets/       Photography (see CREDITS.md)
```

Content lives in `src/data/`; user-facing strings live in `src/locales/`.
Regenerate the sitemap (36 URLs — every route in both locales, with hreflang)
whenever routes or content change:

```bash
npm run sitemap
```

## Conventions worth knowing

- **`Container` takes a `width` prop**, not a `max-w-*` in `className`. Two
  max-width utilities at equal specificity resolve on Tailwind's output order,
  which is invisible at the call site — this bit us once already.
- **Use `svh`, not `vh`.** On mobile browsers `100vh` includes the area behind
  the URL bar, so sections overflow on load and jump as the bar hides.
- **Per-route metadata** goes through `src/components/Seo.tsx`. React 19 hoists
  `<title>`/`<meta>` on its own, so there's no helmet dependency. The static
  copies in `index.html` exist for social scrapers, which don't run JS — keep
  the two in sync.
- **Motion respects `prefers-reduced-motion`** via a media query in
  `index.css` plus `<MotionConfig reducedMotion="user">` in `main.tsx`. Any
  new animation should need no extra work, but check it.
- Images below the fold get `loading="lazy"`; above-the-fold page heroes get
  `fetchPriority="high"`.

## Known gaps

See `TODO.md`. The notable ones:

- The contact form endpoint exists but will return an error until
  `RESEND_API_KEY` is set and `hm-group.ge` is verified in Resend.
- The studio address is still the generic "Batumi, Georgia".
- Images are served at one size; no per-breakpoint `srcset`.

## Credits

Photography is CC-licensed from Wikimedia Commons and attributed in
`CREDITS.md`.
