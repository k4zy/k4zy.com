import type { Child } from "hono/jsx";
import { raw } from "hono/html";

function Analytics() {
  const id = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  if (!id) return null;
  return (
    <>
      <script defer src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}></script>
      <script id="gtag-init" data-id={id}>{raw(`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', document.currentScript.dataset.id);
      `)}</script>
    </>
  );
}

export function Layout({ head, children }: { head?: Child; children: Child }) {
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width" />
        {head}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/a11y-dark.css" />
        <link rel="stylesheet" href="/globals.css" />
        <Analytics />
      </head>
      <body>
        <header class="page-header">
          <h1 class="title">k4zy no blog</h1>
          <nav>
            <a href="/">Home</a>/
            <a
              href="https://github.com/k4zy"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            /
            <a
              href="https://twitter.com/_k4zy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
            </a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
