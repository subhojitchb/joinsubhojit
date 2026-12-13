import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { profile, sections, skills, projects, upcoming } from './data.js'
gsap.registerPlugin(ScrollTrigger)

const THEMES = { dark: ['#16171a', '#ebe6da', '#a39e92'], graphite: ['#212226', '#ebe6da', '#a8a396'], paper: ['#ebe6da', '#1a1b1e', '#6b665b'] }
const Words = ({ text, cls = 'w' }) => text.split(' ').map((w, i) => <Fragment key={i}>{cls === 'w' ? <span className="wm"><span className="w">{w}</span></span> : <span className="sw">{w}</span>}{' '}</Fragment>)

export default function App() {
  const root = useRef(), lenis = useRef()
  const [active, setActive] = useState('top'), [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let tick, mm
    const ac = new AbortController()
    if (!reduce) {
      lenis.current = new Lenis()
      lenis.current.on('scroll', ScrollTrigger.update)
      tick = t => lenis.current.raf(t * 1000)
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    }
    const html = document.documentElement
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-theme]').forEach(el => {
        const [bg, fg, mu] = THEMES[el.dataset.theme]
        const go = () => gsap.to(html, { '--bg': bg, '--fg': fg, '--mu': mu, duration: reduce ? 0 : 1.4, ease: 'power2.inOut', overwrite: true })
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onEnter: go, onEnterBack: go })
      })
      gsap.utils.toArray('section[id]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && setActive(el.id) }))
      if (reduce) return
      gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { scrub: 0.2, start: 0, end: 'max' } })
      // The one orchestrated moment: hero name rises out of its mask, then the rest settles in.
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero .ch', { yPercent: 130, rotate: 4, duration: 1.4, stagger: 0.045 })
        .from('.orbit img', { scale: 1.25, opacity: 0, duration: 1.8 }, 0)
        .from('.hero-sub, .hero-nav, .scroll-cue', { opacity: 0, y: 16, duration: 1, stagger: 0.12 }, '-=0.8')
      gsap.utils.toArray('.hd').forEach(h => gsap.from(h.querySelectorAll('.w'), { yPercent: 130, duration: 1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: h, start: 'top 85%' } }))
      gsap.fromTo('.sw', { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.about-text', start: 'top 75%', end: 'bottom 55%', scrub: true } })
      gsap.from('.skill-col', { y: 50, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' } })
      gsap.utils.toArray('.shot').forEach(el => gsap.fromTo(el.querySelector('.shot-in'), { y: -24 }, { y: 24, ease: 'none', scrollTrigger: { trigger: el, scrub: true } }))
      gsap.utils.toArray('.ch-text > :not(.chapter-name)').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))
      gsap.utils.toArray('.chapter-name').forEach(el => gsap.from(el.querySelectorAll('.ch'), { yPercent: 130, duration: 1.2, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 85%' } }))
      const hero = { trigger: '#top', scrub: true, start: 'top top', end: 'bottom top' }
      gsap.to('.line-mask:nth-child(1)', { xPercent: -7, ease: 'none', scrollTrigger: hero })
      gsap.to('.line-mask:nth-child(2)', { xPercent: 7, ease: 'none', scrollTrigger: hero })
      gsap.to('.hero-fade', { opacity: 0.1, y: -60, ease: 'none', scrollTrigger: hero })
      gsap.to('.orbit', { scale: 1.35, opacity: 0, ease: 'none', scrollTrigger: hero })
      gsap.utils.toArray('.shot-in img').forEach(img => gsap.fromTo(img, { clipPath: 'inset(0% 0% 100% 0% round 10px)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', scale: 1, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 85%' } }))
      gsap.fromTo('.cl-logo', { rotate: -10, scale: 0.88 }, { rotate: 10, scale: 1, ease: 'none', scrollTrigger: { trigger: '.cl', scrub: true, start: 'top 90%', end: 'bottom 10%' } })
      gsap.from('.cl-text > :not(.hd)', { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.cl', start: 'top 70%' } })
      gsap.from('.skill-col li', { opacity: 0, x: -24, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' } })
      gsap.from('.up li', { y: 60, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.up', start: 'top 85%' } })
      gsap.from('.links li', { x: -40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.links', start: 'top 88%' } })
      gsap.utils.toArray('.rule').forEach(r => gsap.from(r, { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } }))
      gsap.utils.toArray('.scope').forEach(ul => gsap.from(ul.children, { x: -24, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: ul, start: 'top 90%' } }))
      if (matchMedia('(pointer: fine)').matches) { // pointer-reactive depth: hero portrait drifts, screenshots tilt
        const px = gsap.quickTo('.orbit img', 'x', { duration: 0.8, ease: 'power3' }), py = gsap.quickTo('.orbit img', 'y', { duration: 0.8, ease: 'power3' })
        addEventListener('mousemove', e => { px((e.clientX / innerWidth - 0.5) * 24); py((e.clientY / innerHeight - 0.5) * 24) }, { signal: ac.signal })
        gsap.utils.toArray('.shot').forEach(el => {
          const img = el.querySelector('img'); gsap.set(img, { transformPerspective: 900 })
          const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power3' })
          el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8) }, { signal: ac.signal })
          el.addEventListener('mouseleave', () => { rx(0); ry(0) }, { signal: ac.signal })
        })
      }
      mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => { // each project pins, then the next slides over it as it recedes
        const chs = gsap.utils.toArray('.chapter')
        chs.forEach((el, i) => {
          const next = chs[i + 1]; if (!next) return
          ScrollTrigger.create({ trigger: el, start: 'bottom bottom', end: () => '+=' + innerHeight, pin: true, pinSpacing: false, invalidateOnRefresh: true })
          gsap.to(el.querySelector('.chapter-in'), { scale: 0.92, opacity: 0.25, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
        })
      })
    }, root)
    return () => { ac.abort(); mm?.revert(); ctx.revert(); if (tick) gsap.ticker.remove(tick); lenis.current?.destroy() }
  }, [])

  const go = id => { setOpen(false); const el = document.getElementById(id); lenis.current ? lenis.current.scrollTo(el) : el.scrollIntoView() }

  return (
    <div ref={root}>
      <a className="skip" href="#about">Skip to content</a>
      <div className="bar" aria-hidden="true" />
      <header className="nav">
        <button className="brand" onClick={() => go('top')} aria-label="Back to top">SC</button>
        <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="nav" className={open ? 'open' : ''} aria-label="Primary">
          {sections.slice(1).map(([id, l]) => <button key={id} onClick={() => go(id)} aria-current={active === id ? 'true' : undefined}>{l}</button>)}
        </nav>
      </header>

      <main>
        <section id="top" data-theme="dark" className="hero">
          <div className="orbit"><img src="/hero.webp" width="800" height="800" alt="Portrait of Subhojit Chakraborty" /></div>
          <div className="hero-fade">
          <h1 className="hero-name" aria-label={profile.name}>
            {['Subhojit', 'Chakraborty'].map(w => <span className="line-mask" aria-hidden="true" key={w}>{[...w].map((c, i) => <span className="ch" key={i}>{c}</span>)}</span>)}
          </h1>
          <p className="hero-sub">I explore ideas, experiment with technology and build things that solve problems.</p>
          <button className="scroll-cue" onClick={() => go('about')}>Scroll</button>
          </div>
        </section>

        <section id="about" data-theme="paper" className="pad">
          <span className="rule" aria-hidden="true" />
          <div className="about-grid">
            <div className="about-side">
              <h2 className="hd"><Words text="Learning by building." /></h2>
            </div>
            <div className="about-text">
              <p><Words cls="sw" text="I love the moment an idea stops being a sketch and starts working in a browser. That is what I chase: pick a real problem, build a first version that actually runs, ship it, and learn from whatever breaks." /></p>
              <p><Words cls="sw" text="So far that has meant a multimodal mood estimator, a tool that makes you think twice before you buy, and a client-management product built around roles and separate data for every organisation. I work end to end: interfaces in React and Vite, data and sign-in with Supabase, deployment on Vercel, and privacy and security designed in from the start instead of bolted on." /></p>
              <p><Words cls="sw" text="I am a B.Tech student specialising in IoT, cybersecurity and blockchain, and I am still early, which is the fun part. I am also a co-founder of Curiosity Labs, where we are building towards robotics. Mostly I am curious, and I would rather prove it by building." /></p>
            </div>
          </div>
        </section>

        <section id="skills" data-theme="dark" className="pad">
          <span className="rule" aria-hidden="true" />
          <h2 className="hd"><Words text="What I work with" /></h2>
          <div className="skills-grid">
            {Object.entries(skills).map(([tier, items]) => (
              <div className="skill-col" key={tier}><h3>{tier}</h3>
                <ul>{items.map(s => <li key={s}>{s}</li>)}</ul></div>))}
          </div>
        </section>

        {projects.map((p, i) => (
          <section id={p.id} key={p.id} data-theme={i === 1 ? 'graphite' : 'dark'} className={'chapter c' + (i + 1)}>
            <div className="chapter-in">
            <div className="shot" role="img" aria-label={p.shots.length ? p.name + ' preview' : p.name + ' preview area (screenshots to be added)'}>
              <div className="shot-in">{p.shots.length ? <img src={p.shots[0]} alt={p.name + ' screenshot'} loading="lazy" /> : <span className="mono">{p.name[0]}</span>}</div>
            </div>
            <div className="ch-text">
              <p className="kicker">Project {'0' + (i + 1)} / 03</p>
              <h2 className="chapter-name" aria-label={p.name}>{[...p.name].map((c, k) => <span className="mask" aria-hidden="true" key={k}><span className="ch">{c}</span></span>)}</h2>
              <p className="cat">{p.category}</p>
              <span className={'status ' + (p.status === 'Hackathon project' ? 's-hack' : 's-dev')}>{p.status}</span>
              <p className="lead">{p.purpose}</p>
              <p>{p.description}</p>
              <ul className="scope">{p.scope.map(x => <li key={x}>{x}</li>)}</ul>
              <p className="tech">{p.tech.join(', ')}</p>
              <div className="actions">
                {p.demo && <a className="btn" href={p.demo} target="_blank" rel="noopener noreferrer">Visit live site</a>}
                {p.github && <a className="btn ghost" href={p.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
              </div>
            </div>
            </div>
          </section>))}

        <section id="upcoming" data-theme="paper" className="pad">
          <span className="rule" aria-hidden="true" />
          <h2 className="hd"><Words text="Upcoming capabilities" /></h2>
          <p className="soon"><span className="dot" aria-hidden="true" /> Coming soon</p>
          <p className="big">Areas I intend to learn. None of these is an existing strength.</p>
          <ul className="up">{upcoming.map(([t, n]) => <li key={t}><h3>{t}</h3><p>{n}</p><span className="soon sm"><span className="dot" aria-hidden="true" /> Coming soon</span></li>)}</ul>
        </section>

        <section id="curiosity" data-theme="graphite" className="pad">
          <span className="rule" aria-hidden="true" />
          <div className="cl">
            <img className="cl-logo" src="/curiosity-labs.webp" width="640" height="640" alt="Curiosity Labs logo" loading="lazy" />
            <div className="cl-text">
              <p className="kicker">Co-founder</p>
              <h2 className="hd"><Words text="Curiosity Labs" /></h2>
              <p className="big">I am a co-founder of Curiosity Labs.</p>
              <p>Curiosity Labs is a company we are building from the ground up. It is early-stage, with robotics as the direction we are heading towards, and it stands behind products like ClientFlow.</p>
              <a className="btn" href={profile.labs} target="_blank" rel="noopener noreferrer">Visit Curiosity Labs</a>
            </div>
          </div>
        </section>

        <section id="contact" data-theme="paper" className="pad">
          <span className="rule" aria-hidden="true" />
          <h2 className="hd"><Words text="Contact" /></h2>
          <p className="big">Interested in what I'm building? Explore my work, follow my experiments and connect with me.</p>
          <ul className="links">
            <li><a href={'mailto:' + profile.email}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg>{profile.email}</a></li>
            <li><a href={profile.github} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 0-2-1-3 3 0 6-1 6-6 0-1-.5-2.500-1.500-3.500.3-1 .3-2.500 0-3.500 0 0-1 0-3 1.500a10 10 0 0 0-5 0C8 2.500 7 2.500 7 2.500c-.3 1-.3 2.500 0 3.500C6 7 5.500 8 5.500 9.500c0 5 3 6 6 6-1 1-1 2-1 3v3" /></svg>github.com/subhojitchb</a></li>
          </ul>
        </section>
      </main>

      <footer className="foot">
        <p>© 2026 Subhojit Chakraborty. All Rights Reserved.</p>
        <p>Design, code and content on this site are original work and may not be reproduced without permission.</p>
        <button onClick={() => go('top')}>Back to top</button>
      </footer>

    </div>
  )
}
