// The page body, as static markup: ui.js and dice.js drive it through the DOM.
export const HTML = `
<section class="hero" id="top">
  <canvas id="dice" class="dice-canvas" aria-hidden="true"></canvas>
  <header class="top">
    <a class="logo reveal" href="#top" aria-label="FREQ">FREQ</a>
    <nav class="reveal" style="--i:1">
      <a class="btn cta" href="#start">Start a Project</a>
      <button class="btn dark" id="menuBtn" aria-expanded="false" aria-controls="menu"><b>≈</b> <span>Menu</span></button>
    </nav>
  </header>

  <h1><span class="reveal" style="--i:1">Find y<span class="o"><span class="ol">o</span><i class="od"></i></span>ur</span><span class="reveal" style="--i:3"><b id="rline"><span class="o"><span class="ol">o</span><i class="od"></i></span>wn signal</b></span></h1>

  <div class="info" id="heroInfo">
    <p class="sub reveal" style="--i:5">Digital and creative studio with a curated talent roster and a public universe</p>
    <p class="mid reveal" style="--i:6">FREQ brings digital problem-solving and visual storytelling together — websites, apps, film, campaigns and everything in between.</p>
  </div>

  <div class="loader" aria-live="polite"><span>Tuning the signal</span><span id="pct">0%</span></div>

  <div class="menu" id="menu">
    <div>
      <a href="#idea"><span class="ln"><span class="ln-i" style="--l:0">The idea</span></span><sup>01</sup></a>
      <a href="#cases"><span class="ln"><span class="ln-i" style="--l:1">Services</span></span><sup>02</sup></a>
      <a href="#how"><span class="ln"><span class="ln-i" style="--l:2">How it works</span></span><sup>03</sup></a>
      <a href="/works"><span class="ln"><span class="ln-i" style="--l:3">Works</span></span><sup>04</sup></a>
      <a href="#start"><span class="ln"><span class="ln-i" style="--l:4">Get started</span></span><sup>05</sup></a>
    </div>
    <small>FREQ — freqcreative.com</small>
  </div>
</section>

<section class="idea" id="idea">
  <div class="receipt" id="receipt" aria-live="polite">
    <div class="rule"></div>
    <span class="label fade">(00) Your roll</span>
    <div>
      <h3 class="ln"><span class="ln-i">You just rolled <b id="rcN">0</b> dice. Total: <b id="rcT">0</b>.</span></h3>
      <p class="fade" style="--d:.5s" id="rcP"></p>
    </div>
  </div>
  <span class="label fade io">(01) The idea</span>
  <p class="big io" data-lines>Every brief is a roll of the dice. FREQ plays digital and creative together — so the work is <em>distinctive, never generic</em>.</p>
  <div class="stats io">
    <div class="stat" style="--s:0"><div class="rule" style="--d:calc(var(--s)*.5s)"></div><b class="ln"><span class="ln-i" style="--d:calc(var(--s)*.5s + .35s)" data-count="2" data-cd="350">2</span></b><p data-lines style="--d:calc(var(--s)*.5s + .8s)">clear paths in: Digital and Creative</p></div>
    <div class="stat" style="--s:1"><div class="rule" style="--d:calc(var(--s)*.5s)"></div><b class="ln"><span class="ln-i" style="--d:calc(var(--s)*.5s + .35s)" data-count="10" data-suf="+" data-cd="850">10+</span></b><p data-lines style="--d:calc(var(--s)*.5s + .8s)">disciplines in the curated talent roster</p></div>
    <div class="stat" style="--s:2"><div class="rule" style="--d:calc(var(--s)*.5s)"></div><b class="ln"><span class="ln-i" style="--d:calc(var(--s)*.5s + .35s)" data-count="1" data-cd="1350">1</span></b><p data-lines style="--d:calc(var(--s)*.5s + .8s)">public creative universe for selected work</p></div>
  </div>
</section>

<section class="sim" id="simulator">
  <div class="sim-head">
    <span class="label fade">(02) Try it</span>
    <div>
      <h2 data-lines style="--d:.1s">One roll tells you nothing.<br>A thousand tell you everything.</h2>
      <p data-lines style="--d:.45s">Roll a few dice and the result looks random. Keep rolling and a shape appears — the same way a brand finds its frequency.</p>
    </div>
  </div>
  <div class="controls fade" style="--d:.7s">
    <div><span class="label">Dice</span><button class="pill" data-n="1">1</button><button class="pill" data-n="2" aria-pressed="true">2</button><button class="pill" data-n="3">3</button></div>
    <div><button class="pill" data-roll="1">→ Roll once</button><button class="pill" data-roll="1000">→ Roll ×1,000</button><button class="pill" data-roll="0">Reset</button></div>
  </div>
  <div class="hist" id="hist"></div>
  <div class="rule" style="--d:.8s"></div>
  <div class="axis fade" id="axis" style="--d:1s"></div>
  <div class="read fade" style="--d:1.1s">
    <div><b id="rRolls">0</b><span>rolls so far</span></div>
    <div><b id="rMode">—</b><span>most likely total</span></div>
    <div><b id="rMean">—</b><span>average total</span></div>
  </div>
</section>

<section class="how" id="how">
  <div class="how-head io"><span class="label fade">(03) How it works</span><h2 data-lines style="--d:.1s">Three moves<br>from brief to launch</h2></div>
  <div class="steps io" id="steps">
    <canvas id="stepDice" aria-hidden="true"></canvas>
    <div class="step" style="--s:0">
      <div class="rule" style="--d:calc(var(--s)*.5s)"></div>
      <div class="die-slot" data-v="1"><svg viewBox="0 0 72 72"><rect width="72" height="72" rx="7.7" fill="#ff35e3"/><circle cx="36" cy="36" r="6.3" fill="#ffffff"/></svg></div>
      <h3 data-lines style="--d:calc(var(--s)*.5s + 1.7s)">Brief</h3><p data-lines style="--d:calc(var(--s)*.5s + 1.85s)">Tell us what you want and what you don't know yet. Digital problem-solving and visual storytelling start from the same conversation.</p>
    </div>
    <div class="step" style="--s:1">
      <div class="rule" style="--d:calc(var(--s)*.5s)"></div>
      <div class="die-slot" data-v="2"><svg viewBox="0 0 72 72"><rect width="72" height="72" rx="7.7" fill="#ff4e52"/><circle cx="19.4" cy="19.4" r="6.3" fill="#ffffff"/><circle cx="52.6" cy="52.6" r="6.3" fill="#ffffff"/></svg></div>
      <h3 data-lines style="--d:calc(var(--s)*.5s + 1.7s)">Create</h3><p data-lines style="--d:calc(var(--s)*.5s + 1.85s)">Digital and Creative work as one team: websites, apps, film, campaigns, photography, motion and 3D/CGI/VFX.</p>
    </div>
    <div class="step" style="--s:2">
      <div class="rule" style="--d:calc(var(--s)*.5s)"></div>
      <div class="die-slot" data-v="3"><svg viewBox="0 0 72 72"><rect width="72" height="72" rx="7.7" fill="#ffb923"/><circle cx="19.4" cy="19.4" r="6.3" fill="#0f0f0f"/><circle cx="36" cy="36" r="6.3" fill="#0f0f0f"/><circle cx="52.6" cy="52.6" r="6.3" fill="#0f0f0f"/></svg></div>
      <h3 data-lines style="--d:calc(var(--s)*.5s + 1.7s)">Launch</h3><p data-lines style="--d:calc(var(--s)*.5s + 1.85s)">Ship with clear credits, a project home in Work and the talent behind it on the roster.</p>
    </div>
  </div>
</section>

<section class="cases" id="cases">
  <div class="cases-head io"><span class="label fade">(04) Services</span><h2 data-lines style="--d:.1s">One brand,<br>four ways in</h2></div>
  <div class="io">
    <div class="rule"></div>
    <div class="row" style="--c:#ff98e7;--d:.15s"><h3 class="ln"><span class="ln-i">Digital</span></h3><b class="ln"><span class="ln-i">Apps &amp; AI</span></b><p data-lines>Websites, apps, digital products, AI workflows, automation, integrations and optimisation.</p></div>
    <div class="rule" style="--d:.2s"></div>
    <div class="row" style="--c:#ff4e52;--d:.35s"><h3 class="ln"><span class="ln-i">Creative</span></h3><b class="ln"><span class="ln-i">Film &amp; motion</span></b><p data-lines>Film, campaigns, photography, motion, 3D/CGI/VFX, design, events and activations.</p></div>
    <div class="rule" style="--d:.4s"></div>
    <div class="row" style="--c:#b6adff;--d:.55s"><h3 class="ln"><span class="ln-i">Talent</span></h3><b class="ln"><span class="ln-i">Curated roster</span></b><p data-lines>Selected collaborators and creative professionals, connected to the Creative offering.</p></div>
    <div class="rule" style="--d:.6s"></div>
    <div class="row" style="--c:#ffb923;--d:.75s"><h3 class="ln"><span class="ln-i">Universe</span></h3><b class="ln"><span class="ln-i">Public archive</span></b><p data-lines>A creative gallery of selected work from FREQ and the wider community, with a moderated way to submit yours.</p></div>
    <div class="rule" style="--d:.8s"></div>
  </div>
</section>

<section class="end io" id="start">
  <div class="end-top"><span class="label fade">(05) Get started</span><span class="foot fade" style="--d:.1s">© 2026 FREQ — freqcreative.com</span></div>
  <h2><span class="ln"><span class="ln-i" style="--d:.15s">Say hello</span></span><span class="ln"><span class="ln-i" style="--d:.3s">to FREQ</span></span></h2>
  <div class="end-row fade" style="--d:.6s">
    <div><a class="btn cta" href="#top">Start a Project</a><button class="btn ghost" id="reroll">↻ Roll again</button></div>
    <p class="tally off" id="tally"><span>On the table:</span> <b id="tlN">0</b> dice <span>· total</span> <b id="tlT">0</b></p>
  </div>
</section>
`
