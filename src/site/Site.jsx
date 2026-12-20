'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { startSite } from './engine'
import { SECTIONS, NAV, DIGITAL, CREATIVE, WORKS, DISCIPLINES, UNIVERSE, PRINCIPLES, ENQUIRIES } from './content'

const H = (id) => ({ '--h': (SECTIONS.find((s) => s.id === id).h / 768).toFixed(4) })

export function Site() {
  const root = useRef(null)
  const canvas = useRef(null)
  const engine = useRef(null)
  const [menu, setMenu] = useState(false)
  const [type, setType] = useState('Digital')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const el = root.current
    const sections = [...el.querySelectorAll('[data-section]')]
    engine.current = startSite({ canvas: canvas.current, root: el, sections })
    // text reveals, once, as each block scrolls in
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' })
    el.querySelectorAll('.rv').forEach((n) => io.observe(n))
    const t = setTimeout(() => el.classList.add('ready'), 150)
    return () => { clearTimeout(t); io.disconnect(); engine.current?.destroy() }
  }, [])

  useEffect(() => {
    if (menu) engine.current?.stop(); else engine.current?.start()
    const esc = (e) => { if (e.key === 'Escape') setMenu(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu])

  const go = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    setMenu(false)
    const target = root.current.querySelector(href)
    if (target) setTimeout(() => engine.current?.scrollTo(target), menu ? 350 : 0)
  }

  return (
    <div ref={root} className="site">
      <canvas ref={canvas} className="bg" aria-hidden="true" />

      <header className="bar">
        <a className="mark" href="#hero" onClick={(e) => go(e, '#hero')} aria-label="FREQ home">FREQ</a>
        <nav>
          <a className="pill" href="#contact" onClick={(e) => go(e, '#contact')}>Start a Project</a>
          <button className="burger" aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><i /><i /></button>
        </nav>
      </header>

      <div className={`menu ${menu ? 'open' : ''}`} aria-hidden={!menu} inert={!menu}>
        {NAV.map((n, i) => (
          <Link key={n.label} href={n.href.startsWith('#') ? '/' + n.href : n.href} onClick={(e) => go(e, n.href)} style={{ '--i': i }}><span>{n.label}</span><sup>0{i + 1}</sup></Link>
        ))}
      </div>

      <main>
        {/* 1 — hero */}
        <section id="hero" data-section className="s hero" style={H('hero')}>
          <h1 className="rv big">FREQ</h1>
          <p className="rv lead" style={{ '--d': '.15s' }}>Digital and creative, brought together.</p>
          <p className="rv small" style={{ '--d': '.3s' }}>A distinctive digital home for websites, apps, film, campaigns, a curated talent roster and a public creative universe.</p>
          <span className="hint rv" style={{ '--d': '.6s' }}>Scroll <b>↓</b></span>
        </section>

        {/* 2 — about */}
        <section id="about" data-section className="s about" style={H('about')}>
          <span className="label rv">(1) — About</span>
          <p className="rv statement">A contemporary creative technology company — <em>editorial, not generic.</em> We bring digital problem-solving and visual storytelling together.</p>
        </section>

        {/* 3 — what we do */}
        <section id="what" data-section className="s what" style={H('what')}>
          <span className="label rv sticky">(2) — What we do</span>
          <div className="block">
            <span className="num rv">2.1</span>
            <h2 className="rv h2">Digital</h2>
            <ul>{DIGITAL.map((d, i) => <li key={d} className="rv" style={{ '--d': `${i * 0.07}s` }}>{d}</li>)}</ul>
          </div>
          <div className="block">
            <span className="num rv">2.2</span>
            <h2 className="rv h2">Creative</h2>
            <ul>{CREATIVE.map((d, i) => <li key={d} className="rv" style={{ '--d': `${i * 0.07}s` }}>{d}</li>)}</ul>
          </div>
        </section>

        {/* 4 — selected work */}
        <section id="work" data-section className="s work" style={H('work')}>
          <div className="head">
            <span className="label rv">(3) — Selected work</span>
            <Link className="rv more" href="/works">View all works →</Link>
          </div>
          <div className="cards">
            {WORKS.map((w, i) => (
              <Link key={w.id} href="/works" className={`card c${i}`}>
                <div className="frame"><img data-par={[0.06, -0.04, 0.09, -0.07, 0.05, -0.05][i]} src={w.image} alt={w.title} loading="lazy" draggable="false" /></div>
                <span className="cap"><b>{w.lot}</b> {w.title} <i>{w.artist}</i></span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5 — talent */}
        <section id="talent" data-section className="s talent" style={H('talent')}>
          <span className="label rv sticky">(4) — Talent roster</span>
          <h2 className="rv h2 wide">Selected collaborators, credited.</h2>
          <ol className="rows">
            {DISCIPLINES.map((d, i) => <li key={d} className="rv row"><span className="n">{String(i + 1).padStart(2, '0')}</span><span className="t">{d}</span></li>)}
          </ol>
          <p className="rv small note">A curated roster of collaborators, added with their permission and connected to the Creative offering.</p>
        </section>

        {/* 6 — universe */}
        <section id="universe" data-section className="s universe" style={H('universe')}>
          <span className="label rv sticky">(5) — FREQ Universe</span>
          <h2 className="rv h2 wide">A public archive of selected work.</h2>
          <div className="grid4">
            {UNIVERSE.map(([t, d], i) => (
              <div key={t} className="rv item" style={{ '--d': `${i * 0.08}s` }}><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </section>

        {/* 7 — approach */}
        <section id="approach" data-section className="s approach" style={H('approach')}>
          <span className="label rv sticky">(6) — Approach</span>
          <h2 className="rv h2 wide">Considered, not decorated.</h2>
          <ol className="rows tall">
            {PRINCIPLES.map(([t, d], i) => (
              <li key={t} className="rv row"><span className="n">{String(i + 1).padStart(2, '0')}</span><span className="t">{t}</span><span className="d">{d}</span></li>
            ))}
          </ol>
        </section>

        {/* 8 — enquire */}
        <section id="enquire" data-section className="s enquire" style={H('enquire')}>
          <span className="label rv sticky">(7) — Enquire</span>
          <h2 className="rv h2 wide">Four ways in.</h2>
          <div className="choices">
            {ENQUIRIES.map(([t, d], i) => (
              <button key={t} className={`rv choice ${type === t ? 'on' : ''}`} style={{ '--d': `${i * 0.08}s` }} onClick={() => { setType(t); engine.current?.scrollTo(root.current.querySelector('#contact')) }}>
                <span className="n">0{i + 1}</span><span className="t">{t}</span><span className="d">{d}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 9 — contact */}
        <section id="contact" data-section className="s contact" style={H('contact')}>
          <span className="label rv">(8) — Contact</span>
          <h2 className="rv big sm">Let&apos;s make something distinctive.</h2>
          <form className="rv form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
            <div className="types">{ENQUIRIES.map(([t]) => <button type="button" key={t} className={type === t ? 'on' : ''} onClick={() => setType(t)}>{t}</button>)}</div>
            <input required placeholder="Your name" aria-label="Your name" />
            <input required type="email" placeholder="Email" aria-label="Email" />
            <textarea required rows={2} placeholder={`Tell us about your ${type.toLowerCase()} project`} aria-label="Message" />
            <button className="pill solid" type="submit">Start a Project</button>
            {sent && <p className="demo" role="status">Thanks — this form is a front-end demo, nothing has been sent.</p>}
          </form>
          <footer className="foot"><span>© 2026 FREQ</span><span>freqcreative.com</span><Link href="/works">Works</Link></footer>
        </section>
      </main>
    </div>
  )
}
