# BUDI Portfolio final signature

The local candidate updates the browser title and transparent B favicon, adds a home-arrow state to the navbar logo, places the welcome card at the bottom-right, and moves the approved prayer into the footer and My Setup beneath the club logos. The original portrait remains the desktop and high-density asset. A smaller version is available to compatible mobile viewports.

**Production is on hold pending credential retirement.** The value exposed in Git history was confirmed as a private VAPID key. The owner has not yet confirmed its retirement. The validated candidate and earlier refinements are saved in local Git history. The release gate precedes the GitHub push, Vercel deployment and domain update.

## Task register

| Task | Outcome |
| ---: | --- |
| 01 | Both localized home tabs use BUDI Portfolio. Case study and Support titles remain page-specific. |
| 02 | Geometric orange B on transparent SVG, ICO at 16/32/48 pixels, and native PNG fallback. |
| 03 | Existing mark with keyboard and pointer arrow states. Native localized home links preserve fragment navigation. |
| 04 | Bottom-right safe-area welcome with the existing bilingual content, timing and dismissal. |
| 05 | One footer dedication with the approved wording, Arabic direction and clipboard fallback. |
| 06 | My Setup directly under the football club logos. Verified hardware and development tools preserved. |
| 07 | Focused spacing, border and clock contrast refinements. |
| 08 | Paired desktop and mobile screenshots in this report. |
| 09 | Repeated Chromium measurements and mobile and desktop Lighthouse attempts. |
| 10 | The hero portrait was the observed LCP element. See the timing breakdown in the performance report. |
| 11 | Added the smaller responsive WebP and used eager high priority without fetching two portraits. |
| 12 | Reviewed hydration and scripts. Existing live refresh stays deferred until after entrance. |
| 13 | Reviewed animation initialization and cleanup. Loader and hero name animation preserved. |
| 14 | Reviewed server response, image scheduling, font display, asset caching and HTML revalidation. |
| 15 | Observed medians, Lighthouse results and field-data limits in the performance report. |
| 16 | Confirmed exposed private VAPID key. Owner retirement pending. This blocks release. |
| 17 | Scoped source, history, environment, generated public asset and endpoint review. |
| 18 | Dependency audit returned zero advisories. No forced updates. |
| 19 | Local header and private-gallery access checks verified. Live HTTPS baseline verified separately. |
| 20 | Validated 13 canonical URLs, sitemap, robots, titles, canonical and localized metadata. |
| 21 | Validated the existing profile, portfolio item, Support and breadcrumb graphs. The English security page retains its own metadata. |
| 22 | Reviewed official crawler controls. Existing robots preferences preserved. |
| 23 | Validated metadata and share image locally. External platform rendering awaits the release. |
| 24 | Ownership and submission steps recorded. External access, submission and indexing pending. |
| 25 | Automated results and scope of skipped cases are recorded below. |
| 26 | Requested responsive widths checked in English and French. |
| 27 | Local engineering checks do not clear the confirmed credential hold. |
| 28 | Verified the repository and remote `main` SHA. Candidate changes saved in local Git history. Remote push pending. |
| 29 | Verified the existing Vercel project, Git integration and current deployment. Candidate deployment pending. |
| 30 | Verified the existing production domain and rollback reference. Final domain verification and live Lighthouse pending. |

## Evidence and audit scope

| Capture | 390px | 1440px |
| --- | --- | --- |
| Welcome | [Before](screenshots/final-signature/before-welcome-390.jpg) · [After](screenshots/final-signature/after-welcome-390.jpg) | [Before](screenshots/final-signature/before-welcome-1440.jpg) · [After](screenshots/final-signature/after-welcome-1440.jpg) |
| Setup | [Before](screenshots/final-signature/before-setup-390.jpg) · [After](screenshots/final-signature/after-setup-390.jpg) | [Before](screenshots/final-signature/before-setup-1440.jpg) · [After](screenshots/final-signature/after-setup-1440.jpg) |
| Prayer | [Before](screenshots/final-signature/before-prayer-390.jpg) · [After](screenshots/final-signature/after-prayer-390.jpg) | [Before](screenshots/final-signature/before-prayer-1440.jpg) · [After](screenshots/final-signature/after-prayer-1440.jpg) |

## Test results

- The local production build, TypeScript, ESLint and Vitest passed. Vitest ran **132 cases in 25 files**.
- The complete Chromium run passed 45 cases immediately. Four initially failed. The existing chapter and arrow checks were updated for the requested footer and navbar changes, the final-signature test was scoped to the correct navbar, and the case-to-skill regression was repaired. The four passed on the rebuilt candidate. That is **49 covered cases across the suite and reruns**. Two private-gallery cases stayed skipped because the existing production policy keeps the gallery paused and those cases require authorized private preview fixtures.
- Lighthouse category audits for the English homepage returned 100 for Accessibility, Best Practices and SEO on both profiles. A separate advisory review found the visible GitHub repository text differed from the accessible name on a subset of project links. After aligning them, the home and project browser checks passed again, and focused axe checks for visible-label matching and contrast passed in both languages.

## Implementation notes

- Metadata changes are in `src/lib/public-metadata.ts`, the root metadata, the tab SVG and ICO, and the native `src/app/icon.tsx` route. The shared `HomeBrandLink` is used by the main navbar and Support header. Footer, welcome, About and hero changes stay in their existing components and styles. The portfolio, Support, case routes and sitemap retain their Phase 03 architecture.
- Regression testing caught a case-to-skill link mismatch when one page used bundled content and the other fetched live content. Both now use the canonical technology anchor. Existing database-ID fragments remain addressable on the matching card.
- The browser sweep covered both locales at 320, 375, 390, 414, 768, 1024, 1280, 1366, 1440 and 1920 pixels. It found no horizontal overflow or uncaught page errors. The welcome left the main hero buttons clear. At some narrow widths it can briefly sit over the secondary scroll cue, which remains clickable as the toast surface passes pointer input through.
- The existing loader was checked against the Phase 02 checkpoint. Certificates remain hidden and unconfigured donation counters remain inactive. No project video previews were added.
- The local security scan checked current tracked and candidate files plus generated public assets for configured private values, the historical VAPID value, and common credential patterns. It reported zero matches. Historical inspection separately confirmed the exposure. The scope does not establish the contents of external environments or every historical secret. Production mode rejected both preview image variants. Contact links, clipboard handling, server-side validation and existing response headers were preserved and exercised where applicable.
- Search and training controls are independent where the provider exposes them. ChatGPT Search uses OAI-SearchBot, while GPTBot controls training eligibility. Google-Extended covers separate training and grounding use, and Google provides separate control for its Search generative features. Bing ownership and indexing use Webmaster Tools. Perplexity documents independent search crawler and user-requested agent behaviors. The local release did not change crawler preferences or add an experimental llms.txt. [OpenAI crawler controls](https://developers.openai.com/api/docs/bots) · [Google-Extended](https://developers.google.com/crawling/docs/google-extended) · [Bing URL Inspection](https://www.bing.com/webmasters/help/url-inspection-55a30305) · [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)

The [performance report](FINAL-PERFORMANCE-REPORT.md) records actual lab results. [Production validation](PRODUCTION-VALIDATION.md) records the hosting setup and owner actions. The [search visibility baseline](SEARCH-VISIBILITY-BASELINE.md) records public search tests against the existing live site.
