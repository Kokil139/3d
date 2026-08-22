# Project guide

## Standing rules

- Use Tailwind.
- Use Motion for UI animation. **Never** `framer-motion`.
- Use R3F for 3D.
- Do not introduce dependencies without justification.
- Follow our design system (tokens in `src/index.css`).
- Never rewrite working components unnecessarily.

## Actual stack

Verify before assuming — this file previously said "Next.js + TypeScript",
which was wrong and cost a wrong turn on the Kepaso build.

| | |
|---|---|
| Build | **Vite 5**, not Next.js |
| Language | **JSX**, not TypeScript (`jsconfig.json`, `@/*` → `./src/*`) |
| React | **19** (required by `@react-three/fiber` 9 — R3F 9 will not install against React 18) |
| CSS | **Tailwind v4** via `@tailwindcss/vite`. No `tailwind.config.js`, no `postcss.config.js`, no `autoprefixer` |
| Components | shadcn v4, `base-nova` style, `tsx: false` (see `components.json`) |
| Animation | `motion` v13 → import from `motion/react` |
| 3D | `@react-three/fiber` + `three` |
| Smooth scroll | `lenis` |
| Assets | `sharp` (devDependency, build-time only) |

Tailwind v4 notes: tokens live in `:root`/`.dark` and are mapped into the
theme with `@theme inline` in `src/index.css`. Custom utilities use
`@utility`, not `@layer utilities`. Without the `@theme inline` map,
`bg-background` / `border-border` do not exist and the build fails.

## Skills and tools to use

**`motion` skill + Motion MCP — required before writing any animation.**
Call `mcp__motion__search-motion-docs` first and build on what it returns;
read the `motion://docs/...` resource links with the MCP resource reader.
`mcp__motion__generate-css-easing` produces CSS `linear()` springs. Some
results are Motion+ and return metadata only — describe and link those, do
not reconstruct their source. Best practices are also on disk at
`~/.claude/skills/motion/best-practices/` and work with no server.

**`claude-in-chrome`** for visual verification. See the rAF trap below.

**shadcn CLI** for registry components:
`npx shadcn@latest add "https://21st.dev/r/<author>/<slug>"`.
As of Aug 2026, 21st.dev returns `[Authentication required]` — needs an API
key. Without one, hand-build in the same idiom (registry-style files in
`src/components/ui/`, `cn()`, cva, Tailwind) so real registry components drop
in alongside later.

**`sharp`** for any image work. This machine has no ImageMagick, no PIL, no
`cwebp`. `convert` on PATH is Windows' filesystem tool (`C:\Windows\system32\convert`) —
never call it.

## Traps hit on this build

**Chrome hidden tab = no `requestAnimationFrame`.** If the browser window is
minimised or occluded, `document.visibilityState` is `"hidden"`, rAF never
fires, and every Motion entrance animation stays frozen at its `initial`
value — so the page screenshots as half-empty. Worse, any probe that
`await`s a rAF loop never resolves and the CDP call dies after 45s, which
looks exactly like a frozen renderer. **Check `document.visibilityState`
first.** To inspect layout anyway: `document.getAnimations().forEach(a => a.finish())`
plus clearing inline `opacity`/`transform`. WebGL still will not paint, since
R3F's loop is rAF too.

**WAAPI rejects scroll offsets outside `[0,1]`.** Motion hands scroll-linked
`useTransform` input ranges to `ScrollTimeline` as keyframe offsets. Any range
built by padding a slice (`start - fade`, `end + fade`) throws
`Offsets must be null or in the range [0,1]` and blanks the page. Use
`clamp01()` from `src/lib/utils.js`.

**`useTransform(value, callback)` is deprecated.** Use
`useTransform(value, inputRange, outputRange)` — it is also the form that can
run on the compositor.

**Do not hand-write `manualChunks` for a lazy 3D scene.** `@react-three/fiber`
depends on `react-dom`, so naming an `r3f` chunk hoisted `react-dom` into the
*async* chunk and delayed first paint. A `lazy()` import already splits
three.js correctly on its own.

**Tailwind arbitrary-property overrides are order-dependent.** Passing
`className="[--gap:1rem]"` against a component's own `[--gap:3rem]` is equal
specificity — the winner depends on stylesheet order, not call order.
Expose a prop and set it via inline `style`.

**Check what assets actually are.** The original `public/frames/*.webp` were
PNGs with a renamed extension, 12.5 MB for ten files, carrying burned-in
`FRAME 00X` labels whose numbering did not even match the filenames. Run
`file` on assets before trusting the extension, and check for baked-in text
before using a still as-is.

## 3D performance

- Budget **total pixels**, not a fixed dpr. A full-width hero canvas on a wide
  display at dpr 2 is a >14 MP framebuffer. `useCappedDpr` in
  `src/components/three/Scene.jsx` derives dpr from a ~2.4 MP budget.
- Prefer `meshStandardMaterial`. `meshPhysicalMaterial` with `clearcoat` +
  `sheen` compiles a far larger shader for little gain on dark matte subjects.
- Prefer plain lights over drei `<Environment>` with `<Lightformer>` children —
  that renders a cubemap through a portal scene and puts every material on the
  envMap path.
- Pause the render loop off-screen (`frameloop="demand"` via IntersectionObserver).
- Keep the scene behind `lazy()` so copy paints before the renderer loads.
- Handle `webglcontextlost` and render a CSS fallback.

## Commands

```
npm run dev      # vite dev server
npm run build    # production build
npm run assets   # image pipeline (scripts/prepare-journey-images.mjs)
```

`npm run assets` reads `public/frames/` and writes cropped, resized, real
WebP to `public/journey/`. **That source directory is currently absent**, so
the script exits with "No source images found" until stills are put back
there. The original ten are still in the first commit:
`git checkout f96c147 -- public/frames`. The five images the site ships today
live in `public/journey/` and are referenced by `src/components/Harvest.jsx`;
adding or removing stills means editing the `STAGES` array to match.

Debug: append `?no3d` to the URL to render the hero without the WebGL layer.

## Accessibility baseline

Every animation respects `useReducedMotion()` / `prefers-reduced-motion`.
Scroll-linked transforms are skipped rather than degraded when it is set.
