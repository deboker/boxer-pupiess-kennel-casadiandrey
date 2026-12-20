import { realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

function decodeAttribute(value) {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (_, entity) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()];
    return String.fromCodePoint(entity[1].toLowerCase() === "x"
      ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
  });
}

function inside(directory, file) {
  const path = relative(directory, file);
  return path !== "" && path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

// Bundlers return filesystem-style names; encode each URL path segment once.
export function publicAssetUrl(fileName) {
  return `/${fileName.split("/").map(encodeURIComponent).join("/")}`;
}

export function resolvePrerenderAsset(outputDirectory, attribute) {
  const url = decodeAttribute(attribute);
  // Split URL delimiters BEFORE decoding: %23 and %3F can be filename characters.
  const pathname = decodeURIComponent(url.split(/[?#]/, 1)[0]);
  if (!pathname.startsWith("/assets/") || /[\0\\]/.test(pathname)) {
    throw new Error(`Invalid prerender asset URL: ${attribute}`);
  }
  const directory = resolve(outputDirectory, "assets");
  const file = resolve(outputDirectory, `.${pathname}`);
  if (!inside(directory, file)) throw new Error(`Prerender asset escapes assets directory: ${attribute}`);
  return file;
}

export async function validatePrerenderAssets(html, outputDirectory) {
  const attributes = [...html.matchAll(/(?:\s|^)(?:src|href|poster)="([^"]*)"/g)]
    .map((match) => match[1])
    .filter((attribute) => decodeAttribute(attribute).startsWith("/assets/"));
  for (const attribute of new Set(attributes)) {
    const file = resolvePrerenderAsset(outputDirectory, attribute);
    const directory = await realpath(resolve(outputDirectory, "assets"));
    const target = await realpath(file);
    if (!inside(directory, target) || !(await stat(target)).isFile()) {
      throw new Error(`Invalid prerender asset file: ${attribute}`);
    }
  }
}
