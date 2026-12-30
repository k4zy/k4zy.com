import { createOgpImage } from "../libs/createOgpImage.js";

type Metadata = { path: string; title?: string; summary?: string };

export function HeadTemplate({ path, title, summary }: Metadata) {
  const site = process.env.NEXT_PUBLIC_TITLE;
  const description = summary || process.env.NEXT_PUBLIC_DESCRIPTION;
  const root = process.env.NEXT_PUBLIC_APP_ROOT_URL;
  if (!root || !site || !description) throw new Error("Missing public metadata");
  const url = new URL(path, root).href;
  const image = title ? createOgpImage(
    "https://images.microcms-assets.io/assets/a832632f6ab04aacaf7850ca7c7c9e9c/3a72acd0afba4a95b1047434b34274b9/simple_ogp.png",
    title
  ).ogImageUrl : "https://i.imgur.com/Rejg5AN.png";

  return (
    <>
      <title>{title ? `${title} - k4zy.com` : "k4zy no blog"}</title>
      <meta name="robots" content="index, follow" />
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@_k4zy" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title ? `${title} | ${site}` : site} />
      <meta property="og:image" content={image} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="article" />
      <meta property="og:site_name" content="k4zy no blog" />
      <meta property="og:image:width" content="1200px" />
      <meta property="og:image:height" content="630px" />
      <meta property="og:locale" content="ja_JP" />
    </>
  );
}
