/**
 * Single source of truth for public brand and project data.
 *
 * Only link handles that have been verified live belong here.
 * `src/data.test.ts` guards the shape of this data and checks that
 * every referenced preview image exists under `public/`.
 */
export const BRAND = {
  name: "Reyyan Graphix Designz",
  owner: "Syed Reyyan Abbas Rizvi",
  email: "reyyanabbas658@gmail.com",
  phone: "+92 323 9548457",
  whatsapp: "https://wa.me/923239548457",
  github: "https://github.com/reyyanking110",
  githubHandle: "reyyanking110",
  instagram: "https://instagram.com/syed_reyyan_abbas110",
  instagramHandle: "syed_reyyan_abbas110",
} as const;

export interface Project {
  title: string;
  url: string;
  repo: string;
  desc: string;
  category: string;
  /** Full-size preview image (also the largest `srcset` candidate). */
  image: string;
  /** Intrinsic dimensions of `image`, used to reserve layout space. */
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
}

export const PROJECTS: Project[] = [
  {
    title: "Flappy Club",
    url: "https://ryangame.vercel.app",
    repo: "https://github.com/reyyanking110/Ryan-s-Game",
    desc: "A browser-based Flappy Bird game with keyboard and touch controls, local high scores and a playful retro-inspired interface.",
    category: "BROWSER GAME",
    image: "/previews/flappy.webp",
    imageWidth: 1300,
    imageHeight: 893,
    imageAlt: "Flappy Club game screen with a yellow bird and local high scores",
  },
  {
    title: "Flow Prompt Assistant",
    url: "https://pmp4flow.vercel.app",
    repo: "https://github.com/reyyanking110/Video-prompt-gent",
    desc: "A tool for turning spoken or written video ideas into ready-to-use prompts for Google Flow, with Urdu, Hindi and Hinglish input.",
    category: "CREATOR TOOL",
    image: "/previews/flow.webp",
    imageWidth: 1300,
    imageHeight: 893,
    imageAlt: "Flow Prompt Assistant's Urdu and Roman Urdu video idea input",
  },
  {
    title: "BlinkLens",
    url: "https://blink-catcher.vercel.app",
    repo: "https://github.com/reyyanking110/blink-eye-catcher",
    desc: "A real-time browser tool that tracks eye blinks, head pose and facial expressions using a device's camera and MediaPipe.",
    category: "COMPUTER VISION",
    image: "/previews/blink.webp",
    imageWidth: 1300,
    imageHeight: 893,
    imageAlt: "BlinkLens interface showing inactive camera, blink count and expression metrics",
  },
  {
    title: "Reyyan Graphix Designz",
    url: "https://ryangraphix.vercel.app",
    repo: "https://github.com/reyyanking110/Ryan-s-Portfolio",
    desc: "My own portfolio, bringing development projects, services and contact information together in one place.",
    category: "PERSONAL PORTFOLIO",
    image: "/previews/portfolio.webp",
    imageWidth: 1297,
    imageHeight: 900,
    imageAlt: "The redesigned Reyyan Graphix portfolio homepage with its clean layout",
  },
];

export interface Channel {
  name: string;
  handle: string;
  url: string;
  desc: string;
}

/**
 * Verified-live channels only. Two previously listed channel URLs
 * returned 404 and were removed; re-add them here only once their
 * correct handles are confirmed.
 */
export const CHANNELS: Channel[] = [
  {
    name: "Voice of Shahnaz Abidi",
    handle: "@voiceofshahnazabidi",
    url: "https://youtube.com/@voiceofshahnazabidi",
    desc: "Alongside web projects, I work on content, thumbnails and channel branding for soulful recitations and heartfelt content.",
  },
];
