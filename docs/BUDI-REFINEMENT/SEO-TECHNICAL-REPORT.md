# Technical SEO Report

## Audit and changes

The incoming sitemap listed home fragments as separate pages, set a fresh date on every request, and listed only one project case. Root metadata included English canonical and English social defaults that could leak into unrelated routes. The French home had an English title and root HTML language was corrected by the startup script. The revised App Router metadata supplies route-specific title, description, canonical, and reciprocal English/French alternatives with an English x-default for localized pairs. A trusted request header derived from the route gives raw French HTML the correct language. The existing startup and loader scripts remain in place.

The sitemap contains canonical home, Support, published case-study URLs, and the English security page. Case pairs come from the same catalog and slug logic used by the public route. Local commitments use the verified production origin even when previewing the build. The existing explicit HTTPS origin setting still supports an approved deployment domain. Vercel preview responses are marked noindex and their sitemap is empty. Admin and birthday retain their prior indexing exclusions, and protected data still relies on the application’s access controls. See [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), and [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

The home, projects, and Support use one primary heading each. Case studies use article markup and retain visible return navigation, links to related services, and status available in rendered HTML. The global site identity uses the verified professional name and role. Open Graph and Twitter metadata use route-appropriate descriptions and image URLs. A branded 1200 × 630 image replaces the original light canvas. Case cards reference their existing project images. Social preview caches and third-party platform displays require a live review after release.

## Owner workflow

1. After approving and releasing the build, inspect the production origin and confirm that its canonicals, hreflang, robots, and sitemap all match. Verify that the current public deployment serves the intended build.
2. In [Google Search Console](https://search.google.com/search-console), create or select the URL-prefix property for the verified production origin. Use the account’s offered DNS or HTML verification method. For an HTML token, configure `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` as the token content in production configuration, and redeploy through the approved release workflow.
3. Submit the production `/sitemap.xml` in Search Console. Use URL Inspection for both localized homes, Support and a sample of case studies. Review crawl and indexing data after the service has processed the site.
4. In [Bing Webmaster Tools](https://www.bing.com/webmasters/), import the verified Search Console property or verify independently. For the HTML meta method, set `BING_SITE_VERIFICATION` to its provided meta content. Submit the same sitemap and review Site Explorer and URL Inspection.
5. IndexNow is optional. Revisit it only when the owner wants change notifications and can publish the verified key and control the submissions. Sitemap discovery remains active now.

Account ownership, submission, indexing, search positions, and social feed previews are external checks. No ownership tokens were generated or submitted.
