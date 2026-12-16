# Final performance report

## Method

The Phase 03 build and the final-signature candidate ran with `next start` on loopback. Chromium recorded Navigation Timing, Resource Timing, LCP and layout shifts across three separate browser contexts per width and build. The unthrottled samples used reduced motion, a device scale factor of 1, and 390×844 or 1440×900 viewports. The server still used its normal configured content provider. Other local checks and variable upstream timings can affect the sample medians.

| Width | Phase 03 median LCP | Candidate median LCP | Phase 03 median TTFB | Candidate median TTFB | Candidate median CLS |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 390px | 1.29 s | 2.98 s | 0.79 s | 1.00 s | 0.00033 |
| 1440px | 1.75 s | 1.98 s | 0.62 s | 0.59 s | 0.00002 |

The final mobile series exceeded the 2.5-second median LCP target. The final desktop series met it. An earlier signature series returned the opposite result, with 1.60 s on mobile and 2.89 s on desktop. Both final medians were slower than this turn’s Phase 03 baseline. The spread across the series and the varying first-byte times prevent attribution of a causal timing change to the portrait optimization. Both final median CLS values met the 0.10 target. Field INP and other live field data are unavailable. The earlier Phase 03 report recorded different single-run values under its own test conditions.

## Diagnostics and changes

- The LCP element was the hero portrait in every observer run. In the final series, discovery started 36–90 ms after the first byte. In the slowest early candidate desktop samples, the server response consumed over two seconds before the browser could request the image. In the final mobile samples, paint occurred about 270–610 ms after the recorded image load time. The protected loader and entrance precede the visible portrait. The samples do not isolate the loader from decode, rendering or animation.
- The mobile portrait source is a 480px WebP at 23,992 bytes, about 68% smaller than the 74,052-byte original. The browser selected it at 390px and device scale factor 1. Higher-density clients can select the original; the desktop retains it. The hero requests the selected source eagerly at high priority, with fixed intrinsic dimensions.
- Startup audits reviewed live content requests, deferred real-time refresh, command rendering, client bundles, and animation handlers. Smooth scrolling, timed entrance, cleanup and the existing font-swap and cache behavior remain in place. Server requests still provide fresh owner settings and use the Phase 03 fallback deadline. Reducing wait time further would need a measurement-backed decision about that freshness behavior.
- The loader remains unchanged. If stable field or throttled traces later isolate it as the bottleneck, the smallest candidate to test is earlier release after real readiness while preserving its mark, progression and fallback. That experiment requires separate approval under the brief.

## Lighthouse

Lighthouse 13.8 attempted mobile and desktop performance runs. It returned `NO_NAVSTART` in system Chrome 158 and alternate Chromium 156. The saved trace contained resource events and an LCP image candidate, but its navigation-start events had empty document-loader URLs and did not match the candidate’s navigation. The browser-observer results above remain separate from Lighthouse. No Lighthouse Performance score or 95+ result was established.

Separate final Lighthouse category audits recorded **100 Accessibility, 100 Best Practices, and 100 SEO** on English mobile and desktop profiles. These timings and scores precede the final accessible repository-label alignment, which leaves the visible labels unchanged.

Production Lighthouse and field metrics are pending the credential hold and a successful release.
