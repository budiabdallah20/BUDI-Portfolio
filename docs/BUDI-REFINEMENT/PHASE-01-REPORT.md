# BUDI Portfolio · The Refinement Era

## Phase 01 · Visual Refinement & Intelligent First Impression

### Executive summary

Phase 01 refines the default English and French home layout around the existing black-and-orange BUDI identity. The navigation, portrait, project and availability data, and first-visit welcome use the existing components and sources. The work is local to the portfolio checkout. The baseline is commit `fd50ee6`, saved on the local branch `codex/refinement-phase-01-checkpoint` before editing.

### Initial audit

- The App Router build uses Next.js 16.4.5, React 19, TypeScript, Tailwind CSS 4, and feature stylesheets. The homepage renders live settings and enabled sections on each request. The alternate legacy layout remains available through its existing configuration.
- The main visual layers are `globals.css`, `cinematic.css`, `cinematic-developed.css`, and `beyond-ordinary.css`. The root variables and the editorial variables already covered most colors and motion. Later rules repeated some hover states and applied lime, glow, and translucent tints inconsistently to the first screen.
- Navigation already had a native dialog, focus restoration, language controls, QR and CV actions, and measured section tracking. Lenis intercepted desktop wheel and anchor navigation even though the browser already handled smooth scrolling and offsets.
- Hero assets were already compressed and dimensioned. The featured transparent WebP is 800 × 759 and 74,052 bytes. Its size, preload, source file, and fallback path were retained.
- The greeting and the owner's Cairo clock already used separate time sources. The toast lasted 32 seconds and in both baseline captures obscured a substantial part of the first screen. Availability and the current project already used existing settings and content.
- The clean starting checkout built successfully. The supplied Vercel URL returned a redirect to `/en` and a successful response. The screenshots and timed baseline use the local checkpoint build so both versions can be measured under the same setup.

### What changed

| Area | Refinement |
| --- | --- |
| Design system and layout | Reused the editorial variables for stronger borders, control radius, content width, responsive section rhythm, and shorter state transitions. Kept Anton and Onest for the editorial layout, and kept Cairo for existing Arabic content. Adjusted shared heading spacing and contrast while preserving the section order and copy. |
| Navigation | Refined the floating header surface, desktop link colors and animated underline, language control, and CV affordance. Retained measured section tracking and added a progressive CSS reading indicator. The mobile menu keeps focus inside while open and supports an optional exit transition in browsers with discrete transitions. |
| Hero | Used a warmer stage light and a finer edge on the display name, kept the original portrait geometry, replaced the repeating name sweep with a short entrance sweep, and reduced scroll drift. Refined the primary and secondary actions and removed pointer movement from the CTA. |
| Welcome | Reused the BUDI logo and existing welcome component with a short English or French greeting based on browser-local time and the selected page. It appears once per browser session at the start of a visit and dismisses after about 6.5 seconds of unpaused time. The close control supports pointer and keyboard input, and Escape closes the notification. A progress line tracks the timeout in normal motion. The rest of the card passes pointer input through. The hero's existing Arabic visitor greeting is independent. |
| Availability and current project | Retained the existing availability wording, owner-configured status and deadline, Cairo clock, and current-project fields. Available status gets a short pulse in normal motion. The current project gets a warmer translucent surface, readable status text, and controlled blur on fine-pointer desktops. |
| Social links | Kept all nine destinations and their accessible names. Applied platform colors to hover and focus states, kept monochrome GitHub, and used a dark icon over WhatsApp green for legibility. Touch interactions do not depend on tooltips. |
| Motion and accessibility | The editorial layout uses native wheel, keyboard, touch, and hash scrolling. Existing section reveals and anchors remain in place. The responsive fixed-header offset tracks the actual header edge. Reduced motion suppresses the new sweeps, pulse, animated progress lines, and menu exit. The page keeps the skip link first in the tab order, and the welcome uses a polite announcement without moving focus. |

### Modified files

| File | Change |
| --- | --- |
| [CinematicHero.tsx](../../src/components/home/CinematicHero.tsx) | Primary action icon, quieter pointer and scroll movement, availability indicator markup |
| [CinematicNavbar.tsx](../../src/components/home/CinematicNavbar.tsx) | Native anchor behavior, language control, CV accessible name, mobile selection |
| [EditorialLanding.tsx](../../src/components/home/EditorialLanding.tsx) | Native scrolling on the default layout and welcome placement after the skip link |
| [WelcomeToast.tsx](../../src/components/home/WelcomeToast.tsx) and [welcome-toast.css](../../src/components/home/welcome-toast.css) | Localized greeting, timeout, pause, close, progress, and responsive placement |
| [cinematic.css](../../src/components/home/cinematic.css), [cinematic-developed.css](../../src/components/home/cinematic-developed.css), and [beyond-ordinary.css](../../src/components/home/beyond-ordinary.css) | Shared styling, motion, and targeted component changes |
| [advanced-refinement.spec.ts](../../tests/advanced-refinement.spec.ts) and [budi-v3.spec.ts](../../tests/budi-v3.spec.ts) | Updated navigation accent expectation and welcome behavior coverage |

### Desktop and mobile evidence

| Viewport | Baseline | Phase 01 |
| --- | --- | --- |
| Desktop at 1440 × 900 | [Desktop before](screenshots/before-1440.jpg) | [Desktop after](screenshots/after-1440.jpg) |
| Mobile at 390 × 844 | [Mobile before](screenshots/before-390.jpg) | [Mobile after](screenshots/after-390.jpg) |

[Mobile after dismissal](screenshots/mobile-after-dismissal.jpg) shows the portrait, actions, and social links with the welcome closed.

### Local performance and accessibility

One normal-motion English navigation per width, on an unthrottled loopback production server in Chromium. LCP comes from the Largest Contentful Paint observer. CLS is the sum of reported shifts without recent input during the first-screen capture. The Phase 01 timing sample preceded the final compact spacing tweak on the fixed mobile welcome card. Timing varies across runs, so these values show the observed samples.

| Width | LCP before | LCP after | CLS before | CLS after |
| ---: | ---: | ---: | ---: | ---: |
| 320 | 4.13 s | 2.70 s | 0.007 | 0.007 |
| 375 | 4.11 s | 1.29 s | 0.007 | 0.007 |
| 390 | 2.39 s | 1.90 s | 0.007 | 0.007 |
| 768 | 2.99 s | 1.36 s | 0.056 | 0.006 |
| 1024 | 1.96 s | 1.90 s | 0.009 | 0.010 |
| 1366 | 5.06 s | 1.97 s | 0.011 | 0.013 |
| 1440 | 3.90 s | 1.06 s | 0.011 | 0.012 |
| 1920 | 2.97 s | 1.53 s | 0.078 | 0.007 |

CLS met the 0.10 target at every sampled width. LCP met the 2.5-second target in seven of the eight Phase 01 samples, with the 320px result at 2.70 seconds. English and French passed the document, header and hero width checks at all eight requested sizes. The audit recorded zero page errors or console errors at the eight English widths and in the French navigation smoke check.

Lighthouse 13.8 scored the local English home **100/100 for accessibility** with its default mobile profile. No baseline Lighthouse score was available. Axe reported zero WCAG 2 A, AA, and 2.1 AA violations on the sampled English home at 390px and 1440px, both before and after.

### Build and functional verification

- `npm run lint`, `npm run typecheck`, and the production `npm run build` passed on the final checkout. `npm test` passed all 127 unit tests across 22 files.
- Browser smoke checks covered all seven home navigation anchors, fixed-header offsets and the active indicator, preservation of the anchor on a language change, mobile navigation focus, QR image and return focus, and the CV URL. The root and language redirect, two localized case studies, the security and birthday routes, and the public CV and QR assets returned successful responses.
- The loader component, hook, logo implementation, root boot behavior, and loader-specific styles match the checkpoint. Browser checks exercised the centered mark, reduced motion, portrait fallback, slow media, server-rendered content, and the late-hydration timeout.
- The final 390px and 1440px captures show the compact toast clear of the hero actions. Both viewports again passed the axe and console checks.
- Across the full browser run and targeted reruns, **41 of 44 cases passed**. The final reruns verified native wheel and keyboard scrolling, welcome behavior, the revised accent and responsive layout, and the hard-reload sequence. Two private-gallery cases were skipped because private preview mode was disabled. The older Support case still expects a Vodafone Cash radio input. The checkpoint already renders Support options as buttons, and the separate Support interaction test passed.

### Remaining limits and deferred work

- Performance observations are from loopback Chromium runs. Production field Core Web Vitals and INP were unavailable. Frame rate on physical low-powered devices and assistive technology behavior were outside this Chromium run.
- The 2.5-second LCP goal remains variable with request latency, font rendering, and the existing intro sequence. The observed 320px result exceeded the target by 0.20 seconds.
- Phase 02 content restructuring for About, Projects, Services, and Skills remains deferred. Project video previews, Skills glass-card interactions, certificate visibility, donation migration and counters, Command Center, full SEO/GEO/AEO, and Cinematic Tour remain outside Phase 01.
