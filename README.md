# BUDI Portfolio

The portfolio of **Mohamed Abdallah (BUDI)**, a frontend developer from Suez, Egypt. It presents four projects through bilingual case studies with screenshots, technology references, and source or demo links where available.

[Visit the portfolio](https://budi-portfolio-dev.vercel.app/en) · [Version française](https://budi-portfolio-dev.vercel.app/fr) · [View the CV](https://budi-portfolio-dev.vercel.app/documents/cv.html)

[![BUDI Portfolio homepage with the orange wordmark and portrait](public/images/projects/budi-portfolio/refinement-hero.webp)](https://budi-portfolio-dev.vercel.app/en)

## Selected work

| Case study | What it covers |
| --- | --- |
| [BUDI Portfolio](https://budi-portfolio-dev.vercel.app/en/projects/budi-portfolio) | This site’s bilingual architecture, visual identity, and project navigation. |
| [RAQiB](https://budi-portfolio-dev.vercel.app/en/projects/raqib) | An academic operations project with student, faculty, and administration workflows. |
| [AL SHEIKH](https://budi-portfolio-dev.vercel.app/en/projects/al-sheikh) | A restaurant platform covering the customer menu, order flow, and management workspace. |
| [LAMMA](https://budi-portfolio-dev.vercel.app/en/projects/lamma) | An Arabic party game for groups, with mobile game screens and session flows. |

Use **Ctrl+K** or **⌘K** on the homepage to find a project, technology, or section. The site also includes [Support](https://budi-portfolio-dev.vercel.app/en/support) and a [public security overview](https://budi-portfolio-dev.vercel.app/security).

## Local development

The app uses **Next.js App Router, React, TypeScript, and Tailwind CSS**, with Supabase for managed content. Use Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The public portfolio has bundled fallback content, so you can explore it locally without a Supabase project. Use [`.env.example`](.env.example) to configure `.env.local` when connecting your own backend. Keep server-only credentials out of Git and configure production credentials in Vercel.

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks on `main`. For browser regression tests, start the app and run `npx playwright test tests` with `BUDI_TEST_BASE` pointing at its URL.

## Search and project documentation

The public site serves English and French URLs with canonical and alternate-language metadata, profile and case-study structured data, and an XML sitemap. The search report records observed search results separately from crawl checks.

[Sitemap](https://budi-portfolio-dev.vercel.app/sitemap.xml) · [Search visibility tests and next steps](docs/BUDI-REFINEMENT/SEARCH-VISIBILITY-BASELINE.md) · [Release report](docs/BUDI-REFINEMENT/FINAL-RELEASE-REPORT.md) · [Asset credits](ASSET_CREDITS.md)
