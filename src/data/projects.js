// src/data/projects.js
//
// THE PORTFOLIO. This file is the only thing you edit to add, change or
// remove a project on /projects. No component changes are needed.
//
// ── To add a project ────────────────────────────────────────────────────────
//   1. Copy the TEMPLATE at the bottom of this file into PROJECTS.
//   2. Give it a unique `slug` (lowercase, hyphens). It becomes the URL
//      /projects/<slug> and the folder name for its pictures.
//   3. Put the pictures in  public/projects/<slug>/  using the file names below.
//   4. Set `published: true` when you are happy for the public to see it.
//
// ── Picture and document files (drop them in, nothing else to change) ───────
//   public/projects/<slug>/cover.jpg              card + page header image
//   public/projects/<slug>/gallery-1.jpg          extra photos on the project page
//   public/projects/<slug>/gallery-2.jpg
//   public/projects/<slug>/gallery-3.jpg
//   public/projects/<slug>/technical-summary.pdf  optional public document
// If a file is missing the site simply shows a neutral placeholder (cover) or
// hides it (gallery, document). Nothing breaks. Use .jpg; if your photo is a
// .png/.webp, change the extension in the entry below.
//
// ── Rules this file enforces ────────────────────────────────────────────────
//   * `published: false` entries are invisible to the public. While you run the
//     site locally (npm run dev) they show with a "Draft" badge so you can
//     preview them.
//   * Only list a `github.url` for a repository that is PUBLIC.
//   * Never put customer files, confidential drawings or credentials here.
//     Anything involving a customer, university or company needs their OK
//     before `published: true` (see `approval` notes).
//   * The page works without GitHub: everything shown comes from this file and
//     from the pictures on this site. GitHub is only used for an optional
//     "last updated" line and is silently skipped if it is unreachable.

export const PROJECT_CATEGORIES = [
  'Engineering Prototypes',
  'Embedded Systems',
  'Robotics',
  'Electronics',
  'Automation',
  'Software Applications',
  '3D-Printed Components',
  'Other',
];

/** Allowed values for `status` (leave it null to hide the badge). */
export const PROJECT_STATUSES = ['Completed', 'Prototype', 'In development', 'Ongoing'];

const img = (slug, file) => `/projects/${slug}/${file}`;

export const PROJECTS = [
  {
    slug: 'synapseseed',
    published: true,
    title: 'SynapseSeed',
    category: 'Software Applications',
    status: null, // EDIT: 'Completed' | 'In development' | 'Ongoing'
    cover: img('synapseseed', 'cover.jpg'),
    gallery: [img('synapseseed', 'gallery-1.jpg'), img('synapseseed', 'gallery-2.jpg'), img('synapseseed', 'gallery-3.jpg')],
    // EDIT: refine the wording below. It is deliberately short until you add detail.
    problem:
      'Seed production depends on many moving parts, and decisions are often made without a joined-up view of the data.',
    solution:
      'An AI-powered seed production intelligence platform that brings production information together to support better decisions.',
    technologies: ['AI / machine learning', 'Web application'], // EDIT: add the real stack
    features: [], // EDIT: e.g. 'Dashboard of production metrics'
    applications: ['Seed production', 'Agricultural planning'],
    github: { url: 'https://github.com/rufarochigora/synapseseed', repo: 'rufarochigora/synapseseed' },
    videoUrl: null, // e.g. 'https://youtu.be/xxxxxxxx'
    documents: [{ label: 'Technical summary (PDF)', href: img('synapseseed', 'technical-summary.pdf') }],
  },
  {
    slug: 'rc-forge-platform',
    published: true,
    title: 'RC Forge Component Platform',
    category: 'Software Applications',
    status: 'Completed',
    cover: img('rc-forge-platform', 'cover.jpg'),
    gallery: [
      img('rc-forge-platform', 'gallery-1.jpg'),
      img('rc-forge-platform', 'gallery-2.jpg'),
      img('rc-forge-platform', 'gallery-3.jpg'),
    ],
    problem:
      'Engineering students in Zimbabwe struggle to find specialised electronic components locally, and small businesses cannot justify heavy e-commerce infrastructure.',
    solution:
      'A lightweight web shop and Android app that sources components from China and takes orders through a zero-infrastructure backend: Google Sheets and Apps Script, with WhatsApp order confirmation and a Telegram-based admin catalogue.',
    technologies: ['React', 'Vite', 'Google Apps Script', 'Google Sheets', 'Capacitor (Android)', 'Telegram bot'],
    features: [
      'Searchable component catalogue',
      'Cart and order registration with unique order IDs',
      'Order tracking by Order ID',
      'WhatsApp order confirmation',
      'Admin catalogue updates through Telegram',
      'Installable Android app',
    ],
    applications: ['University engineering projects', 'High-school robotics clubs', 'Small business supply'],
    github: null, // EDIT: add { url, repo } only if the repository is public
    videoUrl: null,
    documents: [],
  },

  // ── Held back until you confirm they can be shown publicly ───────────────
  {
    slug: 'smart-insulated-glove',
    published: false, // EDIT: set true after your university / supervisor agrees it can be public
    approval: 'Final-year university project: confirm with the department before publishing.',
    title: 'Smart Insulated Protective Glove',
    category: 'Embedded Systems',
    status: 'Completed',
    cover: img('smart-insulated-glove', 'cover.jpg'),
    gallery: [
      img('smart-insulated-glove', 'gallery-1.jpg'),
      img('smart-insulated-glove', 'gallery-2.jpg'),
      img('smart-insulated-glove', 'gallery-3.jpg'),
    ],
    problem:
      'Workers near live electrical equipment have no wearable warning when they get too close to an energised conductor.',
    solution:
      'A glove with a capacitive copper sensing electrode and a two-stage amplifier. An Arduino Nano classifies the signal as Safe, Caution or Danger, warns the wearer with LEDs and an OLED, and sends readings over Bluetooth to a live web dashboard.',
    technologies: ['Arduino Nano', 'MCP6002 amplifier', 'HC-05 Bluetooth', 'OLED display', 'Node.js', 'Pusher', 'React'],
    features: [
      'Detection range of about 40 cm',
      'Response time of about 307 ms',
      '93.1% classification accuracy in testing',
      'Tri-colour LED and OLED alerts',
      'Live dashboard over Bluetooth',
      'Prototype cost of about US$57.50',
    ],
    applications: ['Electrical safety', 'Utility maintenance', 'Training'],
    github: null,
    videoUrl: null,
    documents: [{ label: 'Technical summary (PDF)', href: img('smart-insulated-glove', 'technical-summary.pdf') }],
  },
  {
    slug: 'substation-monitoring-system',
    published: false, // EDIT: set true only with ZETDC's permission
    approval: 'Built in connection with ZETDC: get their permission before publishing.',
    title: 'Substation Monitoring System',
    category: 'Embedded Systems',
    status: null,
    cover: img('substation-monitoring-system', 'cover.jpg'),
    gallery: [
      img('substation-monitoring-system', 'gallery-1.jpg'),
      img('substation-monitoring-system', 'gallery-2.jpg'),
      img('substation-monitoring-system', 'gallery-3.jpg'),
    ],
    problem: 'Unmanned 33/11 kV substations are hard to supervise without frequent site visits.',
    solution:
      'A full-stack monitoring system for unmanned substations: field data arrives over MQTT, is stored as time-series data, and is shown on a live dashboard with alerts.',
    technologies: ['Node.js', 'Express', 'PostgreSQL / TimescaleDB', 'MQTT (Mosquitto)', 'Socket.IO', 'React', 'Tailwind'],
    features: ['Live readings', 'Historical charts', 'SMS and email alerts', 'Secure login (JWT)'],
    applications: ['Utility operations', 'Remote asset monitoring'],
    github: null,
    videoUrl: null,
    documents: [],
  },
];

/* ── TEMPLATE: copy, paste into PROJECTS and edit ─────────────────────────────

  {
    slug: 'my-new-project',
    published: false,
    title: 'My New Project',
    category: 'Robotics',               // one of PROJECT_CATEGORIES
    status: 'Completed',                // or null
    cover: img('my-new-project', 'cover.jpg'),
    gallery: [img('my-new-project', 'gallery-1.jpg')],
    problem: 'What was the engineering problem?',
    solution: 'What did you build to solve it?',
    technologies: ['Arduino', 'PLA 3D printing'],
    features: ['Feature one', 'Feature two'],
    applications: ['Where it can be used'],
    github: null,                       // or { url: 'https://github.com/rufarochigora/name', repo: 'rufarochigora/name' }
    videoUrl: null,                     // or 'https://youtu.be/...'
    documents: [],                      // or [{ label: 'Datasheet (PDF)', href: img('my-new-project', 'datasheet.pdf') }]
  },

*/

/** What the public site shows. Drafts appear only on a local dev server. */
export function getVisibleProjects() {
  const showDrafts = Boolean(import.meta.env && import.meta.env.DEV);
  return PROJECTS.filter((project) => project.published || showDrafts);
}

export function getProjectBySlug(slug) {
  return getVisibleProjects().find((project) => project.slug === slug) || null;
}
