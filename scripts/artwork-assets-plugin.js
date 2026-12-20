import { resolve } from "node:path";
import { artworkRecords } from "../src/data/artworkRecords.js";

export const ARTWORK_IMAGES_MODULE = "virtual:casa-artwork-images";

// Generate the same ordinary Vite asset imports formerly maintained by hand.
// Both client and build-time renderer bind only registered artwork images.
// Keep even small artwork file-backed so initial and hydrated social URLs agree.
export default function artworkAssetsPlugin(records = artworkRecords) {
  const id = `\0${ARTWORK_IMAGES_MODULE}`;
  let root;
  return {
    name: "casa-artwork-images",
    configResolved(config) { root = config.root; },
    resolveId(source) { if (source === ARTWORK_IMAGES_MODULE) return id; },
    load(source) {
      if (source !== id) return;
      const images = [...new Set(records.map((record) => record.image))];
      const imports = images.map((image, index) => `import image${index} from ${JSON.stringify(`${resolve(root, "src/assets", image)}?no-inline`)};`);
      const entries = images.map((image, index) => `${JSON.stringify(image)}: image${index}`);
      return `${imports.join("\n")}\nexport default {${entries.join(",")}};`;
    },
  };
}
