import type { ProjectItem } from '@/types/portfolio';

/**
 * Centralized project catalog. Project numbers are derived from array position.
 * Descriptions include only owner-confirmed implementations and product scope.
 */
export const projectsData: readonly ProjectItem[] = [
  {
    id: 'keinote',
    slug: 'keinote',
    name: 'Keinote',
    category: 'Creative Development / Web Application',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A browser-based virtual piano for expressive music playing with keyboard, mouse, and touch input.',
    fullDescription:
      'Keinote makes expressive piano playing accessible directly in the browser. It combines a virtual 88-key piano with responsive input methods and recording tools for a complete, approachable music-playing experience.',
    problem:
      'Dedicated piano hardware and traditional learning tools are not always practical or accessible for quick, expressive playing.',
    solution:
      'Keinote brings a virtual piano to the browser, supporting computer keyboard, mouse, touch, sustain, octave controls, instrument selection, and MIDI-style recording without requiring specialized hardware.',
    highlights: [
      'Virtual 88-key piano',
      'Computer keyboard, mouse, and touch input',
      'Sustain and octave controls',
      'Metronome and instrument switching',
      'MIDI recording, playback, and export',
      'Multiple sampled instruments using Salamander Grand Piano samples',
    ],
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Web Audio API',
      'smplr',
      'Salamander Grand Piano',
    ],
    thumbnail: {
      fallbackSrc: '/images/projects/keinote.png',
      alt: 'Keinote virtual piano interface',
      width: 1901,
      height: 1063,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'keinote-cover',
        asset: {
          fallbackSrc: '/images/projects/keinote.png',
          alt: 'Keinote virtual piano interface',
          width: 1901,
          height: 1063,
          objectFit: 'contain',
        },
        placeholderLabel: 'Keinote — Virtual Piano',
        placeholderRatio: '1901 / 1063',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'tlc-vault',
    slug: 'tlc-vault',
    name: 'TLC Vault',
    category: 'Developer Tool / Product',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A private browser workspace for saving and organizing code across computers, especially shared college laboratories.',
    fullDescription:
      'TLC Vault gives students and developers a browser-based place to save and organize programming code, then access that saved work from another computer without depending on personal Google or GitHub accounts.',
    problem:
      'Developers often need their code on shared or laboratory computers but should not have to sign in to personal Google or GitHub accounts just to retrieve it.',
    solution:
      'TLC Vault provides organized, browser-based code storage accessible across computers, keeping saved programming work available without relying on personal third-party accounts.',
    highlights: [
      'Save and organize programming code',
      'Access saved code from another computer',
      'Browser-based coding workspace',
      'Purpose-built for shared college laboratory environments',
    ],
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Vercel', 'Render'],
    thumbnail: {
      fallbackSrc: '/images/projects/tlc-vault.png',
      alt: 'TLC Vault interface',
      width: 1917,
      height: 907,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'tlc-vault-cover',
        asset: {
          fallbackSrc: '/images/projects/tlc-vault.png',
          alt: 'TLC Vault interface',
          width: 1917,
          height: 907,
          objectFit: 'contain',
        },
        placeholderLabel: 'TLC Vault — Interface Preview',
        placeholderRatio: '1917 / 907',
      },
    ],
    links: {
      live: 'https://vault.thelastcommit.xyz',
      demo: null,
      githubBackend: 'https://github.com/PranavBirla/TLC-Vault-Backend',
      githubFrontend: 'https://github.com/meetpatel1076/TLC-VAULT',
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'gridsift',
    slug: 'gridsift',
    name: 'GridSift',
    category: 'Browser Extension / Developer Tool',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A Chrome extension that detects tables on webpages and exports the data to CSV or Google Sheets.',
    fullDescription:
      'GridSift removes manual copying when working with structured data on the web. It detects tables on webpages and provides direct export options for CSV files and Google Sheets.',
    problem:
      'Copying and cleaning table data manually from webpages is repetitive and easy to disrupt.',
    solution:
      'GridSift detects webpage tables and turns them into usable exports for CSV or Google Sheets in a few simple actions.',
    highlights: [
      'Automatic table detection on webpages',
      'Export detected data to CSV',
      'Export table data directly to Google Sheets',
      'Designed to eliminate repetitive manual copying',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    thumbnail: {
      fallbackSrc: '/images/projects/gridsift.png',
      alt: 'GridSift Chrome extension interface',
      width: 455,
      height: 665,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'gridsift-cover',
        asset: {
          fallbackSrc: '/images/projects/gridsift.png',
          alt: 'GridSift Chrome extension interface',
          width: 455,
          height: 665,
          objectFit: 'contain',
        },
        placeholderLabel: 'GridSift — Extension Preview',
        placeholderRatio: '455 / 665',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore:
        'https://chromewebstore.google.com/detail/pcfcjikmmkhjbhfjfohnmdflaicbahfb',
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'resee',
    slug: 'resee',
    name: 'ReSee',
    category: 'Browser Extension / Productivity',
    status: 'in-development',
    statusLabel: 'Under Development',
    shortDescription:
      'An under-development browser extension for saving interesting content and revisiting it from the new-tab experience.',
    fullDescription:
      'ReSee is under development as a browser-based way to save interesting online content and return to it later. It is designed around the new-tab experience, with support planned for Instagram posts, Instagram Reels, and blog content.',
    problem:
      'Useful or interesting online content is easy to lose among tabs, feeds, bookmarks, and saved lists.',
    solution:
      'ReSee aims to provide a focused browser experience for keeping saved content accessible and easier to revisit later.',
    highlights: [
      'Save Instagram posts',
      'Save Instagram Reels',
      'Save blog content',
      'Revisit saved content from the browser new-tab experience',
    ],
    technologies: ['TypeScript', 'IndexedDB', 'Dexie'],
    thumbnail: {
      fallbackSrc: '/images/projects/resee.png',
      alt: 'ReSee browser experience preview',
      width: 1917,
      height: 911,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'resee-cover',
        asset: {
          fallbackSrc: '/images/projects/resee.png',
          alt: 'ReSee browser experience preview',
          width: 1917,
          height: 911,
          objectFit: 'contain',
        },
        placeholderLabel: 'ReSee — Development Preview',
        placeholderRatio: '1917 / 911',
      },
    ],
    links: {
      live: null,
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'apoint',
    slug: 'apoint',
    name: 'Apoint',
    category: 'SaaS / Appointment Management',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'An appointment-management SaaS platform that connects professionals with customers for scheduling.',
    fullDescription:
      'Apoint simplifies appointment scheduling for professionals and their customers. It provides a shared management experience for booking appointments and keeping appointment visibility clear.',
    problem:
      'Appointment scheduling can be fragmented across manual messages and disconnected calendars, making availability and management difficult for both professionals and customers.',
    solution:
      'Apoint provides a centralized appointment-management platform where professionals and customers can arrange and manage appointments through one structured SaaS experience.',
    highlights: [
      'Appointment booking',
      'Appointment visibility for professionals and customers',
      'Centralized appointment management',
    ],
    technologies: [
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'JWT',
      'bcrypt',
    ],
    thumbnail: {
      fallbackSrc: '/images/projects/apoint.png',
      alt: 'Apoint appointment product interface',
      width: 1917,
      height: 1075,
      objectFit: 'contain',
    },
    media: [
      {
        kind: 'image',
        id: 'apoint-cover',
        asset: {
          fallbackSrc: '/images/projects/apoint.png',
          alt: 'Apoint appointment product interface',
          width: 1917,
          height: 1075,
          objectFit: 'contain',
        },
        placeholderLabel: 'Apoint — Product Preview',
        placeholderRatio: '1917 / 1075',
      },
    ],
    links: {
      live: 'https://apoint.in',
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
  {
    id: 'tlc-bot',
    slug: 'tlc-bot',
    name: 'TLC Bot',
    category: 'Discord Bot / Community Tool',
    status: 'live',
    statusLabel: 'Live',
    shortDescription:
      'A custom Discord bot built to support communication and community interactions for The Last Commit.',
    fullDescription:
      'TLC Bot is a community-oriented Discord bot developed for The Last Commit. It supports message-based responses and slash commands, including the /progress interaction for community progress updates.',
    problem:
      'Community members need focused, accessible interactions inside The Last Commit Discord server.',
    solution:
      'TLC Bot provides lightweight message and slash-command interactions, with progress-related functionality for the community.',
    highlights: [
      'Message-based responses through messageCreate events',
      'Discord slash commands',
      '/progress command for progress-related interactions',
    ],
    technologies: ['Node.js', 'discord.js'],
    thumbnail: {
      fallbackSrc: '/images/projects/tlc-bot.png',
      alt: 'TLC Bot community interface',
      width: 1192,
      height: 901,
      objectFit: 'cover',
      objectPosition: '50% 100%',
    },
    media: [
      {
        kind: 'image',
        id: 'tlc-bot-cover',
        asset: {
          fallbackSrc: '/images/projects/tlc-bot.png',
          alt: 'TLC Bot community interface',
          width: 1192,
          height: 901,
          objectFit: 'cover',
          objectPosition: '50% 100%',
        },
        placeholderLabel: 'TLC Bot — Community Preview',
        placeholderRatio: '1192 / 901',
      },
    ],
    links: {
      live: 'https://thelastcommitbot-version1.onrender.com/',
      demo: null,
      githubBackend: null,
      githubFrontend: null,
      chromeStore: null,
      external: null,
    },
    featuredInTLC: true,
  },
];

export const getProjectById = (id: string): ProjectItem | undefined =>
  projectsData.find((project) => project.id === id);

export const getProjectBySlug = (slug: string): ProjectItem | undefined =>
  projectsData.find((project) => project.slug === slug);

export const getProjectDisplayNumber = (project: ProjectItem): string => {
  const position = projectsData.findIndex((item) => item.id === project.id);
  return position >= 0 ? String(position + 1).padStart(2, '0') : '01';
};
