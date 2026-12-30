const ayasofyaGallery = [
  {
    src: '/other-projects/ayasofya/cover.webp',
    alt: 'Hagia Sophia: Sacred Wisdom Stone — the hero standing on a platform above flames',
  },
  {
    src: '/other-projects/ayasofya/shot-1.webp',
    alt: 'Hagia Sophia: Sacred Wisdom Stone pixel-art main menu',
  },
  {
    src: '/other-projects/ayasofya/shot-2.webp',
    alt: 'Hagia Sophia: Sacred Wisdom Stone — the hero among platforms in an underground level',
  },
  {
    src: '/other-projects/ayasofya/shot-3.webp',
    alt: 'Hagia Sophia: Sacred Wisdom Stone — the hero descending a fiery underground slope',
  },
];

const ayasofyaItems = [
  { kind: 'image', role: 'lead', image: ayasofyaGallery[0] },
  {
    kind: 'text',
    variant: 'one',
    slot: 'after-photo-one',
    text: 'A game jam experiment set beneath Hagia Sophia: a fast parkour run through imagined Byzantine tunnels. We made it with friends over one intense weekend, and it came second at BGM Game Jam.',
  },
  { kind: 'image', role: 'middle', image: ayasofyaGallery[1] },
  { kind: 'image', role: 'edge', image: ayasofyaGallery[2] },
  {
    kind: 'text',
    variant: 'two',
    slot: 'after-photo-three',
    text: 'I handled the code and level design in Unity. Most of my time went into making movement feel quick, placing obstacles, and shaping a level that could teach itself while you ran. It was messy, fast, and a lot of fun—the kind of project that reminds me why I like making games.',
  },
  { kind: 'image', role: 'tail', image: ayasofyaGallery[3] },
] as const;

const lokalItems = [
  {
    kind: 'image',
    role: 'lead',
    image: {
      src: '/other-projects/lokal/l1.webp',
      alt: 'Lokal App Store visual introducing nearby places and Kadıköy cafes',
    },
  },
  {
    kind: 'text',
    variant: 'one',
    slot: 'lokal-intro',
    text: 'Lokal is an App Store visual system for a friend’s finished iOS app: a calmer way to find places worth stepping into. The screenshots use platinum surfaces, graphite type, and one cobalt signal to make local discovery feel considered rather than crowded.',
  },
  {
    kind: 'image',
    role: 'middle',
    image: {
      src: '/other-projects/lokal/l2.webp',
      alt: 'Lokal App Store visual showing curated places and local trends',
    },
  },
  {
    kind: 'image',
    role: 'edge',
    image: {
      src: '/other-projects/lokal/l3.webp',
      alt: 'Lokal App Store visual showing the Damga Kartı cafe loyalty experience',
    },
  },
  {
    kind: 'text',
    variant: 'two',
    slot: 'lokal-outro',
    text: 'The direction treats every screen like a small city poster: strong words first, useful context second, and enough empty space for the place itself to stay memorable. It was designed in Figma as a compact App Store visual system that can stretch across a full screenshot set.',
  },
  {
    kind: 'image',
    role: 'tail',
    image: {
      src: '/other-projects/lokal/l4.webp',
      alt: 'Lokal App Store visual showing discounts and gift coffee offers',
    },
  },
] as const;

const imposterItems = [
  {
    kind: 'image',
    role: 'lead',
    image: {
      src: '/screenshots/imposter/1.jpg',
      alt: 'Imposter App Store artwork introducing the party deduction game and its hidden role',
    },
  },
  {
    kind: 'text',
    variant: 'one',
    slot: 'imposter-intro',
    text: 'Imposter turns one phone into a whole-room social deduction game. Everyone receives the same secret word except one player, who has to bluff through the clues, read the room, and survive the vote without giving themselves away.',
  },
  {
    kind: 'image',
    role: 'middle',
    image: {
      src: '/screenshots/imposter/2.jpg',
      alt: 'Imposter App Store artwork explaining how players give clues without revealing the secret',
    },
  },
  {
    kind: 'image',
    role: 'edge',
    image: {
      src: '/screenshots/imposter/5.jpg',
      alt: 'Imposter pass-and-play role reveal screen shown inside an iPhone',
    },
  },
  {
    kind: 'text',
    variant: 'two',
    slot: 'imposter-outro',
    text: 'I designed and built the iOS app in SwiftUI around a private pass-and-play ritual. A press-and-hold reveal hides the role as soon as the player lifts their finger, while categories, voting, premium groups, English and Turkish localization, and the full game state stay fast on a single device.',
  },
  {
    kind: 'image',
    role: 'tail',
    image: {
      src: '/screenshots/imposter/3.jpg',
      alt: 'Imposter App Store artwork showing the play-it-cool role screen',
    },
  },
  {
    kind: 'image',
    role: 'tail',
    image: {
      src: '/screenshots/imposter/4.jpg',
      alt: 'Imposter App Store artwork presenting six modes and groups of three to eight players',
    },
  },
] as const;

const preciseClip = (file: string, alt: string) => ({
  kind: 'video' as const,
  role: file === 'head_turn' ? 'turntable' : 'comparison',
  src: `/other-projects/precise-3d/${file}.mp4`,
  poster: `/other-projects/precise-3d/${file}.jpg`,
  alt,
});

const preciseItems = [
  preciseClip('head_turn', 'The first and final versions of the same head rotating side by side'),
  {
    kind: 'text',
    variant: 'one',
    slot: 'precise-modelling',
    text: 'Precise 3D guides AI agents through character modeling in Blender. Measurements from reference drawings establish the proportions of the model. Side-by-side comparisons from multiple angles help preserve the character’s distinctive features.',
  },
  preciseClip('stop_turn', 'Three versions of a character turning in front of a bench in Unity'),
  {
    kind: 'text',
    variant: 'two',
    slot: 'precise-animation',
    text: 'In Unity, Precise 3D uses body poses and foot positions to find where animation clips align. Adapting each transition to the character’s proportions reduces foot sliding and abrupt changes in motion.',
  },
  preciseClip('sit_down_2', 'A seated character sliding forward in the first test and staying in place in the final one'),
] as const;

export const otherProjects = [
  {
    id: 'imposter',
    title: 'Imposter',
    indexLabel: 'Imposter',
    indexMeta: 'iOS party game\u00a0· product & development',
    galleryItems: imposterItems,
    canvas: '#17090a',
    ink: '#f4e3c2',
    frame: '#c89a52',
    link: null,
    linkLabel: 'iOS party game, 2026 · no longer on the App Store',
  },
  {
    id: 'lokal',
    title: 'Lokal',
    indexLabel: 'Lokal',
    indexMeta: 'App Store visuals\u00a0· product design',
    galleryItems: lokalItems,
    canvas: '#111820',
    ink: '#e8e9e5',
    frame: '#9eb4ff',
    link: null,
    linkLabel: 'App Store visual direction',
  },
  {
    id: 'ayasofya',
    title: 'Hagia Sophia: Sacred Wisdom Stone',
    indexLabel: 'Hagia Sophia',
    indexMeta: 'Sacred Wisdom Stone\u00a0· jam game',
    galleryItems: ayasofyaItems,
    canvas: '#0b0f1c',
    ink: '#f2d7a6',
    frame: '#ed46d5',
    link: 'https://edizy.itch.io/ayasofya-kutsal-bilgelik-tasi',
    linkLabel: 'Play on itch.io ↗',
  },
  {
    id: 'precise-3d',
    title: 'Precise 3D',
    indexLabel: 'Precise 3D',
    indexMeta: 'Agent skill · Blender & Unity',
    galleryItems: preciseItems,
    canvas: '#192625',
    ink: '#f6f3ea',
    frame: '#c4d9bb',
    link: 'https://github.com/Edyx0/precise-3d',
    linkLabel: 'View on GitHub ↗',
  },
] as const;
