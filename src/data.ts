export const BRAND = {
  name: "Ryan Graphix Designz",
  short: "RGD",
  owner: "Syed Reyyan Abbas Rizvi",
  ownerShort: "Reyyan Abbas",
  email: "reyyanabbas658@gmail.com",
  phone: "+92 323 9548457",
  whatsapp: "https://wa.me/923239548457",
  github: "https://github.com/reyyanking110",
  githubHandle: "reyyanking110",
  instagram: "https://instagram.com/syed_reyyan_abbas110",
  instagramHandle: "syed_reyyan_abbas110",
  roles: ["Vibe Coder", "Designer", "Creator"],
  bio: "Assalam-u-Alaikum! My name is Syed Reyyan Abbas Rizvi, and I am a Professional Vibe Coder, specializing in AI-powered web development, creative automation, and modern digital experiences.",
};

type Project = {
  title: string;
  url: string;
  repositoryUrl?: string;
  domain: string;
  desc: string;
  tags: string[];
  gradient: string;
  screenshot?: string;
};

export const PROJECTS: Project[] = [
  {
    title: "Ryan Game",
    url: "https://ryangame.vercel.app",
    repositoryUrl: "https://github.com/reyyanking110/Ryan-s-Game",
    domain: "ryangame.vercel.app",
    desc: "A Flappy Bird-style game: flap past the pipes with Space or a tap, press P to pause, and press R to restart.",
    tags: ["React", "TypeScript", "Vite"],
    gradient: "from-amber-500 via-orange-500 to-rose-500",
  },
  {
    title: "PMP4Flow",
    url: "https://pmp4flow.vercel.app",
    repositoryUrl: "https://github.com/reyyanking110/Video-prompt-gent",
    domain: "pmp4flow.vercel.app",
    desc: "Turns a spoken or typed idea in Urdu, Roman Urdu, Hindi, or Hinglish into a ready-to-copy English video prompt for Google Flow.",
    tags: ["React", "TypeScript", "Vite"],
    gradient: "from-cyan-500 via-sky-500 to-indigo-600",
  },
  {
    title: "Blink Eye Catcher",
    url: "https://blink-catcher.vercel.app",
    repositoryUrl: "https://github.com/reyyanking110/blink-eye-catcher",
    domain: "blink-catcher.vercel.app",
    desc: "A real-time blink counter and face-analysis dashboard that processes webcam video locally in the browser with MediaPipe Face Landmarker.",
    tags: ["React", "TypeScript", "MediaPipe"],
    gradient: "from-violet-600 via-fuchsia-500 to-pink-500",
  },
];

export const CHANNELS = [
  {
    name: "Factor 700",
    handle: "@Factor700",
    url: "https://youtube.com/@Factor700",
    desc: "Creative content, tech vibes and digital storytelling.",
    color: "from-red-500 to-orange-500",
  },
  {
    name: "Voice of Shahnaz Abidi",
    handle: "@voiceofshahnazabidi",
    url: "https://youtube.com/@voiceofshahnazabidi",
    desc: "Soulful voice, recitations and heartfelt content.",
    color: "from-rose-500 to-fuchsia-600",
  },
  {
    name: "Trendz by Shahnaz",
    handle: "@trendzbyshahnaz",
    url: "https://youtube.com/@trendzbyshahnaz",
    desc: "Trending lifestyle, fashion and everyday inspiration.",
    color: "from-pink-500 to-violet-600",
  },
];
