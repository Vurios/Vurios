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
    story: ["Dad left letters he never sent.", "So you deliver them to real NASA machines.", "Every fact comes from NASA."],
    scene: "Comic: a father's unposted letters lie on his desk under the Moon while Kuro the cat looks on; the game; a kid in a space suit hands a letter to the mirrors Apollo left on the Moon, and a laser answers from them to Earth.",
    colour: { night: "#ff9c5a", day: "#c9571a" },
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
    story: ["A big idea, but nobody to build it with.", "DevTayo finds teammates by skill.", "Team found. Time to build."],
    scene: "Comic: a student sits alone with a big idea and empty chairs; the app; four students jump for joy and shout Tara, which means let us go.",
    colour: { night: "#c79bff", day: "#7d45c9" },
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
    story: ["A flood! Which hotline do I call?", "One report goes to the right office.", "Help is on the way."],
    scene: "Comic: someone on a roof in a flood, surrounded by ringing phones; the app; a rescue boat brings them home with Kuro aboard and a green check overhead.",
    colour: { night: "#62c8ff", day: "#1f7fb5" },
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
    story: ["Reports keep coming in, all night.", "Now each one is on a live map.", "And on a responder's phone."],
    scene: "Comic: Kuro in a police cap between two growing piles of reports; the app; a patrol car drives through the night with the report on a phone.",
    colour: { night: "#ffd23a", day: "#a87900" },
    cta: "SEE THE PROJECT",
    href: "https://kim-deguzman.vercel.app/#projects",
  },
  {
    slug: "library",
    name: "AI Book Collection System",
    kind: "CAPSTONE · BICOL UNIVERSITY",
    line: "Scan a book cover and the catalog fills itself in; ask the collection questions in plain language.",
    stack: [
      { name: "PHP", icon: "php" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Firebase", icon: "firebase" },
      { name: "Gemini Vision", icon: "googlegemini" },
    ],
    story: ["So many books to type in.", "Snap a cover. AI fills in the details.", "Need one? Just ask."],
    scene: "Comic: a tired librarian under a mountain of books; the app; tidy shelves with Kuro asleep on top, and a question answered with the right book.",
    colour: { night: "#5ed6a6", day: "#1a8a5e" },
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

/**
 * The tech stack, as the rows of a keyboard. The last key in a row is the
 * wide one, so give it the longest name. `space` is the row with the space bar.
 */
export const keyboard = {
  rows: [
    {
      title: "LANGUAGES",
      keys: [
        { name: "Python", icon: "python" },
        { name: "PHP", icon: "php" },
        { name: "Java", icon: "java" },
        { name: "Kotlin", icon: "kotlin" },
        { name: "C#", icon: "dotnet" },
        { name: "C++", icon: "cplusplus" },
        { name: "JavaScript", icon: "javascript" },
        { name: "TypeScript", icon: "typescript" },
      ],
    },
    {
      title: "WEB & MOBILE",
      keys: [
        { name: "React", icon: "react" },
        { name: "Svelte", icon: "svelte" },
        { name: "Next.js", icon: "nextdotjs" },
        { name: "Three.js", icon: "threedotjs" },
        { name: "Flutter", icon: "flutter" },
        { name: "Leaflet", icon: "leaflet" },
        { name: "HTML/CSS", icon: "html5" },
        { name: "React Native", icon: "react" },
      ],
    },
    {
      title: "BACKEND & CLOUD",
      keys: [
        { name: "Supabase", icon: "supabase" },
        { name: "Firebase", icon: "firebase" },
        { name: "PostgreSQL", icon: "postgresql" },
        { name: "MySQL", icon: "mysql" },
        { name: "Node.js", icon: "nodedotjs" },
        { name: "Cloudflare", icon: "cloudflare" },
        { name: "Vercel", icon: "vercel" },
        { name: "Google Cloud", icon: "googlecloud" },
      ],
    },
    {
      title: "TOOLS & AI",
      keys: [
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
  ],
  space: {
    before: [
      { name: "Vite", icon: "vite" },
      { name: "Dart", icon: "dart" },
    ],
    after: [
      { name: "Bootstrap", icon: "bootstrap" },
      { name: "XAMPP", icon: "xampp" },
    ],
  },
};
