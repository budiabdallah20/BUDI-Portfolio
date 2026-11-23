# BUDI 3.0 — Phase 1 implementation log

## Baseline

Local `main` began at `f131c8b`, aligned with the locally recorded `origin/main`. The working tree already had a deletion of `ASSET_CREDITS.md` and untracked root briefs, `agy.md`, and `docs/`. TypeScript, lint, and all 93 tests passed before implementation.

The requested `docs/BUDI_3_0_BLUEPRINT/BUDI_PORTFOLIO_3_0_MASTER_BLUEPRINT.md` and `docs/BUDI_3_0_BLUEPRINT/assets/achievement-archive-reference.png` paths were absent. The complete v1.0 blueprint is at `BUDI_PORTFOLIO_3_0_MASTER_BLUEPRINT.md`. The matching input for the archive direction is the attached PNG showing dark walnut, gold frames and individual warm pendants.

| Area | Existing implementation |
| --- | --- |
| Routes and language | `src/app/layout.tsx`, `src/app/[lang]/(home)/page.tsx`, `src/components/providers/LanguageProvider.tsx`. English and French are LTR. The old Arabic URL redirects to English. |
| Navigation and hero | `src/components/home/EditorialLanding.tsx` with `editorial-motion.ts`, `HeroPresence.tsx` and the existing portrait. |
| About and services | `src/components/sections/About.tsx`, `EditorialServices.tsx` and `src/data/atelier-services.ts`. Each has its own existing reveal or dossier interactions. |
| Projects and skills | `EditorialProjects.tsx`, `EditorialSkills.tsx`, `src/lib/studio-projects.ts`, and `src/data/editorial-skills.ts`. Existing project proof links and the localized project detail route remain the source of truth. |
| Certificates | `src/components/sections/Certificates.tsx` with remote metadata, local design studies and document inspection. |
| Contact and footer | `Contact.tsx`, `ContactStudio.tsx` and `src/components/layout/Footer.tsx`. Existing contact, support, verification and legal affordances. |
| Data | `src/lib/content.ts` reads published data with existing fallback content. The site retains its realtime/poll refresh and private `/admin` routes. |
| Assets and CSS | `public/images`, `public/fonts`, `public/icons`, `public/brand`; Tailwind CSS 4 with scoped editorial styles and shared `src/app/globals.css`. |
| Motion | Editorial home uses native scroll, GSAP, ScrollTrigger and component-level animations. The opt-in legacy home uses one Lenis instance on GSAP's ticker through `SmoothScroll.tsx`. The installed Three/R3F stack is available for later work. |

Installed stack at baseline: Next.js 16.4.5, React 19.3.0, TypeScript 6.0.3, Tailwind CSS 4.3.3, GSAP 3.15.0, Lenis 1.3.27, Motion 14.0.0, Framer Motion 14.14.0, Three 0.187.0, R3F 9.8.2 and Drei 10.7.9.

## DO_NOT_TOUCH_LOADER

Keep `src/components/home/EditorialLoader.tsx`, `src/app/[lang]/(home)/loading.tsx`, `src/components/LoadingScreen.tsx`, the existing home handoff, `HomeShell.tsx`, the root recovery/failsafe in `src/app/layout.tsx`, `Logo.tsx`, the loader's brand assets and its rules in `editorial.css` and `globals.css` intact. Admin loader components are also outside this phase. The editorial curtain uses existing font and portrait readiness milestones, a 1,460 ms minimum, a 2,750 ms timeout and a 360 ms release delay. The current skip, session and deep-link paths remain the existing readiness source.

## Implementation

| Files | Change |
| --- | --- |
| `src/components/home/EditorialLanding.tsx`, `src/components/layout/Footer.tsx` | Connected visible chapter links, footer destination, keyboard skip link and decorative rail. Native fragments use the browser's history and focus behavior. The compact menu closes on Escape and returns focus to its summary. It carries the CV link at 390 px and below to preserve room for the localized header controls. |
| `src/components/home/useEditorialChapters.ts`, `src/components/home/editorial-continuity.css` | One passive scroll observer schedules one frame on demand. Resize observation invalidates cached chapter offsets and scroll range. Only chapter and header state changes cause React updates. The desktop rail writes a single transform and has a static reduced-motion mode. Mobile uses the existing navigation menu with a stronger current-chapter cue. |
| `src/components/home/editorial-motion.ts`, `src/components/home/motion-primitives.ts` | Reused the hero's accessible text and existing motion targets. Bounded pointer translation and CTA magnetism share a frame-throttled observer per region. GSAP continues to own hero timelines. |
| `src/components/sections/EditorialProjects.tsx`, `Certificates.tsx`, `EditorialSkills.tsx`, `ShowcaseSection.tsx`, `showcase.css` | The Projects and Certificates headings and the existing Skills entrance now use one viewport-triggered reveal. Reduced-motion and script-disabled visitors get readable headings without waiting for a transition. |
| `src/components/sections/about-editorial.module.css` | Kept the existing email text, copy control and mail link inside their panel on narrow viewports. |

The editorial home uses native scrolling. The legacy home retains its existing Lenis and GSAP ticker integration. During browser validation, smooth fragment scrolling and the old Skills ScrollTrigger refresh could interfere with Chromium history restoration. The editorial coordinator now lets the browser own scrolling, and the post-loader CSS uses instant fragment jumps. Hero and heading transitions still run through their existing readiness and viewport boundaries.

The installed versions and lockfile remained as found. Phase 1 applies the bronze palette to the chapter system with the editorial page's existing light and dark sections intact. Later phases cover section-specific art direction and the archive installation.

## Local validation

- `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` passed. Vitest reported 93 passing tests across 15 files. The production build generated all 23 static entries.
- Local headless Chrome checked English and French at 320, 375, 768, 1024, 1101, 1200 and 1440 px. Checks covered document and header width, deep links, section focus, Back/Forward, language switching with query and fragment intact, reload, keyboard traversal, Escape, touch, and reduced motion. A synthetic `dir="rtl"` run checked rail placement and navigation on desktop and mobile. The existing `/ar` URL redirected to `/en`.
- The editorial curtain released naturally with the rail hidden until the handoff. The keyboard skip focused the hero heading and a reload in the same session bypassed the curtain. Git checks found no changes to the protected loading components, shared loader styles, root scripts or brand assets.
- The Skills dossier opened and restored focus with Escape. The featured project's case-study link opened `/en/projects/raqib`.
- One 1440×900 scripted local scroll recorded 71 animation-frame intervals at 16.7 ms median and 33.3 ms p95. Those numbers describe one local headless run. Device-wide measurements and a comparative benchmark are pending.
- The browser tests ran on a loopback production server with database environment values cleared and external browser requests blocked. The existing content poll reported unavailable data under this setup. The portfolio rendered its existing fallback content, including the certificate archive's empty state. Live data and certificate inspection with real records were outside the test environment.

## Remaining limits

- The protected Next.js route fallback stays visible on streamed home responses when the browser has JavaScript fully disabled. Chrome received the section headings in a hidden streamed segment. This follows the existing route-level loading boundary and is outside the Phase 1 loader scope.
- Arabic still uses the repository's pre-existing redirect. The RTL checks validate layout and navigation direction with a synthetic fixture.
- The next blueprint phase covers the hero composition, About dossier and proof-linked Skills matrix, subject to approval.

The work remained local. No Git commit, GitHub push, Vercel deployment, or remote service mutation was performed.
