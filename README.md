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
