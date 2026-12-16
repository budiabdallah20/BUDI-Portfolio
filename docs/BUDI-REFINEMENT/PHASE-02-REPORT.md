# BUDI Portfolio · Phase 02

## Executive summary

Phase 02 reorganizes the editorial About content, gives RAQIB, AL SHEIKH and LAMMA a stronger project showcase, adds a CSS skill spotlight, and moves Support to a bilingual standalone page. The homepage retains a compact Support entry and the old `#support` destination. Public Certificates visibility is off until the owner enables it and eligible credentials exist.

The work is local. The recovery branch `codex/refinement-phase-02-checkpoint` points to `a70da66`, a snapshot of the incoming checkout, including the uncommitted Phase 01 code, report, and images. The loader component and input assets were preserved. The home header and hero changed only to remove public Certificates references and to size the remaining project counter.

## Audit and decisions

- The default site uses the Next.js 16.4.5 App Router, React 19, TypeScript, Tailwind CSS, and feature-level CSS. The OS-style legacy home remains available through its existing environment setting. Work used the local Next.js guides for App Router layouts, localized routes, CSS, and server/client boundaries.
- The About timeline, Cairo calendar calculations, five personal principles, laptop and tool details, club crests, and bilingual learning data were already available. The homepage now places their existing evidence into a clearer reading order. The learning list is sourced from the same Now record as the home project, and it remains separate from documented project skills.
- Git history on record begins on **9 October 2026**. Repository documentation labels that as Git history, and the public deployment records checked did not establish the first public launch. The Vercel history connector required reauthentication. The existing footer Git reference stays labelled as such. A separate website-age value appears only once a verified ISO public launch date is configured.
- The project source already contains real screenshots, source links, and release constraints. The featured treatment highlights three projects without removing the existing archive entries or changing public project keys. The CSS uses paired viewport frames for RAQIB and AL SHEIKH and reuses the existing LAMMA phone presentation. Case studies use localized audience and development stages where evidence supports them. Pending institutional review, release and end-to-end checks remain explicitly pending.
- Shared project viewers now place English or French captions beside the assets, support keyboard stepping and touch swipes, and restore focus after dismissal. LAMMA’s standalone case uses the shared interactive viewer. Its quick details retain the original image strip. Thumbnails and full-size viewer images reuse existing assets and the viewer loads its active image on demand.
- Skills uses local technology marks, canonical deduplication, localized category labels, and the existing project proof. Hover and keyboard focus change the internal reflection and logo prominence without moving the document layout or dimming neighboring text. Zero-project indicators are absent from cards while the details dialog retains context.
- Services retains the three existing offerings. The cards identify the intended audience, show verified technologies, and route directly to the existing service-selecting contact anchors. Existing service details, delivery scope, and case-study actions remain available.
- The same Certificates visibility flag governs public rendering, navigation and sitemap references, the hero counter, and the public archive projection. The existing archive data, eligible-record checks, components, and translations remain available for reactivation.
- Support uses the current approved provider records and a separate server-side settings read. Public accounts are validated before being sent to the Support UI. The homepage no longer embeds the full payment section or includes those payment account strings in its rendering payload. The old legacy-page donation markup and its duplicate translations were removed in favor of the shared entry card and page. See [Support page architecture](SUPPORT-PAGE-ARCHITECTURE.md).
- The counter component accepts a verified numeric value and explicit state. Public counters have no configured values or data source. An owner-supplied metric, localized label, and source are required to activate them. The page records no payment events.

## Delivery map

| Area | Files |
| --- | --- |
| Homepage, navigation, profile, and certificate visibility | `src/app/[lang]/(home)/page.tsx`, `src/components/home/EditorialLanding.tsx`, `HomeShell.tsx`, `CinematicAbout.tsx`, `AboutPersonalDetails.tsx`, `CinematicHero.tsx`, `CinematicNavbar.tsx`, `SectionIndexBackdrop.tsx`, `refinement-sections.css`, `src/components/layout/CinematicFooter.tsx`, `src/config/home-visibility.ts`, `src/data/human-side.ts`, `src/app/sitemap.ts`, `src/app/api/content/route.ts` |
| Projects and galleries | `src/components/sections/EditorialProjects.tsx`, `ProjectPresentation.tsx`, `CaseGallery.tsx`, `LammaProject.tsx`, `src/app/[lang]/projects/[slug]/page.tsx`, `case-study.css` |
| Skills and services | `src/components/sections/EditorialSkills.tsx`, `proof-archive.css`, `src/data/editorial-skills.ts`, `src/components/home/CinematicServices.tsx` |
| Support routes and presentation | `src/app/[lang]/support/page.tsx`, `src/app/support/page.tsx`, `src/components/sections/SupportEntry.tsx`, `SupportCounter.tsx`, `CinematicSupport.tsx`, `CinematicContact.tsx`, `Contact.tsx`, `support-page.css`, `src/data/support-methods.ts`, `src/lib/content.ts` |
| Browser regression tests | `tests/advanced-refinement.spec.ts`, `budi-v32.spec.ts`, `cinematic-developed.spec.ts`, `cinematic-proof-finale.spec.ts`, `refinement-phase-02.spec.ts` |

New reusable components are `SupportEntry` and `SupportCounter`. Existing components reused include the BUDI signature, skill icons, native modal helper, project visual, gallery, counter animation, and the section reveal hook. The Phase 02 stylesheet uses the Phase 01 editorial design tokens. Existing form and contact routes are reused.

## Acceptance checklist

The [45-task implementation and QA checklist](PHASE-02-CHECKLIST.md) records the disposition of each task. The [Skills Spotlight design](SKILLS-SPOTLIGHT-SYSTEM.md) and [Support page architecture](SUPPORT-PAGE-ARCHITECTURE.md) describe the interaction and activation details.

## Before and after

Phase 01 is the desktop and mobile baseline. The screenshots use matching section anchors.

| Section | Desktop at 1440px | Mobile at 390px |
| --- | --- | --- |
| About | [Before](screenshots/phase-02/before-about-1440.jpg) · [After](screenshots/phase-02/after-about-1440.jpg) | [Before](screenshots/phase-02/before-about-390.jpg) · [After](screenshots/phase-02/after-about-390.jpg) |
| Projects | [Before](screenshots/phase-02/before-projects-1440.jpg) · [After](screenshots/phase-02/after-projects-1440.jpg) | [Before](screenshots/phase-02/before-projects-390.jpg) · [After](screenshots/phase-02/after-projects-390.jpg) |
| Skills | [Before](screenshots/phase-02/before-skills-1440.jpg) · [After](screenshots/phase-02/after-skills-1440.jpg) · [Active spotlight](screenshots/phase-02/after-skills-spotlight.jpg) | [Before](screenshots/phase-02/before-skills-390.jpg) · [After](screenshots/phase-02/after-skills-390.jpg) |
| Services | [Before](screenshots/phase-02/before-services-1440.jpg) · [After](screenshots/phase-02/after-services-1440.jpg) | [Before](screenshots/phase-02/before-services-390.jpg) · [After](screenshots/phase-02/after-services-390.jpg) |
| Support | [Before](screenshots/phase-02/before-support-1440.jpg) · [Home card](screenshots/phase-02/after-support-1440.jpg) · [Standalone page](screenshots/phase-02/after-support-page-1440.jpg) | [Before](screenshots/phase-02/before-support-390.jpg) · [Home card](screenshots/phase-02/after-support-390.jpg) · [Standalone page](screenshots/phase-02/after-support-page-390.jpg) |

## Verification

- The final local production build, TypeScript checks, and ESLint passed. The unit suite passed **127 tests across 22 files**.
- Playwright passed **45 of 47 cases** across the full run and targeted reruns. Two tests require private gallery preview mode and were skipped. The initial browser run exposed a conflict between keyboard focus and mouse spotlight and a click during the moving LAMMA card reveal. The final rerun confirmed that active hover takes precedence, focus remains visible, and the card fades in without moving the click target. The LAMMA modal, long idle, and reload regression passed.
- Chromium checked **100 route–viewport combinations**. The English and French homepage, Support page, and the RAQIB, AL SHEIKH, and LAMMA case studies each returned HTTP 200 and fit at 320, 375, 390, 414, 768, 1024, 1280, 1366, 1440, and 1920 pixels. The viewport checks reported no document overflow, clipped interactive elements, or console and page errors.
- Browser tests exercised mobile navigation, active section tracking, native wheel and keyboard scrolling, CV and QR access, time-aware welcome, loader release and fallback, service contact selection, certificate invisibility, dialog focus restoration, gallery keyboard navigation, localized Support, copying an approved public payment destination, and hidden counters.
- The four published project repository links returned HTTP 200. Unavailable release actions for the three featured in-development projects remained disabled. The project galleries use images only.
- Axe reported zero WCAG 2 A, AA, and WCAG 2.1 AA violations on the sampled English homepage at 390px and 1440px before and after, and on English and French Support at those two widths.

## Performance observations

The Playwright comparison sampled one navigation per width on a local production server with reduced motion enabled. The LCP and CLS values are observations under those conditions. Request latency and run-to-run variance affect the comparison.

| Viewport | LCP before | LCP after | CLS before | CLS after |
| --- | ---: | ---: | ---: | ---: |
| 390px | 2.47 s | 1.34 s | 0.00007 | 0.00007 |
| 1440px | 4.74 s | 1.19 s | 0.09034 | 0.00002 |

Lighthouse 13.8 scored the English homepage and English Support page **100/100 for accessibility** in separate mobile accessibility runs. Both Performance trace attempts, including a retry with system Chrome, reported `NO_NAVSTART`, so the Lighthouse Performance score is unavailable. The loopback LCP and CLS values above are separate measurements. Production field metrics, including INP, and frame-rate measurements on physical low-powered devices were unavailable.

## Remaining decisions and Phase 03 handoff

- Confirm the portfolio’s first public launch date before enabling the website-age display. Current documentation continues to identify the earlier date as a Git record.
- Define the donation counter metric, localized labels, verified source, and activation policy. Production currently renders no counters.
- Add authentic, eligible credentials before enabling the archive. The feature flag and data gate are ready for owner review.
- The existing loader, repository links, media source assets, and first-visit welcome are retained. The redesigned internal sections and Support page are available through the local production preview. Public deployment remains outside this phase.
- Project videos, Command Center, recording, full SEO/GEO/AEO, and the Cinematic Tour remain deferred. Phase 03 can use this checkpoint and the current QA report after owner review.
