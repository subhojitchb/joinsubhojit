export const profile = {
  name: 'Subhojit Chakraborty',
  email: 'subhojitchakrabortoi@gmail.com', // double-check spelling
  github: 'https://github.com/subhojitchb',
}
export const sections = [['top','Intro'],['about','About'],['skills','Capabilities'],['moodsync','Work'],['upcoming','Upcoming'],['journey','Journey'],['contact','Contact']]
export const skills = {
  'Comfortable working with': ['HTML', 'CSS', 'JavaScript', 'React', 'Vite', 'GitHub', 'Vercel'],
  'Currently learning': ['Python', 'Flask', 'SQL', 'Supabase'],
}
// shots: files in /public/shots, e.g. ['/shots/moodsync-1.jpg']. Empty = a neutral frame is shown. Never invent previews.
// Only fields you can stand behind. Items under `scope` are what the project is specified to include, not a claim it is finished.
export const projects = [
  { id: 'moodsync', name: 'MoodSync', category: 'Multimodal mood estimate', status: 'Hackathon project',
    purpose: 'Helps people explore how they feel by estimating mood from face, voice and text, then combining the signals.',
    description: 'A privacy-first web app. It estimates one of eight moods, keeps a history with charts, and lets you correct its guess. It makes estimates, not diagnoses.',
    scope: ['Face, voice and text modes, plus a combined mode', 'Eight moods with history and insights', 'Local processing; recordings are not saved'],
    tech: ['HTML', 'CSS', 'JavaScript'], shots: [], github: null, demo: null },
  { id: 'hold', name: 'HOLD', category: 'Purchase decisions', status: 'In development',
    purpose: 'Helps young professionals decide whether something is worth buying before they buy it.',
    description: 'A personal purchase-decision app built around a Want List, a 0–100 HOLD Score and a 24-hour rule. Everything stays in your browser.',
    scope: ['Want List and 0–100 HOLD Score', 'Compare up to four products and a Reality Check', 'Work-hour cost calculator and a 24-hour timer'],
    tech: ['Frontend only', 'localStorage'], shots: [], github: null, demo: null },
  { id: 'clientflow', name: 'ClientFlow', category: 'CRM · SaaS', status: 'In development',
    purpose: 'Gives small businesses, agencies and freelancers one place to manage clients and day-to-day operations.',
    description: 'A multi-tenant client relationship platform with a database backend and role-based access. It is a live deployment still being built out.',
    scope: ['Clients, leads and projects', 'Tasks, team roles and activity follow-ups', 'Reports, with row-level security across organisations'],
    tech: ['React', 'TypeScript', 'Vite', 'Supabase'], shots: [], github: null, demo: 'https://clientflowing.vercel.app' },
]
export const upcoming = [
  ['Advanced AI development', 'Moving from using models to building with them.'],
  ['Advanced full-stack engineering', 'Deeper backend, data modelling and deployment.'],
  ['IoT development', 'Connecting sensors and devices to useful software.'],
  ['Cybersecurity', 'Making security a default habit in every build.'],
  ['Blockchain technology', 'Finding where it solves a real problem.'],
  ['Advanced product engineering', 'Taking ideas from prototype to something dependable.'],
]
export const journey = [
  { title: 'Started programming', note: 'Add the year and what you built first.' },
  { title: 'Began B.Tech in BCT', note: 'IoT, Cybersecurity and Blockchain Technology.' },
  { title: 'First web apps', note: 'HTML, CSS and JavaScript, then React and Vite.' },
  { title: 'Hackathon: MoodSync', note: 'Built a multimodal mood estimator.' },
  { title: 'HOLD and ClientFlow', note: 'Two products in active development.' },
  { title: 'Next', note: 'Added as it happens.', future: true },
]
