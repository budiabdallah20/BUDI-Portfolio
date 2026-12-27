# BUDI Portfolio

**Mohamed Abdallah** is a frontend developer based in Suez, Egypt. This bilingual portfolio brings together project case studies, a technical skills exhibit, milestones, and a contact card.

[Live portfolio](https://budi-portfolio-dev.vercel.app/en) · [Version française](https://budi-portfolio-dev.vercel.app/fr) · [CV](https://budi-portfolio-dev.vercel.app/documents/cv.html) · [Contact card](https://budi-portfolio-dev.vercel.app/connect)

[![BUDI Portfolio homepage with burgundy lighting, a portrait and cream typography](docs/showcase/home.webp)](https://budi-portfolio-dev.vercel.app/en)

## Selected work

| Project | Case study |
| --- | --- |
| BUDI Portfolio | [Bilingual portfolio, motion and local assistant](https://budi-portfolio-dev.vercel.app/en/projects/budi-portfolio) |
| RAQiB | [Student, faculty and administration workflows](https://budi-portfolio-dev.vercel.app/en/projects/raqib) |
| AL SHEIKH | [Restaurant ordering and management](https://budi-portfolio-dev.vercel.app/en/projects/al-sheikh) |
| LAMMA | [Arabic party game and mobile session flows](https://budi-portfolio-dev.vercel.app/en/projects/lamma) |

## Screens from the release

| Section | Preview |
| --- | --- |
| About and academic journey | ![About Mohamed and his academic journey](docs/showcase/about.webp) |
| Life in Frames | ![Life in Frames filmstrip](docs/showcase/frames.webp) |
| Services and process | ![Development services and delivery process](docs/showcase/services.webp) |
| Projects | ![Scroll-driven project showcase](docs/showcase/projects.webp) |
| Skills | ![Technology skills exhibit](docs/showcase/skills.webp) |
| Milestones | ![Courses, events and awards](docs/showcase/milestones.webp) |
| Contact | ![Portfolio contact section](docs/showcase/contact.webp) |
| Footer | ![Milestones, contact and legal links in the footer](docs/showcase/footer.webp) |
| Support | ![Support page and payment options](docs/showcase/support.webp) |
| Legal | ![Portfolio privacy and terms](docs/showcase/legal.webp) |

## Architecture and stack

| Layer | Implementation |
| --- | --- |
| Routing and rendering | Next.js 16 App Router, React 19, TypeScript, server-rendered EN and FR pages, localized metadata and sitemap |
| Design system | Tailwind CSS 4, Radix UI and Lucide icons, with bespoke burgundy typography and CSS layouts |
| Motion and media | CSS transitions, GSAP ScrollTrigger around the project rail, React Motion and Lenis in the codebase, responsive WebP and AVIF, opt-in audio and native browser speech |
| Data | Supabase PostgreSQL for managed content, public read restrictions, bundled fallback content and client refresh |
| Ask BUDI | Local matching against portfolio knowledge. AES-GCM via Web Crypto for browser conversation storage, with the key in IndexedDB |
| Sharing and integration | QRCode, QR contact route, Web Push and optional Resend session notifications |
| Quality and hosting | ESLint, TypeScript, Vitest, Playwright, Sharp, GitHub Actions and Vercel |

Pages and API handlers live in [src/app](src/app). The portfolio sections are in [src/components](src/components), public content in [src/data](src/data), and database migrations in [supabase/migrations](supabase/migrations). Browser features initialize after the server-rendered content, including the project rail and assistant. Requests for audio require visitor interaction. The welcome can be read aloud using an available browser voice.

## Run locally

Use Node.js 24 and npm. The site can render bundled public content without database credentials.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For the Windows HTTPS preview on port 3185, run `npm run preview:intelligence`. Use [the environment template](.env.example) for optional integrations and keep credentials in local environment files or Vercel variables. Review the database migrations before applying them to a managed Supabase instance.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Browser tests use Playwright against a running instance. Set `BUDI_TEST_BASE` for the target origin. [Quality Proof](https://budi-portfolio-dev.vercel.app/en/quality) lists dated lab checks. See [Privacy & terms](https://budi-portfolio-dev.vercel.app/en/legal) and [asset credits](https://budi-portfolio-dev.vercel.app/images/museum/credits.html) for usage and attribution.
