# Subhojit Chakraborty — Portfolio
React + Vite + GSAP/ScrollTrigger + Lenis. Static site, no backend, no auth. Deploys to Vercel with defaults.

## Run
npm install, then npm run dev / npm run build.

## Blonden font (required step)
The font files are NOT included: Blonden is a commercial typeface and I could not obtain it or confirm its web licence. Buy or license a web/desktop+web version, convert to WOFF2, and place:
- public/fonts/Blonden-Regular.woff2
- public/fonts/Blonden-Medium.woff2 (optional; remove its @font-face in src/styles.css if you have one weight only)
Until then the site renders in the Georgia/Times fallback.

## Content
All content: src/data.js. Add real screenshots to public/shots/ and list them in a project's `shots`. Set `github`/`demo` links when real.
Replace YOUR-DOMAIN.com in index.html, public/robots.txt, public/sitemap.xml; add public/og.png (1200x630).
