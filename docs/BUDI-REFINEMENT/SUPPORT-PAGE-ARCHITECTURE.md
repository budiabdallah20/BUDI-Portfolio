# Support Page Architecture

Visitors can open `/en/support` or `/fr/support`. The short `/support` route redirects using the existing language cookie. The homepage keeps a compact `#support` destination so older links still lead to a useful entry point. French and English pages include a locale switch and a return link to the corresponding portfolio.

## Published destinations

The server-side settings read uses the existing public content source. It validates configured email-shaped InstaPay addresses and the approved HTTPS payment-link origin and path. Vodafone and TapTap use a valid Egyptian mobile wallet number only when the corresponding method is enabled. The client receives the public method projection, including approved destinations, provider logos, and statuses. Unconfigured or disabled methods display localized instructions or state without actionable payments. The homepage payload clears the two payment-account fields, and the standalone link is fetched when followed.

The copy button works on approved public payment details. Clipboard success produces a localized status. Clipboard failure leaves the account selectable or the approved provider link available. Provider links use `noopener noreferrer` and open outside the portfolio. The portfolio does not process, observe, or record transfers.

## Counter activation

Each provider card can receive an optional `SupportCounterConfig` through the `counters` prop on `CinematicSupport`. Omitted entries produce no markup. The public route currently provides no entries.

| State | Public behavior if explicitly configured |
| --- | --- |
| `ready` | Shows a localized, verified non-negative safe integer through the existing reduced-motion-aware number component |
| `loading` | Announces a localized loading label and exposes the busy state |
| `unavailable` | Shows a localized unavailable state |
| `disabled` | Shows a localized disabled state |

The owner must supply the metric definition, label translations, authoritative data source, and publication permission before wiring values into the route. The component receives data and does not infer a transfer from copy interactions. Invalid values display as unavailable. The architecture adds no storage, tracking, or payment-processing dependency.

Key code is in `src/app/[lang]/support/page.tsx`, `src/lib/content.ts`, `src/data/support-methods.ts`, `src/components/sections/CinematicSupport.tsx`, and `src/components/sections/SupportCounter.tsx`.
