# k4zy.com

Hono JSX and hono/ssg generate static HTML from local Markdown. Only
`dist/` is published. No application server or hydration is required.

## Development

Use Node.js 22.14+ and npm with dev dependencies installed.

```sh
npm ci
npm run typecheck
npm run build
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID='' npm run dev
```

The last command rebuilds once and serves dist at http://127.0.0.1:3000
with analytics disabled. Restart after edits. The local server approximates
clean URLs and 404s. Check redirects and HTTP status codes on Vercel Preview.

Run `npm run today` to create `content/YYYY-MM-DD/index.md`. Keep title,
quoted YYYYMMDD date and a tags array in front matter. Only commit trusted
Markdown. Raw HTML, including embed scripts, is intentionally preserved.

## Build settings

The build reads `.env` and then `.env.local` when present. Shell or hosting
variables take precedence over both files. All values below are public.

- NEXT_PUBLIC_TITLE supplies the Open Graph site title.
- NEXT_PUBLIC_DESCRIPTION supplies the default description.
- NEXT_PUBLIC_APP_ROOT_URL is the absolute production origin for canonical and OG URLs, including on previews.
- NEXT_PUBLIC_GOOGLE_ANALYTICS_ID is optional. Leave empty to omit analytics.

vercel.json selects Other, installs build dependencies and publishes dist.
Article URLs omit .html and trailing slashes. On Vercel, unknown paths
returned the home page with HTTP 200 even with dist/404.html present.
The [routes](https://vercel.com/docs/project-configuration/vercel-json#routes)
check the filesystem first, then serve /404 (404.html under cleanUrls)
with an explicit HTTP 404 for misses.

Keep the existing Git integration, project,
branch and Deploy Hook. A rebuild reads only committed posts from the
selected revision. Verify Dashboard overrides, environment, Git connection
and Hook source before rollout.

The same dist can be hosted on Cloudflare Pages with extensionless HTML
and a root 404.html. Reconfigure build variables and triggers when moving.

## Cloudflare preview (Workers Static Assets)

Keep Vercel and its hooks unchanged. Use a POSIX shell and run
`npm run build:cloudflare` before `npm run wrangler -- dev --local --ip 127.0.0.1`.
The two builds replace the same dist directory. Never publish ordinary
`npm run build` output to Workers. It lacks the preview safeguards and 308s.
Wrangler is fetched on demand at a fixed version, outside the site dependencies.

### First publication (requires separate approval)

1. After reviewing the Vercel production impact and merging separately, open
   Workers & Pages → Create application → Import a repository (GitHub).
   Select only `k4zy/k4zy.com`, branch `master`, root `.` (repository root),
   Worker name `k4zy-com`. Verify the account and workers.dev subdomain.
   Use the committed configuration without framework generation, routes or domains.
2. In [Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
   set the following for both production and trusted preview branches.
   Use [Node](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)
   `NODE_VERSION=26.7.0` with bundled npm (tested with 11.19.0, verify logs).
   Set `SKIP_DEPENDENCY_INSTALL=1` so the build installs exactly once.
   Check public `NEXT_PUBLIC_TITLE` and `NEXT_PUBLIC_DESCRIPTION` against the
   site settings. The build forces `NEXT_PUBLIC_APP_ROOT_URL=https://www.k4zy.com`
   and empty `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` even with dotenv files.

   | Field | Command |
   | --- | --- |
   | Build | `npm ci --include=dev && npm run build:cloudflare` |
   | Deploy (master) | `npm run wrangler -- deploy` |
   | Preview (trusted branches only) | `npm run wrangler -- preview` |

3. Inspect the build API token before clicking **Deploy**. Automatic permissions
   can include KV, R2 and zone routes edits. If excessive, stop. Consider
   creating the Worker separately with approval, then connecting Git under
   Settings → Builds with a token scoped to that Worker's Editor role
   if supported. Verify preview permissions separately. Leave untrusted
   branch builds disabled.
4. Only after approval click **Deploy**. This can make master public immediately.
   Both workers.dev and branch previews omit GA and send noindex. This does
   not restrict access. Check headers, canonical and OG URLs, article redirects
   with queries and real 404s on both hosts. Keep Vercel live. DNS, www cutover,
   indexing, host-restricted GA and R2 each require a separate decision.
