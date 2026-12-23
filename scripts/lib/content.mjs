// Everything the pictures say about Kim, in one place. Mirrors the
// portfolio (https://kim-deguzman.vercel.app); keep the two in step.

export const person = {
  name: ["ADRIAN KIM", "P. DE GUZMAN"],
  roles: ["full-stack developer", "mobile developer", "QA tester"],
  status: "AVAILABLE FOR FREELANCE & INTERNSHIPS",
};

export const links = [
  { id: "portfolio", label: "PORTFOLIO", href: "https://kim-deguzman.vercel.app" },
  { id: "email", label: "EMAIL", href: "mailto:deguzmanadriankim@gmail.com" },
  { id: "linkedin", label: "LINKEDIN", href: "https://www.linkedin.com/in/adrian-kim-de-guzman/" },
  { id: "resume", label: "RESUME", href: "https://kim-deguzman.vercel.app/resume.pdf" },
];

/** The About card: a general introduction, with the NASA win up front. */
export const about = {
  kicker: "HELLO, I'M KIM",
  meta: "FULL-STACK · MOBILE · QA",
  headline: "I build web and mobile apps, from first sketch to launch day.",
  body:
    "Full-stack and mobile developer, QA tester and IT student. " +
    "I plan, design, build and test the whole product, with AI where it genuinely helps.",
  openTo: ["FREELANCE", "INTERNSHIPS", "COLLABORATIONS"],
  award: {
    title: "GRAND CHAMPION",
    event: "NASA SPACE APPS CHALLENGE",
    where: "LEGAZPI 2026 · PIECES OF HOME",
    chip: "GLOBAL NOMINEE",
  },
};

/** What clients can hire Kim for, each with the projects that prove it. */
export const services = [
  {
    icon: "web",
    title: "WEB APPS",
    line: "Dashboards, portals and reporting systems, from database to screen.",
    seen: "DEVTAYO · PIECES OF HOME",
  },
  {
    icon: "mobile",
    title: "MOBILE APPS",
    line: "Android and cross-platform apps that work out in the field.",
    seen: "ARGUSPH · SARO",
  },
  {
    icon: "ai",
    title: "AI FEATURES",
    line: "Assistants, smart search and photo scanning built into your product.",
    seen: "SARO · BOOK COLLECTION",
  },
  {
    icon: "qa",
    title: "QA & TESTING",
    line: "Test plans and bug hunts, so problems turn up before your users do.",
    seen: "EVERY RELEASE I SHIP",
  },
];

/** Where the "start a project" and "email me" buttons go. */
export const contact = {
  email: "deguzmanadriankim@gmail.com",
  mailto: "mailto:deguzmanadriankim@gmail.com?subject=New%20project%20for%20Kim",
};

/**
 * Projects, newest first, as they appear on the portfolio. The line over the
 * name is the award if there is one, or else the kind.
 */
export const missions = [
  {
    slug: "pieces-of-home",
    name: "Pieces of Home",
    kind: "3D BROWSER GAME",
    line: "A cozy co-op game about the machines people left on the Moon and Mars. Every fact on screen comes from NASA.",
    stack: [
      { name: "Three.js", icon: "threedotjs" },
      { name: "Svelte", icon: "svelte" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Cloudflare", icon: "cloudflare" },
    ],
    scene: "Picture: a laptop on the Moon plays the game while a laser bounces home off the little mirrors, an astronaut waves and Kuro the cat sits by in a helmet.",
    award: "GRAND CHAMPION · NASA SPACE APPS LEGAZPI 2026",
    cta: "PLAY THE GAME",
    href: "https://piecesofhome.pages.dev",
  },
  {
    slug: "devtayo",
    name: "DevTayo",
    kind: "COMMUNITY PLATFORM · BICOL UNIVERSITY",
    line: "Verified Bicol University students show their projects and find teammates through skill-based matching. I led the project.",
    stack: [
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Supabase", icon: "supabase" },
      { name: "PostgreSQL", icon: "postgresql" },
    ],
    scene: "Picture: outdoor movie night on campus, with the app on the big screen; a coder and a designer in the audience find each other.",
    cta: "VISIT DEVTAYO",
    href: "https://devtayo.tsa-bu.workers.dev",
  },
  {
    slug: "saro",
    name: "SARO",
    kind: "CIVIC TECH · LEGAZPI CITY",
    line: "One front door for hazard and emergency reports in Legazpi City, with routing that replaces 20+ municipal hotlines.",
    stack: [
      { name: "React", icon: "react" },
      { name: "React Native", icon: "react" },
      { name: "Supabase", icon: "supabase" },
      { name: "Leaflet", icon: "leaflet" },
    ],
    scene: "Picture: a flood at night; a red pin drops on a house, a rescue boat crosses the water and the pin turns green, with the dispatch portal and the resident app in front.",
    award: "3RD PLACE · IBALONG HACKATHON 2026",
    cta: "VIEW THE CODE",
    href: "https://github.com/Vurios/SARO",
  },
  {
    slug: "argusph",
    name: "ARGUSPH",
    kind: "PUBLIC SAFETY · PNP POLANGUI",
    line: "Crime and incident reporting for a municipal police station: dashboard, responder app and an interactive crime map.",
    stack: [
      { name: "React Native", icon: "react" },
      { name: "Firebase", icon: "firebase" },
      { name: "Python", icon: "python" },
      { name: "Cloud Run", icon: "googlecloud" },
    ],
    scene: "Picture: the station desk at night, with a radar on the wall, a patrol car passing the window, the crime map on the monitor, the responder app on a phone and Kuro in a police cap.",
    cta: "SEE THE PROJECT",
    href: "https://kim-deguzman.vercel.app/#projects",
  },
  {
    slug: "library",
    name: "AI Book Collection System",
    kind: "CAPSTONE · BICOL UNIVERSITY POLANGUI",
    line: "Scan a book cover and the catalog fills itself in; ask the collection questions in plain language.",
    stack: [
      { name: "PHP", icon: "php" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Firebase", icon: "firebase" },
      { name: "Gemini Vision", icon: "googlegemini" },
    ],
    scene: "Picture: a reading room at night, where a book rises, is scanned by a green light and flies to its place on the shelf while Kuro sleeps on a pile of books.",
    cta: "SEE THE PROJECT",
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

/** The tech stack, eight tools to a shelf, the most used first. */
export const shelves = [
  {
    title: ["LANGUAGES"],
    tools: [
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Python", icon: "python" },
      { name: "PHP", icon: "php" },
      { name: "Java", icon: "java" },
      { name: "Kotlin", icon: "kotlin" },
      { name: "C#", icon: "dotnet" },
      { name: "C++", icon: "cplusplus" },
    ],
  },
  {
    title: ["WEB", "& MOBILE"],
    tools: [
      { name: "React", icon: "react" },
      { name: "React Native", icon: "react" },
      { name: "Svelte", icon: "svelte" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "Flutter", icon: "flutter" },
      { name: "Three.js", icon: "threedotjs" },
      { name: "Leaflet", icon: "leaflet" },
      { name: "HTML/CSS", icon: "html5" },
    ],
  },
  {
    title: ["BACKEND", "& CLOUD"],
    tools: [
      { name: "Supabase", icon: "supabase" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Firebase", icon: "firebase" },
      { name: "MySQL", icon: "mysql" },
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Google Cloud", icon: "googlecloud" },
      { name: "Vercel", icon: "vercel" },
      { name: "Cloudflare", icon: "cloudflare" },
    ],
  },
  {
    title: ["TOOLS", "& AI"],
    tools: [
      { name: "GitHub", icon: "github" },
      { name: "Figma", icon: "figma" },
      { name: "Canva", icon: "canva" },
      { name: "WordPress", icon: "wordpress" },
      { name: "Claude", icon: "claude" },
      { name: "Gemini", icon: "googlegemini" },
      { name: "ChatGPT", icon: "chatgpt" },
      { name: "Antigravity", icon: "antigravity" },
    ],
  },
];
