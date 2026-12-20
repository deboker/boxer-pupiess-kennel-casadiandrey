import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { artworks } from "../data/artworks.js";
import { routeMetadata, SITE_URL } from "../seo/routes.js";

export default function Meta() {
  const { pathname } = useLocation();
  const metadata = routeMetadata(pathname);
  const imagePath = metadata.page === "ArtworkDetail"
    ? artworks.find((artwork) => `/boxer-art/${artwork.slug}` === metadata.path).image
    : metadata.image;
  const image = new URL(imagePath, SITE_URL).href;

  useEffect(() => {
    document.title = metadata.title;
    const names = {
      description: metadata.description,
      robots: metadata.robots,
      "twitter:card": "summary_large_image",
      "twitter:title": metadata.title,
      "twitter:description": metadata.description,
      "twitter:image": image,
      "twitter:image:alt": metadata.imageAlt,
    };
    const properties = {
      "og:title": metadata.title,
      "og:description": metadata.description,
      "og:url": metadata.canonical ?? `${SITE_URL}/404`,
      "og:type": "website",
      "og:site_name": "Casa di Andrey",
      "og:image": image,
      "og:image:alt": metadata.imageAlt,
    };
    for (const [name, content] of Object.entries(names)) setTag("name", name, content);
    for (const [property, content] of Object.entries(properties)) setTag("property", property, content);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!metadata.canonical) canonical?.remove();
    else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = metadata.canonical;
    }
  }, [metadata, image]);

  return null;
}

function setTag(attribute, key, content) {
  let tag = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}
