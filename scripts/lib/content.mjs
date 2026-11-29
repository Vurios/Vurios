// Everything the pictures say about Kim, in one place. Mirrors the
// portfolio (https://kim-deguzman.vercel.app); keep the two in step.

export const person = {
  name: ["ADRIAN KIM", "P. DE GUZMAN"],
  roles: ["full-stack developer", "mobile developer", "QA tester"],
  place: "LIGAO CITY, ALBAY, PH",
  coords: "13.24°N 123.54°E",
  status: "OPEN TO OPPORTUNITIES",
};

export const links = [
  { id: "portfolio", label: "PORTFOLIO", href: "https://kim-deguzman.vercel.app" },
  { id: "email", label: "EMAIL", href: "mailto:deguzmanadriankim@gmail.com" },
  { id: "linkedin", label: "LINKEDIN", href: "https://www.linkedin.com/in/adrian-kim-de-guzman-2b3683367/" },
  { id: "resume", label: "RESUME", href: "https://kim-deguzman.vercel.app/resume.pdf" },
];

/** Projects, newest first, as they appear on the portfolio. */
export const missions = [
  {
    slug: "pieces-of-home",
    code: "PH",
    name: "Pieces of Home",
    kind: "3D BROWSER GAME · NASA SPACE APPS LEGAZPI 2026",
    line: "A cozy co-op game about the machines people left on the Moon and Mars. Every fact on screen comes from NASA.",
    stack: ["Three.js", "Svelte", "TypeScript", "Cloudflare Workers"],
    award: "GRAND CHAMPION · GLOBAL NOMINEE",
    cta: "PLAY NOW",
    href: "https://piecesofhome.pages.dev",
  },
  {
    slug: "devtayo",
    code: "DT",
    name: "DevTayo",
    kind: "COMMUNITY PLATFORM · TSA, BU POLANGUI",
    line: "Verified BU students show their projects and find teammates through skill-based matching. Led as project lead.",
    stack: ["React", "TypeScript", "Supabase", "PostgreSQL"],
    cta: "VISIT DEVTAYO",
    href: "https://devtayo.tsa-bu.workers.dev",
  },
  {
    slug: "saro",
    code: "SR",
    name: "SARO",
    kind: "CIVIC TECH · LEGAZPI CITY",
    line: "One front door for hazard and emergency reports in Legazpi City, with routing that replaces 20+ municipal hotlines.",
    stack: ["React", "React Native", "Supabase", "Leaflet"],
    award: "3RD PLACE · IBALONG 2026",
    cta: "READ THE SOURCE",
    href: "https://github.com/Vurios/saro",
  },
  {
    slug: "argusph",
    code: "AR",
    name: "ARGUSPH",
    kind: "PUBLIC SAFETY · PNP POLANGUI",
    line: "Crime and incident reporting for a municipal police station: dashboard, responder app and an interactive crime map.",
    stack: ["React Native", "Firebase", "Python", "Cloud Run"],
    cta: "SEE IT ON THE PORTFOLIO",
    href: "https://kim-deguzman.vercel.app/#projects",
  },
  {
    slug: "library",
    code: "LB",
    name: "AI Book Collection System",
    kind: "CAPSTONE · BU POLANGUI",
    line: "Scan a book cover and the catalog fills itself in; ask the collection questions in plain language.",
    stack: ["PHP", "JavaScript", "Firebase", "Gemini Vision"],
    cta: "SEE IT ON THE PORTFOLIO",
    href: "https://kim-deguzman.vercel.app/#projects",
  },
];

/** Embroidered patches, one per honour: top arc, banner, bottom arc. */
export const patches = [
  { top: "NASA SPACE APPS LEGAZPI", banner: "GRAND CHAMPION", bottom: "GLOBAL NOMINEE · 2026", icon: "moon" },
  { top: "IBALONG HACKATHON", banner: "3RD PLACE", bottom: "SARO · LEGAZPI 2026", icon: "volcano" },
  { top: "AI4AI VIBE CODING", banner: "1ST RUNNER-UP", bottom: "SAFETRACK · 2026", icon: "pin" },
  { top: "PRESIDENT'S & DEAN'S", banner: "LISTER", bottom: "SINCE A.Y. 2023", icon: "star" },
];

/** Which tools flew on which mission (from each project's stack). */
export const manifest = [
  { tool: "TypeScript", icon: "typescript", on: ["PH", "DT", "SR"] },
  { tool: "JavaScript", icon: "javascript", on: ["SR", "AR", "LB"] },
  { tool: "React", icon: "react", on: ["DT", "SR"] },
  { tool: "React Native", icon: "react", on: ["SR", "AR"] },
  { tool: "Svelte", icon: "svelte", on: ["PH"] },
  { tool: "Three.js", icon: "threedotjs", on: ["PH"] },
  { tool: "Supabase", icon: "supabase", on: ["DT", "SR"] },
  { tool: "PostgreSQL", icon: "postgresql", on: ["DT", "SR"] },
  { tool: "Firebase", icon: "firebase", on: ["AR", "LB"] },
  { tool: "Cloudflare", icon: "cloudflareworkers", on: ["PH", "DT"] },
  { tool: "Python", icon: "python", on: ["SR", "AR"] },
  { tool: "Google Cloud", icon: "googlecloud", on: ["AR"] },
  { tool: "PHP", icon: "php", on: ["LB"] },
  { tool: "Gemini", icon: "googlegemini", on: ["LB"] },
];

/** Also in the toolbox, from coursework, trainings and internships. */
export const alsoKnown = ["Java", "C#", "C++", "Kotlin", "Next.js", "Node.js", "Flutter", "MySQL", "WordPress", "Figma"];
