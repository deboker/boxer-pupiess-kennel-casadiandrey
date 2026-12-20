import artworkImages from "virtual:casa-artwork-images";
import { artworkRecords } from "./artworkRecords.js";

export const artworks = artworkRecords.map((artwork) => ({
  ...artwork,
  image: artworkImages[artwork.image],
}));

export const artworkFormats = [
  {
    title: "Digital artwork",
    description:
      "A finished digital file option for personal display. Download delivery will be enabled only when final files and licensing are confirmed.",
  },
  {
    title: "Fine-art poster",
    description:
      "A clean museum-style wall-art format planned for selected existing artworks.",
  },
  {
    title: "Framed print",
    description:
      "A complete presentation option for homes, offices, and kennel-inspired interiors.",
  },
  {
    title: "Canvas",
    description:
      "A textured wall-art option planned for a softer gallery-style presentation.",
  },
];

export const artworkLicenseNotes = [
  "Artwork images are shown for personal viewing and kennel presentation.",
  "Copyright and original image rights remain with Casa di Andrey.",
  "Files may not be resold, redistributed, edited, or used for commercial branding.",
  "No online purchase, download, or checkout is currently available.",
];
