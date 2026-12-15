"use client";

import { useState } from "react";

const features = [
  {
    number: "01",
    title: "Your characters, remembered",
    description:
      "Build a cast once and keep their faces, outfits, and personalities consistent from scene to scene.",
  },
  {
    number: "02",
    title: "Scenes that connect",
    description:
      "Create short clips that feel like one continuous story, then bring them together into a longer film.",
  },
  {
    number: "03",
    title: "Made for storytellers",
    description:
      "Shape comedy, drama, romance, and Nollywood-inspired stories with a simple creative workflow.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#" aria-label="TIMO AI STUDIO home">
          <span className="brand-mark">T</span>
          <span>TIMO <b>AI STUDIO</b></span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
        <div className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="/login" onClick={() => setMenuOpen(false)}>Sign in / Create account</a>
          <a className="nav-cta" href="mailto:hello@timoaistudio.com?subject=TIMO%20AI%20STUDIO%20early%20access">
            Get early access <span>↗</span>
          </a>
        </div>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> THE NEXT SCENE STARTS HERE</div>
          <h1>Your story.<br /><span>Your movie.</span><br />Your imagination.</h1>
          <p className="hero-text">
            Create cinematic AI videos with characters who stay consistent,
            scenes that connect, and stories worth watching.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#how-it-works">Explore the studio <span>→</span></a>
            <a className="text-link" href="#features">See what you can create</a>
          </div>
          <div className="hero-note"><span className="note-icon">✦</span> Built for creators, storytellers, and filmmakers.</div>
        </div>

        <div className="studio-preview" aria-label="Preview of the TIMO AI STUDIO workspace">
          <div className="preview-top">
            <div className="window-dots"><i /><i /><i /></div>
            <span>YOUR CREATIVE WORKSPACE</span>
            <span className="preview-status">DEMO PREVIEW</span>
          </div>
          <div className="preview-scene">
            <div className="scene-glow" />
            <div className="scene-label">SCENE 01 · THE OPENING</div>
            <div className="scene-art">
              <div className="sun" />
              <div className="horizon" />
              <div className="silhouette silhouette-one" />
              <div className="silhouette silhouette-two" />
            </div>
            <div className="scene-caption">
              <span className="caption-tag">CINEMATIC STORY</span>
              <strong>Every great story begins with a scene.</strong>
            </div>
          </div>
          <div className="preview-bottom">
            <div className="preview-stat"><span className="stat-icon">◈</span><div><b>Character library</b><small>Keep your cast consistent</small></div></div>
            <div className="preview-stat"><span className="stat-icon">▤</span><div><b>Scene builder</b><small>Build your story step by step</small></div></div>
            <div className="preview-stat"><span className="stat-icon">▶</span><div><b>Movie timeline</b><small>Bring scenes together</small></div></div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="wrap trust-inner">
          <span>ONE CREATIVE SPACE</span><i />
          <span>CHARACTER CONTINUITY</span><i />
          <span>CINEMATIC STORYTELLING</span><i />
          <span>BUILT FOR CREATORS</span>
        </div>
      </section>

      <section className="features-section wrap" id="features">
        <div className="section-heading">
          <div className="eyebrow">MORE THAN A VIDEO GENERATOR</div>
          <h2>Turn separate clips into<br /><span>one connected story.</span></h2>
          <p>A creative workspace designed around the things that make a film feel real: its cast, its scenes, and its story.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div className="feature-symbol">{feature.number === "01" ? "◉" : feature.number === "02" ? "⌁" : "✧"}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="wrap how-inner">
          <div>
            <div className="eyebrow">A SIMPLE CREATIVE FLOW</div>
            <h2>From first idea<br />to <span>final scene.</span></h2>
            <p className="how-copy">The studio is being built to make AI filmmaking easier to plan, create, and manage — even if you are starting with just an idea.</p>
          </div>
          <div className="steps">
            <div className="step"><span>1</span><div><b>Create your project</b><p>Start with a story idea and give your movie a name.</p></div></div>
            <div className="step"><span>2</span><div><b>Build your cast</b><p>Add character references and define how each person should look.</p></div></div>
            <div className="step"><span>3</span><div><b>Create connected scenes</b><p>Work through your scenes and keep the details consistent.</p></div></div>
            <div className="step"><span>4</span><div><b>Bring your movie together</b><p>Organise your clips into a story ready to share.</p></div></div>
          </div>
        </div>
      </section>

      <section className="closing wrap">
        <div className="closing-card">
          <div className="eyebrow">TIMO AI STUDIO</div>
          <h2>Lights. Camera.<br /><span>Your imagination.</span></h2>
          <p>We are building a new home for the next generation of storytellers.</p>
          <a className="button button-primary" href="mailto:hello@timoaistudio.com?subject=Keep%20me%20updated">Keep me updated <span>→</span></a>
          <div className="closing-orbit orbit-one" />
          <div className="closing-orbit orbit-two" />
        </div>
      </section>

      <footer className="footer wrap">
        <a className="brand" href="#"><span className="brand-mark">T</span><span>TIMO <b>AI STUDIO</b></span></a>
        <span>© {new Date().getFullYear()} TIMO AI STUDIO. Built for big stories.</span>
      </footer>
    </main>
  );
}
