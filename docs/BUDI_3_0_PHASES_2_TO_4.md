# BUDI 3.0 Museum Noir

The local redesign follows the repository-root `BUDI_PORTFOLIO_3_0_MASTER_BLUEPRINT.md` and builds on the navigation and motion foundation in [Phase 1](BUDI_3_0_PHASE_1.md). The attached photograph guided the walnut bays, frames and pendant lights. The repository copy under `docs/BUDI_3_0_BLUEPRINT/` was absent.

## Phase 2 — Hero, About and Skills

- The owner reviewed the new hero and requested the previous design. `src/components/home/EditorialLanding.tsx` restores that design and its entrance using the existing loader readiness signal, with the Phase 1 chapter and anchor behavior.
- `src/components/sections/About.tsx` and `about-editorial.module.css` retain the dossier, story chapters, verified education and workflow. The previous seated café portrait is again the editorial fallback, and a configured About image still takes precedence. The portrait uses a Next.js image quality already approved by the app.
- `src/components/sections/EditorialSkills.tsx` adds localized category filters with a shared selection indicator. The skill dossiers keep their proof links, expose actual project counts and practice details, and give an honest empty state when no project mentions a skill.

## Phase 3 — Services and Projects

- `src/components/sections/editorial-services.module.css` gives the three existing service exhibits a dark precision grid and restrained dimming. Existing interactive dossiers, visual material, and service destinations remain available.
- `src/components/sections/EditorialProjects.tsx` retains the native-scroll editorial baseline, project filters, authentic previews and stable case-study URLs. The featured exhibit includes a Behind the Code disclosure based on its existing project story. This baseline uses unpinned cards to leave the reading order, fragment links, and scroll restoration intact.
- `src/components/sections/ProjectMuseum.tsx` and `ProjectMuseumScene.tsx` provide an opt-in R3F tour on capable fine-pointer desktops. Only bundled raster project screenshots become exhibits. A single canvas loads on entry. The camera eases toward the selected exhibit and renders on demand. A slider and buttons control the camera, with case-study and project links in accessible HTML. Reduced-motion and touch visitors use the existing gallery. Renderer errors, context loss and sustained slow frames have a 2D preview within the tour.

## Phase 4 — Archive, Contact and Footer

- `src/components/sections/Certificates.tsx` stages the existing credentials and study images in walnut bays with gilded frames and warm lamps. All design studies carry visible labels explaining that they were not issued. With the data connection off, the local preview shows the four repository studies as examples and displays an unavailable-records notice. It keeps supplied issuer, issue date, credential ID, verification link, and expiry details where present. The document viewer has keyboard-accessible enlargement and direct original links. On small screens, the gallery supports swipe and previous/next controls with a position indicator. Reduced motion uses a static list.
- `src/components/sections/ContactStudio.tsx` adds a collaboration topic chooser that prepares the existing email link. It keeps the published contact channels and quotation, with clipboard feedback and a fallback copy action. It leaves payment configuration and service-based contact subjects in their existing flows.
- `src/components/layout/Footer.tsx` and `museum-noir.css` retain the footer links and legal affordances, apply the warm horizon treatment, and use a normal anchor for Back to Top.

## Local verification

The site is served from a loopback production build. Supabase is disconnected for this preview and the browser checks block external traffic.

- `npm run build` passed, including its TypeScript check. `npm run lint` passed and Vitest reported 93 passing tests.
- Chrome verified the restored hero and decoded the seated café portrait in About. The project tour opened a single canvas, changed exhibits and returned focus on Escape. The checks also exercised the Skills filter, certificate study labels and enlarged document, the contact subject and copy action, and the footer's native Back to Top link.
- A separate local run exercised the Services dossier, a project case study, and the 2D path with WebGL disabled. The production build keeps the tour behind explicit interaction.
- Responsive testing used 320, 375, 768, 1024 and 1440 px viewports in both locales. Touch checks included the archive track and its previous/next controls.

The active application locales are English and French. The existing Arabic route redirects to English. RTL layout checks use a synthetic direction setting. With JavaScript disabled, the existing streamed route may remain on the Next.js fallback. Loading components, assets, styles, and their completion logic are protected.

One headless desktop check before the hero rollback recorded LCP at 4.39 s and CLS at 0.020 while other local checks were running. Device benchmarks and production p75 figures are unverified.

No Git commit, push, deployment or remote mutation was performed.
