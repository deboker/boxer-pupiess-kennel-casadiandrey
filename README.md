
# Casa di Andrey – Boxer Kennel Website

A custom, responsive multi-page website developed for Casa di Andrey, a European Boxer kennel.

The project combines modern frontend development, elegant visual design and structured content presentation.

**[Visit Live Website](https://casa-di-andrey.com/)**

<img width="3790" height="1930" alt="SCR-20261126-pokx" src="https://github.com/user-attachments/assets/3d26fd1d-190c-46b8-88d4-07612b73bf2f" />


## Project Overview

Casa di Andrey is a dedicated kennel website designed to present Boxer dogs, breeding information, photography and kennel-related content.

The website focuses on a distinctive visual identity, intuitive navigation and a professional online presence.

## Key Features

- Custom multi-page website
- Responsive design for desktop, tablet and mobile devices
- Boxer dog profiles
- Puppy presentation
- Photography and visual content
- Custom user interface
- Brand-focused visual design
- Web manifest configuration

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development and build tooling |
| JavaScript | Application logic |
| CSS | Custom styling and responsive design |
| HTML5 | Website structure |
| ESLint | Code quality |
| PostCSS | CSS processing |
| Git & GitHub | Version control |
| Netlify | Deployment and hosting |

## Development Focus

- Component-based frontend architecture
- Custom website development
- Responsive layouts
- Reusable React components
- Visual consistency
- User experience
- Website maintenance and continuous improvements

## Local Development

Clone the repository:

```bash
git clone https://github.com/deboker/boxer-pupiess-kennel-casadiandrey.git
```

Navigate to the project directory:

```bash
cd boxer-pupiess-kennel-casadiandrey
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Project Status

Live website under continuous maintenance and development.

## Developer

**Andrej Andrasik**

Frontend Developer | React | Next.js | JavaScript | WordPress

- [Portfolio](https://portfolio-andrey-new.netlify.app/)
- [GitHub](https://github.com/deboker)
- [Live Website](https://casa-di-andrey.com/)

## Build-time content rendering

`npm run build` builds the Vite client, generates route-specific SEO heads and
routing from `src/seo/routes.js`, then renders every public page in that inventory and a shared
404 using the existing React components. A temporary Vite server bundle is used
only during the build and is removed; Netlify still publishes static `dist`.
The client hydrates that HTML and retains React Router navigation. Development
uses ordinary client rendering. `npm run build:prototype` renders only home,
contact, one artwork and the 404 for isolated architecture checks.

Consent starts unset on both server and hydration; guarded browser storage is
restored afterward. Analytics remains disabled until explicit acceptance.
The hidden Netlify detection form remains outside the rendered root so host
post-processing cannot change hydrated markup. The interactive form retains its
form-name field, honeypot, AJAX submission and validation without detection
attributes. Metadata generation, sitemap and routing remain independent too.

Dog ages use one serialized build-wide calendar day for matching initial markup,
then refresh to the visitor's local date after hydration, on focus/visibility
changes and during long visits. Static/no-JavaScript ages remain a build snapshot:
rebuild/redeploy after content/data changes and age boundaries to keep them fresh.
No build process can update an already deployed static file without a new build.

After building, run `npm test`, `npm run test:seo`, `npm run test:a11y` and
`npm run test:prerender`. The original SEO tests retain their cases and metadata,
routing, media and form checks; empty-root assertions now require rendered content.
`npm run test:prerender:prototype` selects the prototype hydration/consent checks.
`node scripts/prerender-visual.js before|after` captures isolated desktop/mobile
comparisons in `node_modules/.cache/casa-prerender-visual`. Captures disable CSS
motion and mask time-varying social-icon frames; they do not replace motion tests.
Local preview HTTP checks model the generated rules, not Netlify's deployed edge
or Forms service. Verify both in an approved deployment preview before release.


### Adding artwork

Add the original image to `src/assets` and its content record to
`src/data/artworkRecords.js`. Keep the slug unique and provide the title,
description, image filename and existing record fields. The Vite artwork-image
plugin derives the image bindings for both client rendering and prerendering;
there is no separate image-import map to maintain. The same record automatically
feeds the collection, detail route, metadata/social image, sitemap and build loop.

Asset validation distinguishes HTML escaping, URL encoding and actual filesystem
names. It decodes URL path segments once, strips query/fragment delimiters before
decoding, and checks that every referenced asset is a real file within the assets
directory. Keep originals unchanged; filenames with spaces and Unicode do not
need to be renamed. `npm run build` cleans its output before generating all pages.
Tests derive artwork coverage from the records while independently retaining the
expected base routes, uniqueness checks, metadata, sitemap and asset assertions.

### Consent persistence and failure behavior

Optional analytics is fail-closed. A saved acceptance is restored only when the
primary local-storage key can be changed to a non-acceptance verification value,
read back, restored and verified, and both rejection-marker
stores can be read. An interrupted verification therefore cannot authorize analytics.
A new acceptance must be verified before analytics is enabled;
failed or silently ignored writes keep analytics off and retain the existing
cookie-settings control for retry. No banner layout or styling is changed.

Reject writes `cda-cookie-rejected` in localStorage and sessionStorage, then writes
`rejected` to the existing `cda-cookie-consent` key. Any readable rejection marker
wins over an older acceptance. If the primary write fails, stale acceptance is
removed where deletion is still possible. Only a new verified explicit acceptance
clears the markers. Session storage protects reloads in that tab; local storage
protects later visits/tabs. An unavailable or unreadable rejection store prevents
restoring acceptance, rather than guessing that no rejection exists.

Browser limitations: no client-only implementation can record a withdrawal if all
writes AND deletion fail. While persistence remains uncertain, analytics stays off.
If no rejection trace survives, the tab is lost, and storage later recovers with an
old acceptance still readable/writable, a future document cannot reconstruct that
lost withdrawal. Browser data clearing, separate profiles/devices and independently
running tabs are not durable synchronized consent records; this change does not add
cross-tab messaging or server-side consent storage. Previously started third-party
requests cannot be undone, although rejection disables future analytics and retains
the existing cookie cleanup. No cookie-based workaround or fingerprinting is used.
