# Position Xero — Experience (recreation)

Recreation of [positionxero.com/experience](https://www.positionxero.com/experience): a single scroll-driven page
with a WebGL scene (three.js), scroll choreography (GSAP ScrollTrigger) and smooth scrolling (Lenis).

## Requirements

- Node.js 20 or newer

## Scripts

| Command           | What it does                                                  |
| ----------------- | ------------------------------------------------------------- |
| `npm run dev`     | Development server with hot reload                            |
| `npm run build`   | Production build in `dist/`                                   |
| `npm run preview` | Serves `dist/` locally (use this to measure with Lighthouse)  |
| `npm run lint`    | ESLint                                                        |
| `npm run format`  | Prettier (writes)                                             |
| `npm run check`   | Lint + formatting check + build: run before every commit / PR |
| `npm run images`  | Rebuilds the WebP images in `public/img` from `assets/images` |
| `npm run icons`   | Rebuilds the PNG icons and the social share image             |

## Project structure

```
index.html            Markup of every section, metadata and structured data
src/
  main.js             Entry point: wires scroll, layers, header, loader and the 3D stage
  scroll.js           Lenis + one ScrollTrigger per runway → shared { progress, length } state
  pageSnap.js         Rest points: the scroll glides to them once it stops (as on the live page)
  header.js           Mobile side menu and header states
  loader.js           Opening "blueprint" drawn on a 2D canvas while three.js loads
  calculator.js       Lead value calculator
  finale.js           Footer word animation, played when the footer comes into view
  binaryTrail.js      Desktop cursor trail
  data/works.js       Projects of the carousel (texts, images, colours, rest points)
  layers/             DOM layers: each is a pure function of the scroll state
  scene/              three.js stage: renderer loop and every 3D actor
  style.css           All styles (desktop first, mobile overrides at the end of each block)
public/               Served as is: WebP images, icons, manifest, robots.txt
assets/images/        Source JPEGs (not deployed) for `npm run images`
scripts/              Build helpers (images, icons)
```

### How the page works

The page is a stack of fixed layers over a WebGL canvas. The scrollable height comes from empty
`.runway` sections; `scroll.js` turns each runway into a 0 → 1 progress value and every layer and 3D actor
renders from that state only. Any scroll position therefore always produces the same frame, forwards or
backwards. Runway heights are in `style.css` and match the live page.

## SEO and indexing

The `<meta name="robots" content="noindex, nofollow">` is written literally in `index.html`, and `vercel.json`
sends `X-Robots-Tag: noindex, nofollow` on every route. Neither depends on an environment variable, so a deploy
cannot lose them.

The canonical URL and the `og:url` / structured data come from `VITE_SITE_URL` (and `VITE_SITE_ORIGIN`), set in
`.env.production`, which is committed because it holds no secrets:

```
VITE_SITE_URL=https://www.positionxero.com/experience
VITE_SITE_ORIGIN=https://www.positionxero.com
```

This build is a copy of another company's live page, so it stays out of search results and its canonical
points at the original. For a site of your own, replace the `robots` meta with `index, follow`, point both URLs at
it and remove the `X-Robots-Tag` header from `vercel.json`. With indexing on, Lighthouse SEO scores 100.

## Deployment

Vercel. `vercel.json` sets the security headers (CSP, HSTS, nosniff, referrer and permissions policies) and
long-lived caching for the hashed files in `/assets`. The CSP allows no inline scripts: keep event handlers in
JavaScript, not in HTML attributes.

## Performance notes

- Fonts are self-hosted (`@fontsource`), latin subset only; the first-screen fonts are preloaded by a small
  Vite plugin (`vite.config.js`).
- Images are WebP at the size they are shown; below-the-fold images are lazy-loaded.
- three.js (~157 KB gzipped) is a separate chunk loaded after the page content; the render loop stops while
  the tab is hidden or the scene is covered.
- Measure with `npm run build && npm run preview` in Chrome with a GPU. Headless Chrome without a GPU renders
  WebGL in software on the main thread, which inflates Total Blocking Time far beyond real devices.
