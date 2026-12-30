export const profile = {
  name: 'Amin Yusuf',
  role: 'Senior Frontend Engineer',
  location: 'Jakarta, Indonesia',
  email: 'si.logoz@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aminyusuf44',
  github: 'https://github.com/silogos',
  intro:
    'I have spent 10 years building web and mobile products across fintech, insurance, e-commerce, and enterprise software.',
  about:
    'I specialize in the React/Next.js and Vue ecosystems, frontend architecture, and performance optimization. I have led teams, mentored developers, and set engineering standards through code review and documentation.',
};

// start and end are YYYY-MM, both inclusive; a role without an end is current.
export const experience = [
  {
    role: 'Technical Lead, Frontend',
    company: 'PT Aegis Ultima Teknologi (Aegislabs)',
    short: 'Aegislabs',
    terms: 'Full-time, hybrid',
    start: '2025-01',
    end: '2026-12',
    points: [
      'Led frontend architecture and development of an AI platform using Next.js and TanStack Query, with a scalable codebase and fast, intuitive interfaces.',
      'Spearheaded the frontend of an enterprise Computerized Maintenance Management System (CMMS) for the distribution industry, comparable in scope to IBM Maximo.',
      'Built interactive MapLibre maps for location-based asset management and other geospatial features.',
      'Set technical direction for the frontend team, defining code quality standards, review process, and workflows.',
      'Drove adoption of AI-assisted tooling in the team’s daily workflow to accelerate development and problem-solving.',
    ],
  },
  {
    role: 'Frontend Developer',
    company: 'Jenius (PT Bank SMBC Indonesia Tbk)',
    short: 'Jenius',
    terms: 'Via CODE.ID, project-based, full-time',
    start: '2024-07',
    end: '2024-12',
    points: [
      'Built features for Bisniskit by Jenius, a React Native app for merchant management and Point-of-Sale (POS) operations.',
      'Developed core business modules including multi-branch management and a digital cashier system, integrating GraphQL APIs with TanStack Query for data fetching and caching.',
      'Implemented QRIS payment processing with real-time audio notifications for successful transactions.',
    ],
  },
  {
    role: 'Web Developer',
    company: 'Astra Otoshop (PT Astra Otoparts Tbk)',
    short: 'Astra Otoshop',
    terms: 'Via Doxadigital, freelance, project-based',
    start: '2024-02',
    end: '2024-07',
    points: [
      'Built the article section of AstraOtoshop.com from scratch in Next.js, including article listing, category filtering, and detail pages with SEO structured data (JSON-LD).',
      'Fixed bugs and stabilized features on the Next.js e-commerce platform for genuine automotive spare parts.',
      'Taught the team how to work with Scrum, which sped up project delivery.',
    ],
  },
  {
    role: 'Senior Frontend Engineer',
    company: 'PT PLN Icon Plus',
    short: 'PLN Icon Plus',
    terms: 'Via Aegislabs, freelance, project-based',
    start: '2024-01',
    end: '2024-07',
    points: [
      'Led development of a Vue.js project management web app, defining its component architecture and reusable UI.',
      'Mentored junior developers on Vue.js and component-based design, and led code reviews for consistency.',
      'Worked closely with UX/UI designers to turn mockups into responsive, intuitive interfaces.',
    ],
  },
  {
    role: 'Senior Software Engineer, Frontend',
    company: 'PT Lemonilo Indonesia Hebat',
    short: 'Lemonilo',
    terms: 'Permanent, full-time',
    start: '2020-06',
    end: '2023-09',
    points: [
      'Developed and maintained the company’s websites with React.js, Next.js, and Laravel, applying code splitting, lazy loading, and memoization to improve load speed.',
      'Fixed the non-functional Xendit credit card payment, bringing the method back online and increasing transactions.',
      'Managed feature rollout across Stage, Alpha, and Production environments using feature flags.',
      'Improved organic search visibility through on-page SEO (meta tags, structured data, web performance, caching) and Google Search Console.',
      'Built the analytics tracking foundation (Google Analytics, Meta Pixel, TikTok Pixel) via Google Tag Manager, enabling marketing to measure and optimize Meta and TikTok ad campaigns independently.',
      'Designed app flows and data structures in PlantUML, wrote technical docs, and led feature brainstorming.',
    ],
  },
  {
    role: 'React Native Consultant',
    company: 'PT Asuransi Jiwa Generali Indonesia',
    short: 'Generali',
    terms: 'Contract, full-time',
    start: '2019-08',
    end: '2020-07',
    points: [
      'Developed and published Android and iOS apps with React Native, ensuring compliance with app store guidelines.',
      'Reviewed code from vendor-built mobile apps for quality, performance, and maintainability.',
    ],
  },
  {
    role: 'Tech Lead',
    company: 'PT Nevsky Prospekt Indonesia',
    short: 'Nevsky Prospekt',
    terms: 'Freelance, project-based',
    start: '2019-08',
    end: '2019-10',
    points: [
      'Led a team building an e-commerce mobile app in React Native, from development through store release.',
      'Provided technical guidance and code review to keep delivery on schedule and the codebase consistent.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'PT Aegis Ultima Teknologi (Aegislabs)',
    short: 'Aegislabs',
    terms: 'Contract, full-time',
    start: '2016-09',
    end: '2019-07',
    points: [
      'Developed web applications with CodeIgniter and Laravel on the backend and jQuery and AngularJS on the frontend.',
      'Built cross-platform Android and iOS apps with React Native from Adobe XD designs.',
      'Wrote technical documentation and user guides for delivered applications.',
    ],
  },
];

// job is the position in the experience list above, counted from 1.
export const impact = [
  {
    title: 'Got card payments working again',
    text: 'Credit card payment through Xendit was broken at Lemonilo. I fixed it, and transactions went up.',
    company: 'Lemonilo',
    scene: 'payments',
    job: 5,
  },
  {
    title: 'Taught a team to work with AI',
    text: 'At Aegislabs I led the frontend of an AI platform and a CMMS, and showed the team how to get more done with AI tools.',
    company: 'Aegislabs',
    scene: 'assistant',
    job: 1,
  },
  {
    title: 'Sped up a project with Scrum',
    text: 'I taught the Astra Otoshop team at Doxadigital how to work with Scrum, and the project moved faster.',
    company: 'Astra Otoshop',
    scene: 'board',
    job: 3,
  },
];

export const skills = [
  ['Languages', 'TypeScript, JavaScript (ES6+), HTML5, CSS3, PHP, Kotlin'],
  ['Frontend and mobile', 'React.js, Next.js, Vue.js, React Native, TanStack Query, MapLibre, GeoJSON'],
  ['Backend', 'Node.js, Express, NestJS, Hono, Laravel'],
  ['Database and cache', 'PostgreSQL, MySQL, SQLite, MongoDB, Redis, Firebase'],
  ['APIs and real-time', 'GraphQL, WebSockets, Server-Sent Events (SSE), WebRTC'],
  ['Testing', 'Jest, Vitest, Cypress, Playwright'],
  ['Tooling', 'Turborepo (monorepo), Vite (custom plugins), pnpm, feature flags, Model Context Protocol (MCP)'],
  ['CI/CD and deployment', 'GitHub Actions, GitLab CI, Docker, Vercel, Netlify'],
  ['Design and modeling', 'Figma/Figcraft, Adobe XD, PlantUML, Draw.io'],
  ['SEO and analytics', 'Google Tag Manager, Google Search Console, Google Analytics, Meta Pixel, TikTok Pixel'],
];

export const education = [
  {
    title: 'Bachelor of Computer Science (Informatics)',
    school: 'Universitas Siber Muhammadiyah (SiberMu)',
    note: 'In progress, online alongside full-time work',
    period: '2024 – expected 2028',
  },
  {
    title: 'Software Engineering (Rekayasa Perangkat Lunak)',
    school: 'SMK Negeri 2 Bandung',
    period: 'Graduated 2016',
  },
];
