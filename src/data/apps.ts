export interface AppData {
  slug: string;
  name: string;
  subtitle: string;
  tagline: string;
  icon: string;
  accent: string;
  appStoreUrl: string;
  short: string;
  about: string[];
  features: string[];
  stack: { label: string; value: string }[];
  techChips: string[];
  builtStory: string[];
  highlights?: string[];
  stats?: { label: string; value: string }[];
  previewVideoHls?: string;
  previewVideoMp4?: string;
  previewVideoPoster?: string;
  screenshots: string[];
  meta: {
    version: string;
    released: string;
    updated: string;
    minOS: string;
    size: string;
    genre: string;
    rating?: string;
  };
}

export const apps: AppData[] = [
  {
    slug: 'tabu-ekstra',
    name: 'Tabum Ekstra',
    subtitle: '2027 Kelimeleri',
    tagline: 'A fast, offline word game with the words of 2027, for friends, family, school, and campus groups.',
    icon: '/icons/tabu-ekstra.png',
    accent: '#F23470',
    appStoreUrl: 'https://apps.apple.com/tr/app/tabum-ekstra-2027-kelimeleri/id6757464030',
    short: 'Offline word game for party play, rebranded for 2027. Version 2.0.5, rated 4.5 from 51 reviews in Turkey.',
    about: [
      "Tired of playing with the same old words? Tabum Ekstra puts the newest and most original words of 2027 in your pocket, ready for family, friends, school, campus, or a tent.",
      "It plays free and offline. The cards sharpen quick thinking, stretch vocabulary, and test general knowledge while the rounds stay light and social.",
    ],
    features: [
      'Curated 2027 word cards, refreshed regularly',
      'Offline play for family, friends, school, and campus groups',
      'Turkish, German, and English word lists',
      'Vocabulary, quick thinking, and general knowledge focus',
    ],
    techChips: ['Swift', 'SwiftUI', 'StoreKit 2', 'RevenueCat', 'Google AdMob', 'Firebase', 'Figma', 'iOS 15.6+'],
    stack: [
      { label: 'Language', value: 'Swift' },
      { label: 'UI', value: 'SwiftUI' },
      { label: 'Persistence', value: 'JSON wordlists, UserDefaults' },
      { label: 'Monetization', value: 'Google AdMob with mediation, RevenueCat-managed StoreKit 2 subscriptions' },
      { label: 'Analytics', value: 'Firebase Analytics and Remote Config' },
      { label: 'Design', value: 'Figma' },
      { label: 'Localization', value: 'String Catalogs (TR · DE · EN)' },
      { label: 'Min iOS', value: '15.6' },
    ],
    builtStory: [
      'Built in SwiftUI for iOS 15.6+, Tabum Ekstra ships its word lists as JSON inside the app, so every round works offline. Version 2.0 rebranded the whole game from a new Figma identity: cream, pink, and mint surfaces, sticker-style cards, and a flowing glass onboarding.',
      'The app combines Google AdMob with StoreKit 2 subscriptions managed through RevenueCat. Firebase Remote Config lets decks and settings change without a new build, and 2.0.5 trimmed analytics down to the events the reports actually use.',
    ],
    highlights: [
      '#18 in Card Games (Turkey)',
      'Version 2.0.5, updated November 15, 2026',
      '4.5 App Store rating across 51 reviews (Turkey)',
      'Offline 2027 word game for groups',
    ],
    stats: [
      { label: 'App Store rank - All time high', value: '#8 TR Card Games' },
      { label: 'Rating (TR)', value: '4.5 ★ (51)' },
      { label: 'Released', value: 'Jan 25, 2026' },
    ],
    screenshots: [
      '/screenshots/tabu-ekstra/1.jpg',
      '/screenshots/tabu-ekstra/2.jpg',
      '/screenshots/tabu-ekstra/3.jpg',
      '/screenshots/tabu-ekstra/4.jpg',
      '/screenshots/tabu-ekstra/5.jpg',
      '/screenshots/tabu-ekstra/6.jpg',
    ],
    meta: {
      version: '2.0.5',
      released: '2026-01-25',
      updated: '2026-11-15',
      minOS: 'iOS 15.6+',
      size: '47 MB',
      genre: 'Card · Word',
      rating: '4.5 / 5 (51 reviews, Turkey)',
    },
  },
  {
    slug: 'holy-shift',
    name: 'Holy Shift',
    subtitle: 'Cyber Reflex Game',
    tagline: 'A high-speed cyberpunk reflex game with neon visuals.',
    icon: '/icons/holy-shift.png',
    accent: '#ff10b4',
    appStoreUrl: 'https://apps.apple.com/app/holy-shift-cyber-reflex-game/id6755365901',
    short: 'High-intensity arcade reflex game with a cyberpunk visual identity.',
    about: [
      "Can you survive the shift? Holy Shift is a high-speed, cyberpunk reflex game that tests your focus and reaction time.",
      "The rules are simple: tap to shift your color, match incoming orbs, survive as long as you can. But don't get comfortable — the system is unstable.",
    ],
    features: [
      'RIFT anomaly: survive sudden high-speed chaos bursts',
      'SHIELD & STRIKE: charge your multiplier under pressure',
      'Hyper-casual addiction loop — easy to learn, hard to master',
      'Cyberpunk aesthetic with neon visuals and glitch effects',
      'Customization: 6+ unlockable skins via in-game sparks',
      'High-score chaser against yourself and friends',
    ],
    techChips: ['Unity 2022 LTS', 'C#', 'Custom Shaders', 'Unity Ads', 'Google AdMob', 'Firebase', 'iOS 15.6+'],
    stack: [
      { label: 'Engine', value: 'Unity 2022 LTS' },
      { label: 'Language', value: 'C#' },
      { label: 'Visuals', value: 'Custom shaders, post-processing, glitch effects' },
      { label: 'Economy', value: 'In-game sparks currency, shop, skin unlocks' },
      { label: 'Monetization', value: 'Unity Ads + Google AdMob' },
      { label: 'Analytics', value: 'Google Analytics for Firebase' },
      { label: 'Min iOS', value: '15.6' },
    ],
    builtStory: [
      "A reflex arcade built in Unity 2022 LTS with C#. The visual identity — neon cyberpunk plus aggressive glitch effects — is driven by custom URP shaders and a post-processing chain. The core loop uses deterministic spawn timing so high scores are comparable across runs.",
      "Each-run difficulty is modulated by 'anomaly' events: RIFT bursts speed the spawn rate temporarily, while SHIELD/STRIKE windows let players bank multipliers under pressure. Players earn 'sparks' to unlock 6+ skins from an in-game shop. Monetization is Unity Ads + AdMob interstitials.",
      "All coding was done by me, and the visual assets were created in Procreate with help from AI tools. This project taught me a lot about hyper-casual mechanics and the process of fully developing a game, from the initial idea all the way to the App Store.",
    ],
    highlights: [
      '5 / 5 average rating',
    ],
    stats: [
      { label: 'Rating', value: '5.0 ★' },
      { label: 'Unlockables', value: '6+ skins' },
    ],
    previewVideoHls: 'https://apptrailers.itunes.apple.com/itunes-assets/PurpleVideo211/v4/8d/6a/16/8d6a16e9-f7b4-0bc0-4c12-bc12757bb91b/P1241418578_default.m3u8',
    previewVideoMp4: 'https://apptrailers.itunes.apple.com/itunes-assets/PurpleVideo221/v4/81/6e/a6/816ea641-e577-8ab9-cb0b-9e09f09611b2/P1241418578_Anull_video_gr240_sdr_520x1128-.mp4',
    previewVideoPoster: '/screenshots/holy-shift/1.jpg',
    screenshots: [
      '/screenshots/holy-shift/1.jpg',
      '/screenshots/holy-shift/2.jpg',
      '/screenshots/holy-shift/3.jpg',
      '/screenshots/holy-shift/4.jpg',
    ],
    meta: {
      version: '2.5.1',
      released: '2025-12-04',
      updated: '2026-09-09',
      minOS: 'iOS 15.6+',
      size: '140 MB',
      genre: 'Arcade · Reflex',
      rating: '5.0 / 5',
    },
  },
];

export function findApp(slug: string): AppData | undefined {
  return apps.find((a) => a.slug === slug);
}
