# Skills, archive, and contact refresh

The local editorial portfolio uses the supplied About photo as an optimized WebP. An explicitly configured About photo continues to take precedence. Contact once again uses the quote-led “Make the first move” layout and its original email and WhatsApp actions. The clipboard fallback is still available.

## Modified files

| Area | Files |
| --- | --- |
| About image | `src/components/home/EditorialLanding.tsx`, `public/images/general/about-cafe-20261023.webp` |
| Previous Contact layout | `src/components/sections/ContactStudio.tsx`, `src/components/home/museum-noir.css` |
| Skill catalog and aliases | `src/data/editorial-skills.ts`, `src/lib/skill-usage.ts`, `public/icons/tech/{vscode,three,github-actions,npm,zod,sentry,vitest,playwright,postgresql,sqlite,zustand,shadcn,supabase-color,vercel-dark}.svg` |
| Skills UI and motion | `src/components/sections/EditorialSkills.tsx`, `src/components/sections/skill-gallery-motion.ts`, `src/components/sections/skill-dossier.css`, `src/components/home/museum-noir.css` |
| Shared counters | `src/components/sections/SectionCounter.tsx`, `src/components/sections/section-counter.css`, `src/components/sections/ShowcaseSection.tsx`, `src/components/sections/EditorialProjects.tsx`, `src/components/sections/EditorialServices.tsx` |
| Wood archive | `src/components/home/museum-noir.css`, `public/images/museum/archive-wood036.webp` |

VS Code, Three.js, npm, Zod, Sentry, Vitest, Playwright, PostgreSQL and shadcn/ui are from [SVGL](https://github.com/pheralb/svgl). GitHub Actions, SQLite and Zustand are from [Devicon](https://github.com/devicons/devicon). The restored color variants for Supabase and Vercel are from SVGL. The wood surface uses the [ambientCG Wood 036 albedo map](https://ambientcg.com/view?id=Wood036), stored locally under CC0, with layered beveled frames in CSS.

The grid preserves the existing skills and uses canonical identifiers to avoid duplicates. The 12 requested additions bring the local grid to 27 cards, which fill three rows of nine on a wide display. Category buttons were removed from the gallery. The search still matches technology names and existing category labels. Skill detail dialogs, evidence links, keyboard navigation and visible counts are retained.

The portfolio currently serves English and French and preserves the existing Arabic redirect. The RTL browser check applies a synthetic document direction. The local preview displays four labeled archive design studies while Supabase is disconnected. The production build remains on loopback, and the loading screen files are protected.

## Validation

- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all passed. Vitest passed 93 tests in 15 files.
- On the rebuilt loopback server, Chrome decoded the supplied About image and all 12 requested SVGs. It checked 27 unique cards, the shared counts, search and clear, pointer hover, dialog keyboard activation, and focus restoration on Escape.
- Chrome also verified four equal-sized archival frames on one desktop row, their wood texture, the restored Contact layout and clipboard action, and mobile touch interaction at 375 px with reduced motion and synthetic RTL.
- The loader files and protected shared styles matched the Git baseline. No push or deployment was performed.
