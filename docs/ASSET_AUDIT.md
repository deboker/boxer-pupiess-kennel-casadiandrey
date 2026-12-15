# Casa di Andrey Asset Audit

Generated during Phase 1 cleanup and updated during the dependency and media
security review. No original assets were deleted.

## Production media update

The videos remain in `src/assets/` to avoid adding a second duplicate copy of
every MP4. Components avoid background autoplay and use `preload="metadata"` or
`preload="none"` so media loading remains controlled.

All MP4 assets were validated as H.264/YUV420p with AAC audio where present and
rewritten with the MP4 index at the beginning of the file (`faststart`). Clips
above 3.5 Mbps were transcoded to a production-oriented H.264 stream capped at
approximately 2.5 Mbps. The final tracked set was reduced from approximately
383 MB to 180 MB and passed frame-by-frame decode validation.

## Video assets

| Asset | Size | Current use |
| --- | ---: | --- |
| `src/assets/aurora_7weeks.mp4` | 3.0M | `sevenWeekPuppies` data, Eos Aurora card |
| `src/assets/titian_7weeks.mp4` | 3.8M | `sevenWeekPuppies` data, Eros Titan 7-week card |
| `src/assets/egon_7weeks.mp4` | 4.4M | `sevenWeekPuppies` data, Egon Imperius card |
| `src/assets/nova_7weeks.mp4` | 5.1M | `sevenWeekPuppies` data, Elysia Nova card |
| `src/assets/magnus_7weeks.mp4` | 5.3M | `sevenWeekPuppies` data, Eros Magnus card |
| `src/assets/tito-teath-9-months.mp4` | 5.1M | Eros Titan gallery update dated 9 December 2026 |
| `src/assets/titan_8weeks.mp4` | 6.1M | `eightWeekPuppies` data, Eros Titan 8-week card |
| `src/assets/video_3.mp4` | 7.9M | `litters` data, litter update clip 3 |
| `src/assets/magnus_8weeks.mp4` | 8.4M | `eightWeekPuppies` data, Eros Magnus 8-week card |
| `src/assets/egon_8weeks.mp4` | 8.5M | `eightWeekPuppies` data, Egon Imperius 8-week card |
| `src/assets/video_1.mp4` | 9.0M | `litters` data, litter update clip 1 |
| `src/assets/aurora_8weeks.mp4` | 9.7M | `eightWeekPuppies` data, Eos Aurora 8-week card |
| `src/assets/video_2.mp4` | 11.6M | `litters` data, litter update clip 2 |
| `src/assets/nova_8weeks.mp4` | 11.9M | `eightWeekPuppies` data, Elysia Nova 8-week card |
| `src/assets/aurora_5weeks.mp4` | 1.8M | Probable unused older puppy clip |
| `src/assets/egon_5weeks.mp4` | 1.8M | Probable unused older puppy clip |
| `src/assets/magnus_5weeks.mp4` | 1.9M | Probable unused older puppy clip |
| `src/assets/nova_5weeks.mp4` | 1.7M | Probable unused older puppy clip |
| `src/assets/titan_5weeks.mp4` | 1.8M | Probable unused older puppy clip |

## Image and icon assets

| Asset | Size | Current use |
| --- | ---: | --- |
| `src/assets/CASADIANDREY-logo.svg` | 124K | Header logo in light mode |
| `src/assets/CASADIANDREYWHITE-logo.svg` | 76K | Header logo in dark mode and Loader |
| `src/assets/aria-vlajko-meet-new.webp` | 376K | Meeting section hero image, puppy video poster, CSS placeholder background |
| `src/assets/arrow-up.svg` | 4.0K | Back-to-top button |
| `src/assets/lottieflow-social-networks-15-3-000000-easey.json` | 20K | Facebook animation |
| `src/assets/lottieflow-social-networks-15-5-000000-easey.json` | 36K | Instagram animation |
| `src/assets/favicon.ico` | 16K | `index.html` favicon |
| `src/assets/favicon-32x32.png` | 4.0K | `index.html` favicon |
| `src/assets/favicon-16x16.png` | 4.0K | `index.html` favicon |
| `src/assets/apple-touch-icon.png` | 16K | `index.html` Apple touch icon |
| `public/android-chrome-192x192.png` | 16K | `site.webmanifest` icon |
| `public/android-chrome-512x512.png` | 36K | `site.webmanifest` icon |
| `public/aria_puppy.webp` | 472K | Open Graph/Twitter/social image URL target |
| `public/social-card.webp` | 472K | Probable unused duplicate social image |
| `src/assets/CASA DI ANDREY png.png` | 100K | Probable unused logo/image |
| `src/assets/Logo.png` | 92K | Probable unused logo/image |
| `src/assets/React-icon.svg` | 116K | Probable unused starter/template asset |
| `src/assets/aria&xxx.jpg` | 220K | Probable unused dog photo |
| `src/assets/aria-vlajko-meet.webp` | 220K | Probable unused older version of hero image |
| `src/assets/aria_puppy.webp` | 472K | Probable duplicate of `public/aria_puppy.webp`; not imported by current React code |
| `src/assets/aria_vlajko.webp` | 324K | Probable unused dog photo |
| `src/assets/cartier&free.jpg` | 256K | Probable unused dog photo |
| `src/assets/cartier&free.webp` | 1.6M | Probable unused dog photo |
| `src/assets/android-chrome-192x192.png` | 16K | Duplicate of public manifest icon; not needed by manifest path |
| `src/assets/android-chrome-512x512.png` | 36K | Duplicate of public manifest icon; not needed by manifest path |

## Duplicate or near-duplicate candidates

- `public/aria_puppy.webp` and `src/assets/aria_puppy.webp` have the same displayed size and likely duplicate the same social/puppy image.
- `public/social-card.webp` and `public/aria_puppy.webp` have the same displayed size and may duplicate the same social card.
- `src/assets/android-chrome-192x192.png` duplicates `public/android-chrome-192x192.png`.
- `src/assets/android-chrome-512x512.png` duplicates `public/android-chrome-512x512.png`.
- `src/assets/aria-vlajko-meet.webp` appears to be an older/smaller version of `src/assets/aria-vlajko-meet-new.webp`.
- `src/assets/cartier&free.jpg` and `src/assets/cartier&free.webp` are likely alternate formats of the same image.

## Recommendations for a later phase

- Consider moving video delivery to a media CDN if traffic grows; the current
  files are optimized and kept locally for the existing deployment model.
- Confirm whether unused 5-week clips and unused dog photos should become gallery/archive content before deleting anything.
- Keep only one copy of duplicated manifest icons and social images after confirming deployment paths.
- Replace the unused `React-icon.svg` starter asset if confirmed unnecessary.
