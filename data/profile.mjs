// Everything written on the profile lives here. Edit this file, push, and the
// build workflow regenerates every image and the README from it.

export const USER = 'med-aziz-kaboudi'
export const REPO = `${USER}/${USER}`

export const NAME = ['Mohamed Aziz', 'Kaboudi']
export const EYEBROW = 'HELLO WORLD, I AM'
export const ROLES = [
  'Software engineer & founder',
  'Shipping Owemie and Ömrüm',
  'AI in production, not demos',
  'Mobile · backend · cloud · design',
]

export const LINKS = {
  portfolio: 'https://mohamedazizkaboudi.tn',
  linkedin: 'https://www.linkedin.com/in/mohamed-aziz-kaboudi/',
  email: 'mailto:azizkaboudi123@gmail.com',
}

export const ABOUT = [
  'I build products end to end, from the first design frame to the store release, and increasingly the AI that runs inside them.',
  'Software Engineering at **ESPRIT** after a Bachelor\'s from **ISIG Kairouan**. Two apps of my own live on iOS and Android, built alone across mobile, backend, cloud and design. Currently in Germany. Arabic, French, English.',
]

export const PRODUCTS = [
  {
    key: 'owemie',
    name: 'Owemie',
    lines: ['Money between people,', 'finally clear.'],
    colors: ['#4ade80', '#2f9fe0'],
    stack: 'Flutter · NestJS · PostgreSQL · GCP · AI',
    url: 'https://www.owemie.com',
    site: 'owemie.com',
    ios: 'https://apps.apple.com/app/id6759562603',
    android: 'https://play.google.com/store/apps/details?id=com.owemie.owemie',
  },
  {
    key: 'omrum',
    name: 'Ömrüm',
    lines: ['A private app for two.', 'No signup, one code.'],
    colors: ['#f0608f', '#8e7cff'],
    logo: { dark: 'assets/omrum-logo-160-dark.jpg', light: 'assets/omrum-logo-160-light.jpg' },
    // Remove this line once 2.0 is in both stores.
    note: 'The Ömrüm card shows version 2.0, which is in testing on TestFlight now.',
    stack: 'Flutter · NestJS · Realtime · WidgetKit · LiveKit',
    url: 'https://omrum.space',
    site: 'omrum.space',
    ios: 'https://apps.apple.com/app/id6778920520',
    android: 'https://play.google.com/store/apps/details?id=com.omrum.omrum',
  },
]

// Section 02: real screens from the store builds, in the order they scroll by.
export const REEL_APPS = {
  owemie: { name: 'Owemie', color: '#22c55e' },
  omrum: { name: 'Ömrüm', color: '#f0608f' },
}
export const REEL = [
  { app: 'owemie', label: 'Home', file: 'assets/reel/owemie-home.jpg' },
  { app: 'omrum', label: 'Home', file: 'assets/reel/omrum-home.jpg' },
  { app: 'owemie', label: 'Person', file: 'assets/reel/owemie-person.jpg' },
  { app: 'omrum', label: 'Chat', file: 'assets/reel/omrum-chat.jpg' },
  { app: 'owemie', label: 'New record', file: 'assets/reel/owemie-record.jpg' },
  { app: 'omrum', label: 'Draw together', file: 'assets/reel/omrum-draw.jpg' },
  { app: 'owemie', label: 'Reminders', file: 'assets/reel/owemie-reminders.jpg' },
  { app: 'omrum', label: 'Moments', file: 'assets/reel/omrum-moments.jpg' },
  { app: 'owemie', label: 'Statement', file: 'assets/reel/owemie-statement.jpg' },
  { app: 'omrum', label: 'Games', file: 'assets/reel/omrum-games.jpg' },
  { app: 'owemie', label: 'Rewards', file: 'assets/reel/owemie-rewards.jpg' },
  { app: 'omrum', label: 'Pet', file: 'assets/reel/omrum-pet.jpg' },
]

// Section 03: the line every product goes through. Keep each item short (about 25 characters).
export const SHIP = [
  { icon: 'design', title: 'Design', note: 'Before any code', color: '#a371f7', items: ['Figma screens and flows', 'One design system per app', 'Prototype, test, cut'] },
  { icon: 'build', title: 'Build', note: 'Mobile to database', color: '#2f81f7', items: ['Flutter, iOS + Android', 'NestJS APIs, PostgreSQL', 'Realtime, widgets, AI'] },
  { icon: 'ship', title: 'Ship', note: 'Into both stores', color: '#39c5cf', items: ['App Store + Google Play', 'Forced update gate', 'Canary deploys, Cloud Run'] },
  { icon: 'run', title: 'Run', note: 'Kept alive, kept safe', color: '#3fb950', items: ['Encrypted backups, 6 h', 'Abuse and attack guards', 'Admin panels, live logs'] },
  { icon: 'grow', title: 'Grow', note: 'Users, not vanity', color: '#f0883e', items: ['Instagram ads, own funnel', 'Web + store analytics', 'Support inbox, AI drafts'] },
]

export const STATS = [
  { value: '2', label: 'APPS LIVE IN STORES', icon: 'phone' },
  { value: '6', label: 'YEARS BUILDING', icon: 'calendar' },
  { value: '50+', label: 'PROJECTS SHIPPED', icon: 'rocket' },
  { value: '3', label: 'HACKATHON PLACES', icon: 'trophy' },
]

// Tech marks that orbit inside the hero globe (names from scripts/icons.json).
export const GLOBE_INNER = ['Flutter', 'NestJS', 'Python', 'Swift', 'Kotlin', 'PostgreSQL', 'Google Cloud', 'Ollama', 'React', 'Docker']

// Names match scripts/icons.json (Simple Icons). Anything without an icon is
// drawn with a generic glyph, so the list can hold concepts too.
export const STACK = [
  ['Languages', ['TypeScript', 'Dart', 'Python', 'Kotlin', 'Swift']],
  ['Mobile', ['Flutter', 'Jetpack Compose', 'Android', 'Apple', 'Xcode']],
  ['Web', ['React', 'Next.js', 'Vite', 'Tailwind', 'Three.js']],
  ['Backend', ['NestJS', 'Node.js', 'FastAPI', 'Socket.IO', 'WebRTC', 'LiveKit']],
  ['Data', ['PostgreSQL', 'Prisma', 'Supabase', 'Redis', 'MongoDB']],
  ['AI', ['Ollama', 'PyTorch', 'ONNX', 'LLMs', 'RAG', 'Fine-tuning']],
  ['Cloud & Design', ['Google Cloud', 'Docker', 'Firebase', 'Vercel', 'GitHub Actions', 'Figma', 'Blender']],
]
// Display names where the icon's name is not what the tile should say.
export const STACK_LABEL = { Apple: 'SwiftUI', 'Jetpack Compose': 'Compose', 'GitHub Actions': 'CI/CD' }

export const HACKATHONS = [
  ['1st', 'Imaginary-ai', 'Story generation from image prompts'],
  ['3rd', 'FinAssist', 'Personal finance analytics and automated reporting'],
  ['4th', 'Cement Sales App', 'Field sales operations and vendor mapping'],
  ['Participant', 'Gatra (with GIZ)', 'Water conservation platform with a voice assistant'],
  ['Participant', 'Linguify.ai', 'AI language learning with a tutor chatbot'],
]

export const CERTS = [
  ['NVIDIA', 'Generative AI with Diffusion Models', '2025'],
  ['NVIDIA', 'Applications of AI for Predictive Maintenance', '2025'],
  ['AWS Academy', 'Cloud Foundations', '2025'],
]

// The 3D contribution city and the snake only appear once the public graph
// has enough in it to look like a city rather than an empty lot.
export const CITY_MIN_CONTRIBUTIONS = 150
