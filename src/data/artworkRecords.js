// Asset-neutral artwork records shared by the app and SEO build.
const defaultFormats = [
  "Digital artwork",
  "Fine-art poster",
  "Framed print",
  "Canvas",
];

const defaultSizes = ["20 x 25 cm", "40 x 50 cm", "60 x 75 cm"];

const createArtwork = ({
  id,
  slug,
  title,
  dogName,
  shortDescription,
  description,
  image,
  aspectRatio = "4:5",
  featured = false,
}) => ({
  id,
  slug,
  title,
  dogName,
  collection: "Casa di Andrey Art Collection",
  shortDescription,
  description,
  image,
  alt: `${title}, a Casa di Andrey fine-art Boxer artwork featuring ${dogName}`,
  originalPhotoAvailable: true,
  sourceNote: "Created from an original Casa di Andrey photograph",
  featured,
  status: "preview",
  formats: defaultFormats,
  aspectRatio,
  sizes: defaultSizes,
  digitalPrice: null,
  printPrices: {},
  printFileReady: false,
  availableForSale: false,
});

export const artworkRecords = [
  createArtwork({
    id: "elysia-nova-delicate-gold-necklace",
    slug: "elysia-novas-delicate-gold-necklace",
    title: "Elysia Nova’s Delicate Gold Necklace",
    dogName: "Elysia Nova",
    image: "Elysia Nova’s Delicate Gold Necklace.webp",
    featured: true,
    shortDescription:
      "Elysia Nova stands in a golden courtyard, a delicate gold necklace catching the light against her warm fawn coat.",
    description:
      "A portrait of gentle curiosity and understated elegance. Elysia Nova gazes upward from a timeworn stone courtyard, her expressive dark eyes and white chest framed by a warm fawn coat. A fine gold necklace adds a delicate glimmer, while classical arches, olive foliage, and reflections on the stone create a softly luminous Casa di Andrey artwork.",
  }),
  createArtwork({
    id: "eros-titan-classical-courtyard",
    slug: "eros-titan-in-a-classical-courtyard",
    title: "Eros Titan in a Classical Courtyard",
    dogName: "Eros Titan",
    image: "Eros_Titan_in_a_Classical_Courtyard.webp",
    aspectRatio: "3:4",
    shortDescription:
      "Eros Titan rests beside weathered stone columns, his brindle coat glowing in the courtyard's golden light.",
    description:
      "A portrait of quiet strength and youthful curiosity. Eros Titan sits on sun-warmed stone, framed by classical columns, deep red flowers, and folds of burgundy fabric. Rich amber light brings out the texture of his brindle coat, giving this Casa di Andrey artwork an intimate, timeless atmosphere.",
  }),
  createArtwork({
    id: "eros-titan-regal-canine-classical-terrace",
    slug: "regal-canine-classical-terrace",
    title: "Regal Canine on a Classical Terrace",
    dogName: "Eros Titan",
    image: "Eros_titan_Regal_canine_on_a_classical_terrace.webp",
    shortDescription:
      "A noble fine-art portrait of Eros Titan posed on a classical terrace.",
    description:
      "A refined Eros Titan artwork shaped around classical architecture, warm light, and a calm regal Boxer presence.",
  }),
  createArtwork({
    id: "elysia-nova-noble-presence",
    slug: "the-noble-presence",
    title: "The Noble Presence",
    dogName: "Elysia Nova",
    image: "nova_cda_portret.webp",
    shortDescription:
      "A regal fine-art portrait created from an original photograph of Elysia Nova.",
    description:
      "A study of warmth, dignity, character, and quiet presence, shaped for a refined Casa di Andrey wall-art collection.",
  }),
  createArtwork({
    id: "eros-magnus-eros-titan-elysia-nova-golden-warmth",
    slug: "three-boxer-puppies-in-golden-warmth",
    title: "Three Boxer Puppies in Golden Warmth",
    dogName: "Eros Magnus, Eros Titan, and Elysia Nova",
    image: "eros-magnus-eros-titan-elysia-nova_Three_boxer_puppies_in_golden_warmth.webp",
    shortDescription:
      "A warm fine-art portrait of three Casa di Andrey puppies in soft golden light.",
    description:
      "A gentle Casa di Andrey puppy artwork shaped around warmth, closeness, and the early family character of Eros Magnus, Eros Titan, and Elysia Nova.",
  }),
  createArtwork({
    id: "aria-regal-interior",
    slug: "regal-interior",
    title: "Regal Interior",
    dogName: "Aria",
    image: "aria_digital_art_Regal_brindle_dog_grand_interior.webp",
    shortDescription:
      "A dramatic interior portrait with warm bronze tones and a composed brindle presence.",
    description:
      "Created from an original Aria photograph and reviewed for a consistent Casa di Andrey fine-art style.",
  }),
  createArtwork({
    id: "aria-classical-garden-reverie",
    slug: "classical-garden-reverie",
    title: "Classical Garden Reverie",
    dogName: "Aria",
    image: "Aria_Regal_boxer_in_classical_garden_setting.webp",
    shortDescription:
      "A serene garden portrait framed by classical stone, soft greenery, and Aria's poised brindle character.",
    description:
      "Aria stands with quiet confidence in a romantic classical garden, where warm natural light and timeless architecture create an elegant Casa di Andrey fine-art portrait.",
  }),
  createArtwork({
    id: "daenerys-sunlit-terrace",
    slug: "sunlit-terrace",
    title: "Sunlit Terrace",
    dogName: "Daenerys Khaleesi",
    image: "Daenerys_Khaleesi_Relaxing_on_a_sunlit_terrace.webp",
    shortDescription:
      "A warm terrace artwork with soft light, elegance, and calm family-home atmosphere.",
    description:
      "A gentle Casa di Andrey artwork built around sunlight, relaxed posture, and quiet Boxer expression.",
  }),
  createArtwork({
    id: "adam-d-black-golden-garden-stride",
    slug: "golden-garden-stride",
    title: "Golden Garden Stride",
    dogName: "Adam D Black",
    image: "Adam_D_Black_in_the_Garden.webp",
    aspectRatio: "3:4",
    shortDescription:
      "Adam D Black bounds through a golden garden, his playful spirit framed by stone urns and cascading flowers.",
    description:
      "A moment of joyful motion held in warm afternoon light. Adam D Black sweeps across the grass, his dark coat and white chest luminous against a garden of weathered stone, crimson blossoms, and soft greenery. Classical elegance meets the Boxer's exuberant spirit in a Casa di Andrey portrait alive with freedom, strength, and grace.",
  }),
  createArtwork({
    id: "adam-d-black-noble-guardian",
    slug: "noble-guardian",
    title: "Noble Guardian",
    dogName: "Adam D Black",
    image: "adam_dblack_Noble_guardian.webp",
    shortDescription:
      "A strong guardian portrait with a composed expression and classical atmosphere.",
    description:
      "A confident Adam D Black artwork focused on strength, balance, and the dignified character of the Boxer.",
  }),
  createArtwork({
    id: "adam-d-black-classical-puppy",
    slug: "classical-puppy-portrait",
    title: "Classical Puppy Portrait",
    dogName: "Adam D Black",
    image: "adam_dblack_puppy_classical_setting.webp",
    shortDescription:
      "A tender puppy portrait in a classical setting with warm gallery tones.",
    description:
      "A softer Adam D Black artwork preserving the early puppy expression in a finished Casa di Andrey art style.",
  }),
  createArtwork({
    id: "adam-d-black-blue-eyed-puppy",
    slug: "blue-eyed-puppy-portrait",
    title: "Blue-Eyed Puppy Portrait",
    dogName: "Adam D Black",
    image: "adam_dblack_Sweet_puppy_portrait.webp",
    shortDescription:
      "A delicate puppy portrait inspired by Adam D Black when he was very small.",
    description:
      "A warm and intimate puppy artwork focused on the softness of the early blue-eyed stage.",
  }),
  createArtwork({
    id: "aprillia-regal-classical-portrait",
    slug: "classical-regal-portrait",
    title: "Classical Regal Portrait",
    dogName: "Aprillia Von der Drachenwiese",
    image: "Aprillia_Von_der_Drachenwiese_Regal_boxer_in_classical_portrait_style.webp",
    shortDescription:
      "A dignified classical portrait with rich tones and a timeless gallery feeling.",
    description:
      "A refined Aprillia artwork with a calm, noble pose and a presentation suited for premium wall art.",
  }),
  createArtwork({
    id: "aprillia-classical-garden",
    slug: "classical-garden-portrait",
    title: "Classical Garden Portrait",
    dogName: "Aprillia Von der Drachenwiese",
    image: "Aprillia_Von_der_DrachenwieseBoxer_dog_classical_garden.webp",
    shortDescription:
      "A classical garden artwork with natural light and a calm noble presence.",
    description:
      "A garden-inspired Aprillia portrait prepared as part of the existing Casa di Andrey Art Collection.",
  }),
  createArtwork({
    id: "cartier-vaf-e-pluribus-unum-dramatic-portrait",
    slug: "noble-boxer-dramatic-portrait",
    title: "Noble Boxer in Dramatic Portrait",
    dogName: "Cartier VAF E Pluribus Unum",
    image: "Cartier_VAF_E_PLURIBUS_UNUMNoble_boxer_in_dramatic_portrait.webp",
    shortDescription:
      "A noble Cartier portrait with dramatic lighting and a refined gallery presence.",
    description:
      "A dramatic fine-art Boxer portrait focused on Cartier's strong expression, depth, and classical kennel character.",
  }),
];
