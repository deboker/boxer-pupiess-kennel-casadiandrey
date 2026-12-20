import { publicRoutes, legacyRedirects, htmlFile, SITE_URL } from "../src/seo/routes.js";

export const escapeMarkup = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

export function renderHead(metadata, imagePath = metadata.image) {
  const image = new URL(imagePath, SITE_URL).href;
  const meta = (attribute, name, content) => `<meta ${attribute}="${name}" content="${escapeMarkup(content)}" />`;
  return [
    `<title>${escapeMarkup(metadata.title)}</title>`,
    meta("name", "description", metadata.description),
    meta("name", "robots", metadata.robots),
    ...(metadata.canonical ? [`<link rel="canonical" href="${escapeMarkup(metadata.canonical)}" />`] : []),
    ...Object.entries({
      "og:title": metadata.title,
      "og:description": metadata.description,
      "og:url": metadata.canonical ?? `${SITE_URL}/404`,
      "og:type": "website",
      "og:site_name": "Casa di Andrey",
      "og:image": image,
      "og:image:alt": metadata.imageAlt,
    }).map(([key, value]) => meta("property", key, value)),
    ...Object.entries({
      "twitter:card": "summary_large_image",
      "twitter:title": metadata.title,
      "twitter:description": metadata.description,
      "twitter:image": image,
      "twitter:image:alt": metadata.imageAlt,
    }).map(([key, value]) => meta("name", key, value)),
  ].join("\n    ");
}

export function replaceHead(html, metadata, imagePath) {
  const marker = /<!-- seo-head:start -->[\s\S]*?<!-- seo-head:end -->/;
  if (!marker.test(html)) throw new Error("Missing SEO head markers in Vite HTML output");
  return html.replace(marker, () => `<!-- seo-head:start -->\n    ${renderHead(metadata, imagePath)}\n    <!-- seo-head:end -->`);
}

export function renderSitemap() {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + publicRoutes.map((route) => `  <url><loc>${escapeMarkup(route.canonical)}</loc></url>`).join("\n")
    + "\n</urlset>\n";
}

// No wildcard 200: only intended public pages receive an app shell.
// The final non-forced rule lets real media/static files shadow the 404.
export function routingRules() {
  return [
    ...legacyRedirects.map(({ from, to }) => ({ from, to, status: 301, force: true })),
    ...publicRoutes.map((route) => ({ from: `/${htmlFile(route)}`, to: route.path, status: 301, force: true })),
    ...publicRoutes.flatMap((route) => [route.path, ...(route.path === "/" ? [] : [`${route.path}/`])]
      .map((from) => ({ from, to: `/${htmlFile(route)}`, status: 200, force: false }))),
    { from: "/404", to: "/404.html", status: 404, force: true },
    { from: "/404.html", to: "/404.html", status: 404, force: true },
    { from: "/*", to: "/404.html", status: 404, force: false },
  ];
}

export function renderRedirects() {
  return "# Generated from src/seo/routes.js by the SEO build plugin.\n"
    + routingRules().map(({ from, to, status, force }) => `${from} ${to} ${status}${force ? "!" : ""}`).join("\n") + "\n";
}
