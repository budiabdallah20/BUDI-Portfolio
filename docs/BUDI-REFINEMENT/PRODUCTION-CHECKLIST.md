# Production Checklist

## Local handoff

- Review the Phase 03 report, compare home, Projects, and Skills screenshots, and review the changes against local checkpoint `27d7de5`.
- Confirm the loader, portrait, welcome, dark/orange identity, CV, QR, dedicated Support, and bilingual routes from the local production preview.
- Verify the explicit production origin. Keep `NEXT_PUBLIC_SITE_URL` on the approved HTTPS origin unless the owner has verified a new domain. Confirm a new domain also has a matching public QR before replacing that asset.
- Keep payment counters and website age hidden while their sources remain unverified. Keep Certificates hidden until eligible credentials are available and the owner enables the archive.
- Resolve historical VAPID revocation or rotation status as described in the security report. Confirm ownership tokens, if available, are configured for the intended production property.

## Owner release approval required

- Confirm the target project and environment, the exact reviewed changes, and the intended production domain. Preview and production are distinct.
- After an approved release, inspect the real HTTPS response headers, canonical host, locale metadata, XML sitemap, robots file, social image, and public route responses. Verify previews return noindex and that access controls still work.
- Confirm ownership in Google Search Console and Bing Webmaster Tools, then submit the canonical sitemap. Validate social cards in the relevant tools and check live Core Web Vitals once there is sufficient eligible field data.
- Review the crawler-policy options in the GEO/AEO strategy. Approve any new training policy separately.

No push, deployment, promotion, external account changes, or search submissions are part of this local handoff.
