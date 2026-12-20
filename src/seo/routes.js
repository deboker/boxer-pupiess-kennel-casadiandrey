import { artworkRecords } from "../data/artworkRecords.js";

export const SITE_URL = "https://casa-di-andrey.com";
export const DEFAULT_IMAGE = "/aria_puppy.webp";
const fullTitle = (title) => title.includes("Casa di Andrey") ? title : `${title} | Casa di Andrey`;

// The authoritative public-page inventory. Artwork metadata derives from the
// same records as the collection, not a second manually maintained slug list.
export const publicRoutes = [
  {"path": "/", "page": "Home", "title": "Casa di Andrey | German Boxer Kennel", "description": "Casa di Andrey is a German Boxer kennel presenting Litter E, available puppy information, Boxer photographs, and contact details."},
  {"path": "/our-boxers", "page": "OurBoxers", "title": "Our Boxers", "description": "Meet the Casa di Andrey Boxers currently presented on the website, including Aria and Elysia Nova."},
  {"path": "/litters", "page": "Litters", "title": "Litters", "description": "Casa di Andrey litter information, current Litter E details, update videos, and puppy links."},
  {"path": "/puppies", "page": "Puppies", "title": "Puppies", "description": "Current Casa di Andrey puppy availability, puppy videos, notes, and reservation contact information."},
  {"path": "/gallery", "page": "Gallery", "title": "Gallery", "description": "A curated gallery of Casa di Andrey Boxer photographs and selected puppy videos."},
  {"path": "/about", "page": "About", "title": "About", "description": "Casa di Andrey kennel story, experience, Boxer breed connection, and philosophy."},
  {"path": "/boxer-art", "page": "BoxerArt", "title": "Boxer Art", "description": "The Casa di Andrey Art Collection presents existing fine-art Boxer artworks created from original Casa di Andrey photographs."},
  {"path": "/contact", "page": "Contact", "title": "Contact", "description": "Contact Casa di Andrey about puppies, future litters, Boxer information, photos, videos, and reservation next steps."},
  {"path": "/privacy-policy", "page": "PrivacyPolicy", "title": "Privacy & Cookie Policy", "description": "Learn how Casa di Andrey handles personal information, cookies, Google Analytics and your privacy preferences."},
  ...artworkRecords.map((artwork) => ({
    path: `/boxer-art/${artwork.slug}`,
    page: "ArtworkDetail",
    title: `${artwork.title} | Boxer Art`,
    description: artwork.shortDescription,
    image: artwork.image,
    imageAlt: artwork.alt,
  })),
].map((route) => ({
  image: DEFAULT_IMAGE,
  imageAlt: "Casa di Andrey Boxer puppy",
  ...route,
  title: fullTitle(route.title),
  canonical: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
  robots: "index, follow",
}));

export const notFoundMetadata = {
  title: fullTitle("Page not found"),
  description: "The requested Casa di Andrey page could not be found.",
  image: DEFAULT_IMAGE,
  imageAlt: "Casa di Andrey Boxer puppy",
  robots: "noindex, follow",
};

// Trailing-slash deep links retain their content; canonicals stay slashless.
export function routeMetadata(pathname) {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return publicRoutes.find((route) => route.path === path) ?? notFoundMetadata;
}

export const legacyRedirects = [{ from: "/home", to: "/" }, { from: "/home/", to: "/" }];
export const htmlFile = (route) => route.path === "/" ? "index.html" : `${route.path.slice(1)}.html`;
