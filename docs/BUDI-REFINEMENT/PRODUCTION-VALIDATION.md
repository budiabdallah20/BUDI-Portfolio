# Production validation

**Release hold.** The owner confirmed that the historical VAPID private key has yet to be retired. The release brief makes this a gate before publication. The GitHub production branch, Vercel project, and domain have received no changes from this milestone.

## Existing production

| Check | Observed result |
| --- | --- |
| GitHub repository | `budiabdallah20/BUDI-Portfolio` |
| Production branch | `main` |
| Current remote branch SHA | `fd50ee693272b853ec0fd7219b26f59eb10f4fb5` |
| Vercel project | `mohamedabdallahs-projects/budi-portfolio` |
| Settings | Next.js preset, root directory `.`, Node.js 24.x, GitHub integration on `main` |
| Existing production domain | [budi-portfolio-dev.vercel.app](https://budi-portfolio-dev.vercel.app/) |
| Live HTTPS baseline | `/en` returned 200 with successful TLS certificate validation |
| Current alias and rollback reference | Vercel CLI resolved the domain to READY production deployment `dpl_9yU9HqQZRwZgoCtJYHHTGdnjhch1` |
| Existing immutable deployment | [Vercel deployment](https://budi-portfolio-lh4cqs8r6-mohamedabdallahs-projects.vercel.app/) |
| Alias-to-Git parity | The read-only CLI inspection established the alias target. Its Git SHA was unavailable from that inspection. |
| Final candidate SHA and live verification | Local candidate is saved in Git. Remote SHA and live verification await security clearance and release. |

The Vercel connector required reauthentication. The already-authenticated Vercel CLI supplied read-only project and alias evidence. Before using any rollback destination after key retirement, confirm the deployment does not retain the retired credential in its deployment environment.

## Credential retirement

The historical value labelled `VAPID_PRIVATE_KEY` in the template at commit `88711e3` is a valid P-256 private key. Deriving the public point matched the public key in that same historical commit. The configured local public key differs. That comparison cannot establish that every deployed sender and subscription using the exposed key has been retired.

The owner or credential administrator should replace the key pair in every sender and environment where the exposed pair was used, retire legacy environments that retain it, and retire subscriptions bound to the old public key so affected clients subscribe again with the replacement. Confirm the retirement without sending key material. Any recovery deployment must use the replacement configuration as well.

## Release and webmaster handoff

1. After owner confirmation, verify the private key is server-only, run the release checks on the reviewed tree, and push the reviewed commit through the existing Git workflow. Monitor the Git-triggered production deployment.
2. Confirm the new deployment is READY and the production alias resolves to the deployment for the same Git commit. Check HTTPS, each sitemap route, the icon, the English and French homepages, Support, metadata and social preview URLs. Run Lighthouse on the live candidate. Use the recorded rollback reference only if its environment passes the credential check.
3. If Search Console ownership is unavailable, add the exact HTTPS URL-prefix property for the existing Vercel hostname and complete one of its offered verification methods. Submit `https://budi-portfolio-dev.vercel.app/sitemap.xml` in Sitemaps and inspect `/en` and `/fr`. [Google ownership verification](https://support.google.com/webmasters/answer/9008080) · [Google URL inspection](https://support.google.com/webmasters/answer/12482179)
4. In Bing Webmaster Tools, import the verified Search Console property or add and verify the same HTTPS site. Submit the same sitemap and inspect both home URLs. [Bing site verification](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [Bing sitemap submission](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed)
5. Validate the live Open Graph image and description in LinkedIn, Facebook, WhatsApp and X. Preview caches can outlive a deployment. Platform-specific rendering remains pending the approved release.

Account ownership, sitemap submission, indexing and external previews remain unverified. The current public service is the baseline above. Local checks of the final candidate are recorded in the [release report](FINAL-RELEASE-REPORT.md).
