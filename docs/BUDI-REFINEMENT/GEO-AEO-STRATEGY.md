# GEO and AEO Strategy

The public portfolio presents one verified identity, Mohamed Abdallah (BUDI), with an accurate localized frontend role and public professional profiles. The existing About content, projects, services, and contact channels answer common questions in their natural page sections. Important proof remains available in server-rendered HTML. No separate FAQ, hidden text, or synthetic accomplishments were added.

Localized home pages publish linked Schema.org WebSite, ProfilePage, and Person data using stable person and site identifiers. Case studies have their own WebPage, project entity, and breadcrumbs corresponding to visible home-to-case navigation. Support uses WebPage and breadcrumbs. The markup omits fabricated rankings, ratings, launch dates, offers, and institutional credentials. JSON-LD escapes HTML-sensitive characters and is checked by unit and rendered-page tests. [Google ProfilePage guidance](https://developers.google.com/search/docs/appearance/structured-data/profile-page) · [Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)

## Crawl policy

The existing public wildcard access and restrictions for admin, API, and birthday paths are preserved. No new agent-specific training permission was granted.

| Agent or token | Role | Owner decision |
| --- | --- | --- |
| Googlebot / Bingbot | Search indexing | Continue documented public crawling and use verification dashboards |
| OAI-SearchBot | Search and retrieval | Existing wildcard applies. An explicit policy is optional |
| GPTBot | Training-related crawler | Owner can block or limit it separately without also opting out of OAI-SearchBot |
| ChatGPT-User | User-triggered retrieval | User-initiated fetching differs from an automated crawl |
| Google-Extended | Product token for downstream training and certain non-Search grounding | Owner can apply a path-level preference without changing ordinary Google Search inclusion |

Sources: [OpenAI crawler controls](https://developers.openai.com/api/docs/bots) and [Google-Extended documentation](https://developers.google.com/crawling/docs/google-extended).

An `llms.txt` file remains optional and was not added because the sitemap, rendered copy and public case pages contain the maintained source material. Google documents that such a file is not required for its Search generative features. Review actual cited pages and search reports after release where authorized. Crawl access does not guarantee indexing or AI citations. [Google generative AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
