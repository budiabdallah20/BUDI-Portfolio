# Performance Report

## Measurement conditions

The Phase 02 production build served as the baseline. The Phase 03 production build used the same loopback Chromium capture script, reduced-motion preference, viewport heights and window of first-screen observation. Each table entry is one lab navigation. Network latency to the configured content host and concurrent local work can affect these samples. They should not be read as a controlled causal benchmark or as field data.

| Viewport | Phase 02 LCP | Final Phase 03 LCP | Phase 02 CLS | Final Phase 03 CLS |
| ---: | ---: | ---: | ---: | ---: |
| 390px | 7.00 s | 4.26 s | 0.00007 | 0.00007 |
| 1440px | 11.26 s | 3.94 s | 0.08968 | 0.00002 |

The observed LCP improved at both widths and remained above the 2.5-second target. CLS met 0.10 at both widths. Earlier Phase 03 samples recorded LCP of 3.70 s at 390px and 5.63 s at 1440px, illustrating run-to-run variation. Chromium reported no overflow, page errors, or axe WCAG A/AA violations at either width. These samples include the public-read deadline and precede the final refresh of the below-the-fold portfolio thumbnail.

Lighthouse 13.8 returned 100/100 for Accessibility, Best Practices, and SEO on the local English home. The separate Performance run failed to record a navigation trace and reported `NO_NAVSTART`, so there is no comparable Lighthouse Performance score. Field INP, field LCP/CLS, low-powered physical-device frame rate, and production hosting performance were unavailable.

## Engineering choices

- The editorial homepage, case pages and sitemap skip two engagement queries that do not contribute to their rendered output. The legacy home retains their prior behavior. The existing owner requirement for fresh live settings is preserved without introducing user-specific caching.
- Public portfolio, Support, and BUDI Now content reads have a three-second request deadline. A stalled content provider can no longer delay these reads across multiple retries before the existing fallbacks take effect. Healthy reads still fetch live data. Administrative reads and writes keep their existing behavior.
- The Command Center reuses the existing dialog helper and renders its search list only while open. It does not add a search library, remote queries, or continuous animation.
- The original hero portrait priority, fixed dimensions and format remain. Project thumbnails and galleries continue using responsive Next images and load screenshots as needed. Existing font subsets and swap behavior are preserved.
- Native navigation, existing reveal cleanup, and reduced-motion handling continue to apply. The project grid uses a consistent reserved media ratio. Existing hashed asset and HTML revalidation behavior was reviewed and preserved.

The intro loader and fresh content requests remain important constraints when measuring production LCP. Re-run repeatable lab profiles and field checks after an approved release before drawing a production performance conclusion.
