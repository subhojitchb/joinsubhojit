// EDIT THIS FILE to update content. A null link renders nothing.
export const profile = {
  name: 'Subhojit Chakraborty',
  email: 'subhojitchakrabortoi@gmail.com', // double-check spelling
  github: 'https://github.com/subhojitchb',
  labs: 'https://joincuriositylabs.vercel.app',
}
export const sections = [['top','Intro'],['about','About'],['skills','Capabilities'],['hats','Versatility'],['moodsync','MoodSync'],['hold','HOLD'],['clientflow','ClientFlow'],['upcoming','Upcoming'],['curiosity','Curiosity Labs'],['contact','Contact']]
export const heroMeta = ['India', 'Co-founder, Curiosity Labs']
export const aboutFacts = [['Based in', 'India'], ['Studying', 'B.Tech'], ['Specialising in', 'IoT, Cybersecurity and Blockchain Technology'], ['Interested in', 'Software, AI, product building, entrepreneurship'], ['Co-founder of', 'Curiosity Labs']]
export const skills = [
  ['Comfortable working with', 'The languages and web basics I reach for first.', ['Python', 'Java', 'C', 'CSS', 'JavaScript', 'HTML']],
  ['Currently learning', 'Where I am actively putting in the hours.', ['AI systems']],
]
export const steps = [
  ['Pick a real problem', 'Start with something people actually need help with.'],
  ['Build a version that runs', 'A working first version beats a perfect plan.'],
  ['Ship it', 'Put it online so it can be used, and judged.'],
  ['Learn from what breaks', 'Fix it, then build the next one better.'],
]
// shots: files in /public/shots. stat/highlights/facts come from each project's scope, not from claims of being finished.
export const projects = [
  { id: 'moodsync', name: 'MoodSync', category: 'Multimodal mood estimate', status: 'Hackathon project', tagline: 'Understand the moment.',
    purpose: 'Helps people explore how they feel by estimating mood from face, voice and text, then combining the signals.',
    description: 'A privacy-first web app. It estimates a mood, keeps a history with charts, and lets you correct its guess. It makes estimates, never diagnoses.',
    stat: { n: 8, label: 'moods in scope' }, highlights: ['Face', 'Voice', 'Text', 'Combined mode', 'History & charts', 'Insights', 'Correct its guess'],
    facts: [['Kind', 'Web app'], ['Privacy', 'Processed on your device; recordings are not saved'], ['Approach', 'Estimates, not diagnoses'], ['Built with', 'HTML, CSS, JavaScript']],
    shots: ['/shots/moodsync.webp'], size: [1400, 1122], github: null, demo: 'https://what-is-ur-mood.vercel.app' },
  { id: 'hold', name: 'HOLD', category: 'Purchase decisions', status: 'In development', tagline: "Don't just want it. Know if it's worth it.",
    purpose: 'Helps young professionals decide whether something is worth buying before they buy it.',
    description: 'A personal purchase-decision app built around a Want List, a 0–100 HOLD Score and a 24-hour rule. No account, no email: everything stays in your browser.',
    stat: { n: 4, label: 'verdict levels' }, highlights: ['Want List', 'HOLD Score', 'Compare up to 4', 'Reality Check', 'Work-hour cost', '24-hour rule', 'Buying personality', 'Export & import'],
    facts: [['Kind', 'Web app, frontend only'], ['Data', 'Stays in your browser'], ['Accounts', 'None: no sign-up, no email'], ['Currency', 'INR (₹) by default']],
    shots: ['/shots/hold.webp'], size: [1400, 1307], github: null, demo: 'https://holditin.vercel.app' },
  { id: 'clientflow', name: 'ClientFlow', category: 'CRM · SaaS', status: 'In development', tagline: 'Every client. One clear view.',
    purpose: 'Gives small businesses, agencies and freelancers one place to manage clients and day-to-day operations.',
    description: 'A multi-tenant client relationship platform with a database backend and role-based access. It is a live deployment that is still being built out.',
    stat: { n: 9, label: 'modules in scope' }, highlights: ['Dashboard', 'Clients', 'Leads', 'Projects', 'Tasks', 'Team roles', 'Follow-ups', 'Reports'],
    facts: [['Kind', 'Multi-tenant web app (PWA)'], ['Data', 'Supabase (PostgreSQL)'], ['Access', 'Owner, Admin and Member roles'], ['Security', 'Designed around row-level security'], ['Built with', 'React, TypeScript, Vite'], ['Brand', 'Powered by Curiosity Labs']],
    shots: ['/shots/clientflow.webp'], size: [1140, 898], github: null, demo: 'https://clientflowing.vercel.app' },
]
export const upcoming = [
  ['AI systems', 'Moving from using models to building systems around them.', 'Where AI is one part of a product, not the whole of it.'],
  ['Blockchain technology', 'Finding where it solves a real problem.', 'Part of my B.Tech specialisation, so it pairs naturally with IoT and security.'],
]
export const labsFacts = [['Role', 'Co-founder'], ['Stage', 'Early-stage'], ['Direction', 'Robotics'], ['Backs', 'ClientFlow, "Powered by Curiosity Labs"']]

export const hatsIntro = { kicker: 'Range', title: 'One builder, three hats.', sub: 'Software, marketing and product management are three sides of the same job: getting something useful into people\u2019s hands.' }
export const hats = [
  { id: 'build', prop: 'dev', label: 'Build', role: 'Software development',
    blurb: 'I take an idea from a blank folder to something live on the internet: interface, data, sign-in and deployment.',
    evidence: 'MoodSync, HOLD and ClientFlow are all live deployments I built end to end.',
    value: 'Fewer hand-offs. One person can put a working prototype in front of users, then keep improving it.',
    tags: ['Python', 'Java', 'C', 'JavaScript', 'HTML', 'CSS'] },
  { id: 'spread', prop: 'mkt', label: 'Spread', role: 'Marketing',
    blurb: 'I work out who a product is for, say what it does in one clear line, and put it where those people will see it.',
    evidence: 'Every project has a one-line promise, like \u201cEvery client. One clear view.\u201d, and a page that says it.',
    value: 'A product people understand in five seconds, and a technical teammate who can also write about it.',
    tags: ['Positioning', 'Copywriting', 'Landing pages', 'Launch planning'] },
  { id: 'shape', prop: 'pm', label: 'Shape', role: 'Product management',
    blurb: 'I decide what to build and, just as importantly, what to leave out: scope, priorities, user flows and constraints.',
    evidence: 'HOLD is deliberately frontend-only with no accounts. ClientFlow is split into modules with Owner, Admin and Member roles.',
    value: 'The team builds the right thing first, and the plan stays small enough to actually ship.',
    tags: ['Scoping', 'Prioritisation', 'User flows', 'Roadmaps'] },
]
export const hatsFinale = {
  title: 'What it adds up to',
  points: [['End-to-end ownership', 'From the first sketch to a deployed product, with fewer hand-offs.'], ['Clear thinking first', 'Problem, audience and scope are settled before the first line of code.'], ['Bridges the gap', 'I can talk to users and marketers, and I can read and write the code.'], ['Learns by shipping', 'Every new tool I pick up goes into a real project, not a tutorial.']],
  note: 'I am early in my career, so you get energy, range and a builder\u2019s habits rather than a long CV.',
}
export const labsStages = [
  ['Founded', 'Co-founded as an early-stage company.', 'done'],
  ['Identity', 'Logo, brand and an animated intro created.', 'done'],
  ['First product', 'ClientFlow is built under the Curiosity Labs name.', 'done'],
  ['Direction', 'Robotics is where we are heading next.', 'next'],
]
