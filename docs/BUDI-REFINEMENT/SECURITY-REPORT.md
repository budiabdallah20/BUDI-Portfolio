# Security Report

The published dependency audit initially reported one moderate advisory in the production `semver` dependency used by Sharp. A compatible lockfile update moved it from 7.8.5 to 7.8.6, along with patch updates to the existing development copies. The follow-up production npm audit returned zero findings. [GitHub advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6)

## Credential history

Commit `88711e3` contained a key-shaped value under `VAPID_PRIVATE_KEY` in `.env.example`. The current sample uses example text. No credential value is included in this report. Owner action: confirm whether that key was active and whether it was revoked or replaced. Rotate it if its revocation cannot be confirmed, and account for any clients that may need to resubscribe. History rewriting, rotation, and production configuration changes require owner coordination and were outside the local release scope.

The working tree was checked for common credential formats and tracked environment files. The only tracked environment file observed was the example template. This is a scoped check of observable files, not proof about external credentials, every historical blob, or production runtime.

## Controls

- Existing CSP, HSTS, frame restrictions, MIME protection, and Permissions Policy remain centralized in the project’s header builder. The existing inline-script policy supports Next.js and the preserved boot/loading behavior. Restricting it to nonces would require deployment-level evaluation and should be tested separately.
- Project card links use credential-free HTTPS destinations. Missing or unavailable demos remain inert. Dynamic JSON-LD output escapes markup delimiters. Generic public API error logging avoids printing backend exception messages.
- The command interface searches verified local fields without sending typed queries to a remote service. Sharing supplies the production locale URL. Clipboard failure offers a selectable URL and does not report success.
- Support continues to validate published provider destinations and requires no payment credentials. Existing admin authentication and access control stay in place. Robots exclusions are separate from those controls.

To validate deployment, inspect headers on the real HTTPS response, confirm any preview is noindex and retains access controls where necessary, and keep provider and signing secrets in server-only configuration. No production credentials or deployment settings were changed.
