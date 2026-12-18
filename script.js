const SITE_VERSION = 'v2.7.0';

(function syncSiteVersion() {
  document.querySelectorAll('.site-version').forEach(el => {
    el.textContent = SITE_VERSION;
  });
})();

function applySection(name) {
  const target = name && document.getElementById(name);
  if (!target || !target.classList.contains('section')) return false;
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  target.classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l => {
    const isCurrent = l.dataset.section === name;
    l.classList.toggle('active', isCurrent);
    if (isCurrent) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  return true;
}

function transitionTo(fn) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && typeof document.startViewTransition === 'function') {
    document.startViewTransition(fn);
  } else {
    fn();
  }
}

function showSection(name, options) {
  const target = name && document.getElementById(name);
  if (!target || !target.classList.contains('section')) return;
  const updateHash = !options || options.updateHash !== false;
  const targetHash = '#' + name;
  const commit = () => {
    if (!applySection(name)) return;
    if (updateHash && location.hash !== targetHash) {
      history.pushState({ section: name }, '', targetHash);
    }
  };
  if (target.classList.contains('active')) {
    commit();
    return;
  }
  transitionTo(commit);
}

document.addEventListener('click', e => {
  const link = e.target.closest('.nav-link[data-section]');
  if (!link) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  showSection(link.dataset.section);
});

(function bindNavBrand() {
  const brand = document.querySelector('.nav-name[data-section]');
  if (!brand) return;
  brand.addEventListener('click', () => showSection(brand.dataset.section));
  brand.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      showSection(brand.dataset.section);
    }
  });
})();

// ── HIDDEN MEME SOUNDBOARD ──
(function () {

  // ── synth fallback ──
  let _ctx = null;
  function ctx() {
    if (!_ctx || _ctx.state === 'closed') _ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (_ctx.state === 'suspended') _ctx.resume();
    return _ctx;
  }
  function note(freq, t, dur, type, freqEnd, vol) {
    const c = ctx(), osc = c.createOscillator(), g = c.createGain();
    osc.connect(g); g.connect(c.destination);
    osc.type = type || 'sine'; vol = vol || 0.3;
    osc.frequency.setValueAtTime(freq, c.currentTime + t);
    if (freqEnd != null) osc.frequency.linearRampToValueAtTime(Math.max(freqEnd, 1), c.currentTime + t + dur);
    g.gain.setValueAtTime(vol, c.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t + dur);
    osc.start(c.currentTime + t); osc.stop(c.currentTime + t + dur + 0.05);
  }

  // ── cached audio, optional volume ──
  function mp3(url, vol) {
    const a = new Audio(url);
    if (vol !== undefined) a.volume = vol;
    return () => { a.currentTime = 0; a.play().catch(() => {}); };
  }

  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── visual helpers ──
  function overlay(color, dur) {
    if (prefersReducedMotion()) return;
    const el = document.createElement('div');
    el.style.cssText = `position:fixed;inset:0;background:${color};z-index:99990;pointer-events:none;opacity:1;transition:opacity ${dur}ms ease;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = '0'; }));
    setTimeout(() => el.remove(), dur + 100);
  }
  function shake(intensity, dur) {
    if (prefersReducedMotion()) return;
    const start = Date.now();
    function step() {
      if (Date.now() - start >= dur) { document.body.style.transform = ''; return; }
      document.body.style.transform = `translate(${(Math.random()-.5)*intensity*2}px,${(Math.random()-.5)*intensity*2}px)`;
      requestAnimationFrame(step);
    }
    step();
    setTimeout(() => { document.body.style.transform = ''; }, dur + 50);
  }
  function bodyFilter(filter, dur) {
    if (prefersReducedMotion()) return;
    document.body.style.transition = `filter ${dur/2}ms ease`;
    document.body.style.filter = filter;
    setTimeout(() => { document.body.style.filter = ''; }, dur / 2);
    setTimeout(() => { document.body.style.transition = ''; }, dur);
  }
  function bodyTransform(transform, dur) {
    if (prefersReducedMotion()) return;
    document.body.style.transition = `transform ${dur/2}ms ease`;
    document.body.style.transform = transform;
    setTimeout(() => { document.body.style.transform = ''; }, dur / 2);
    setTimeout(() => { document.body.style.transition = ''; }, dur);
  }
  function flashbangFx() {
    if (prefersReducedMotion()) return;
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;background:white;z-index:99995;pointer-events:none;opacity:1;transition:opacity 1.6s ease;';
    document.body.style.filter = 'blur(5px)';
    document.body.style.transition = 'filter 1.6s ease';
    document.body.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; document.body.style.filter = ''; }, 120);
    setTimeout(() => { el.remove(); document.body.style.transition = ''; }, 1800);
  }
  function confetti() {
    if (prefersReducedMotion()) return;
    const cols = ['#ff0','#0f0','#f0f','#0ff','#f60','#fff','#ffd700'];
    for (let i = 0; i < 40; i++) {
      const el = document.createElement('div');
      el.style.cssText = `position:fixed;top:-12px;left:${Math.random()*100}vw;width:8px;height:8px;background:${cols[Math.floor(Math.random()*cols.length)]};z-index:99990;pointer-events:none;animation:meme-fall ${.7+Math.random()*1.2}s ease forwards;transform:rotate(${Math.random()*360}deg);`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2200);
    }
  }
  function goldStars() {
    if (prefersReducedMotion()) return;
    for (let i = 0; i < 24; i++) {
      const el = document.createElement('div');
      el.textContent = '★';
      el.style.cssText = `position:fixed;bottom:0;left:${Math.random()*100}vw;font-size:${1+Math.random()*1.5}rem;color:#ffd700;z-index:99990;pointer-events:none;animation:meme-rise ${.7+Math.random()}s ease forwards;text-shadow:0 0 8px #ffd700;`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2000);
    }
  }
  function popText(text, color) {
    if (prefersReducedMotion()) return;
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);font-family:'IBM Plex Mono',monospace;font-size:3rem;font-weight:700;color:${color||'#fff'};z-index:99993;pointer-events:none;transition:transform .25s ease,opacity .25s ease;text-shadow:0 0 24px ${color||'rgba(255,255,255,.6)'};white-space:nowrap;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = 'translate(-50%,-50%) scale(1)'; }));
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%,-50%) scale(1.4)'; }, 800);
    setTimeout(() => el.remove(), 1100);
  }
  function flicker() {
    if (prefersReducedMotion()) return;
    const cols = ['rgba(255,0,0,.35)','rgba(0,255,0,.3)','rgba(0,100,255,.3)','rgba(255,255,0,.3)','rgba(255,0,255,.3)'];
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:99990;pointer-events:none;';
    document.body.appendChild(el);
    let i = 0;
    const iv = setInterval(() => { el.style.background = cols[i++ % cols.length]; if (i > 14) { clearInterval(iv); el.remove(); } }, 70);
  }
  function droopPage() {
    bodyFilter('sepia(90%)', 1200);
    bodyTransform('rotate(-3deg) translateY(8px)', 1200);
  }
  function minusHP() {
    overlay('rgba(255,0,0,0.45)', 300);
    shake(8, 400);
    const el = document.createElement('div');
    el.textContent = '-10 HP';
    el.style.cssText = `position:fixed;top:38%;left:50%;transform:translateX(-50%);font-family:'IBM Plex Mono',monospace;font-size:2.2rem;font-weight:700;color:#ff2222;z-index:99993;pointer-events:none;text-shadow:2px 2px 0 #000,3px 3px 0 #000;animation:meme-rise 0.9s ease forwards;`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }
  function imposterScreen() {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;background:#0d0000;z-index:99993;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2rem;animation:appear 0.25s ease;';
    el.innerHTML = `<div style="font-size:5rem;line-height:1;">ඞ</div><div style="font-family:'IBM Plex Mono',monospace;font-size:2rem;color:#cc0000;font-weight:700;letter-spacing:0.08em;">YOU ARE THE IMPOSTOR.</div><div style="font-family:'IBM Plex Mono',monospace;font-size:0.8rem;color:#660000;letter-spacing:0.15em;">0 TASKS REMAINING</div>`;
    document.body.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity 0.5s'; el.style.opacity = '0'; }, 2600);
    setTimeout(() => el.remove(), 3200);
  }

  // ── amogus: strictly alternating vent / eject ──
  let amogusToggle = false;
  function amogusAnimation() {
    const isEject = amogusToggle;
    amogusToggle = !amogusToggle;
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;background:#000010;z-index:99993;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;animation:appear 0.25s ease;';
    el.innerHTML = isEject
      ? `<div style="font-family:'IBM Plex Mono',monospace;font-size:0.85rem;color:#aaa;letter-spacing:0.12em;">EMERGENCY MEETING</div><div style="font-size:3rem;animation:meme-eject 2s ease forwards;display:inline-block;margin:1rem 0;">ඞ 🚀</div><div style="font-family:'IBM Plex Mono',monospace;font-size:1rem;color:#fff;">sai was not The Impostor.</div><div style="font-family:'IBM Plex Mono',monospace;font-size:0.7rem;color:#555;margin-top:0.3rem;">1 Impostor remains.</div>`
      : `<div style="font-size:3.5rem;animation:meme-vent 1.5s ease forwards;display:inline-block;">ඞ</div><div style="font-family:'IBM Plex Mono',monospace;font-size:0.85rem;color:#555;margin-top:1rem;">*venting...*</div>`;
    document.body.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity 0.5s'; el.style.opacity = '0'; }, 2600);
    setTimeout(() => el.remove(), 3200);
  }

  // ── sadge: hamster violin overlay ──
  function hamsterViolin() {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:99993;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.4rem;animation:appear 0.3s ease;pointer-events:none;';
    el.innerHTML = `<div style="font-size:5rem;animation:meme-violin-sway 0.45s ease-in-out infinite alternate;display:inline-block;">🐹</div><div style="font-size:2rem;margin-top:-0.4rem;">🎻</div><div style="font-family:'IBM Plex Mono',monospace;font-size:0.72rem;color:#888;font-style:italic;margin-top:0.6rem;letter-spacing:0.08em;">♪ &nbsp; sad violin &nbsp; ♪</div>`;
    document.body.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity 0.5s'; el.style.opacity = '0'; }, 2500);
    setTimeout(() => el.remove(), 3100);
  }

  // ── nooo: cursor text shrinks over voice note duration ──
  function noooCursorAnim() {
    const cur = document.getElementById('terminal-cursor');
    if (!cur) return;
    const stages = ['nooooooo','noooooo','nooooo','noooo','nooo','noo','no'];
    cur.style.background   = 'transparent';
    cur.style.width        = 'auto';
    cur.style.height       = 'auto';
    cur.style.fontSize     = '0.8rem';
    cur.style.lineHeight   = '1.8';
    cur.style.animation    = 'none';
    cur.style.opacity      = '1';
    cur.style.mixBlendMode = 'normal';
    cur.style.color        = '#ff3333';
    stages.forEach((text, i) => {
      setTimeout(() => { if (activeWord === 'nooo') cur.textContent = text; }, i * 380);
    });
    setTimeout(() => {
      if (activeWord !== 'nooo') return;
      cur.textContent        = '';
      cur.style.background   = cur.style.width  = cur.style.height = '';
      cur.style.fontSize     = cur.style.lineHeight = cur.style.animation = '';
      cur.style.opacity      = cur.style.color  = cur.style.mixBlendMode = '';
    }, stages.length * 380 + 300);
  }

  // ── omg: aim board ──
  let omgTarget = null;
  function spawnAimBoard() {
    if (omgTarget || activeWord !== 'omg') return;
    const x = 8 + Math.random() * 74, y = 12 + Math.random() * 68;
    const el = document.createElement('div');
    el.id = 'meme-aim-board';
    el.innerHTML = `<div class="aim-h"></div><div class="aim-v"></div><div class="aim-dot"></div>`;
    el.style.cssText = `position:fixed;left:${x}vw;top:${y}vh;width:64px;height:64px;border:2.5px solid #ff2200;border-radius:50%;z-index:99993;display:flex;align-items:center;justify-content:center;animation:aim-pulse 0.35s ease infinite alternate;`;
    document.body.appendChild(el);
    omgTarget = el;
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (SOUNDS['omg']) SOUNDS['omg']();
      el.remove(); omgTarget = null;
      setTimeout(() => spawnAimBoard(), 700);
    });
    setTimeout(() => {
      if (omgTarget !== el) return;
      el.style.transition = 'opacity 0.3s'; el.style.opacity = '0';
      setTimeout(() => { el.remove(); omgTarget = null; setTimeout(() => spawnAimBoard(), 800); }, 350);
    }, 2000);
  }

  // ── trail system ──
  let trailHandler = null, lastTrail = 0;
  function setTrail(type) {
    if (trailHandler) { document.removeEventListener('mousemove', trailHandler); trailHandler = null; }
    if (!type) return;
    trailHandler = e => {
      const now = Date.now();
      if (now - lastTrail < 55) return;
      lastTrail = now;
      const el = document.createElement('div');
      if (type === 'fart') {
        el.textContent = '💨';
        const off = (Math.random() - 0.5) * 18;
        el.style.cssText = `position:fixed;left:${e.clientX+off}px;top:${e.clientY+off}px;font-size:${0.75+Math.random()*0.7}rem;z-index:99985;pointer-events:none;opacity:0.65;transition:all ${0.55+Math.random()*0.35}s ease;`;
        document.body.appendChild(el);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          el.style.opacity = '0';
          el.style.transform = `translate(${(Math.random()-.5)*25}px,${-15-Math.random()*20}px)`;
        }));
      } else if (type === 'sadge') {
        el.textContent = '💧';
        el.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;font-size:0.65rem;z-index:99985;pointer-events:none;opacity:0.75;transition:all 0.5s ease;`;
        document.body.appendChild(el);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          el.style.opacity = '0'; el.style.transform = 'translateY(28px)';
        }));
      }
      setTimeout(() => el.remove(), 900);
    };
    document.addEventListener('mousemove', trailHandler);
  }

  // ── cursor system ──
  const CURSORS = {
    'faaah':'⚡','bruh':'💀','bonk':'🍗','pipes':'📏','nani':'🥷',
    'yeet':'🏌🏾','sus':'ඞ','amogus':'ඞ','gg':'🎮',
    'undertaker':'⚰️','messi':'⚽','xqc':'👃','lizard':'🦎',
  };
  function setCursor(word) {
    const cur = document.getElementById('terminal-cursor');
    if (!cur) return;
    const emoji = word ? CURSORS[word] : null;
    if (emoji) {
      cur.textContent    = emoji;
      cur.style.background   = 'transparent';
      cur.style.width        = 'auto';
      cur.style.height       = 'auto';
      cur.style.fontSize     = '1.5rem';
      cur.style.lineHeight   = '1';
      cur.style.animation    = 'none';
      cur.style.opacity      = '1';
      cur.style.mixBlendMode = 'normal';
    } else {
      cur.textContent        = '';
      cur.style.background   = cur.style.width  = cur.style.height = '';
      cur.style.fontSize     = cur.style.lineHeight = cur.style.animation = '';
      cur.style.opacity      = cur.style.mixBlendMode = '';
    }
  }

  // ── sounds ──
  const SOUNDS = {
    'faaah':      mp3('https://www.myinstants.com/media/sounds/fahhh_KcgAXfs.mp3'),
    'fart':       mp3('https://www.myinstants.com/media/sounds/fart-with-reverb.mp3'),
    'bruh':       mp3('https://www.myinstants.com/media/sounds/movie_1.mp3'),
    'oof':        mp3('https://www.myinstants.com/media/sounds/roblox-death-sound_1.mp3'),
    'bonk':       mp3('https://www.myinstants.com/media/sounds/bonk_BEtiM8g.mp3'),
    'pipes':      mp3('https://www.myinstants.com/media/sounds/metal-pipe-go-bonk.mp3', 0.35),
    'nani':       mp3('https://www.myinstants.com/media/sounds/nani_nXW4gbB.mp3', 0.4),
    'yeet':       mp3('https://www.myinstants.com/media/sounds/yeet_znS2yxt.mp3'),
    'sus':        mp3('https://www.myinstants.com/media/sounds/53b1bab6-a8c3-4a1a-82db-7110ce1c29ef_6KNDGWD.mp3'),
    'amogus':     mp3('https://www.myinstants.com/media/sounds/record-online-voice-recorder_kIwejRI.mp3'),
    'gg':         mp3('https://www.myinstants.com/media/sounds/gg.mp3'),
    'undertaker': mp3('https://www.myinstants.com/media/sounds/undertaker-bell-repeat.mp3'),
    'messi':      mp3('https://www.myinstants.com/media/sounds/vpuxsya-vgi-00_00_03.mp3'),
    'xqc':        mp3('https://www.myinstants.com/media/sounds/sem-titulo_8HSgutI.mp3'),
    'sadge':      mp3('https://www.myinstants.com/media/sounds/sad-hamster.mp3'),
    'nooo':       mp3('https://www.myinstants.com/media/sounds/no-god-please-no-noooooooooo.mp3'),
    'omg':        mp3('https://www.myinstants.com/media/sounds/inhuman-reactions_1.mp3'),
    'lol':        mp3('https://www.myinstants.com/media/sounds/running.mp3', 0.4),
    'lizard':     mp3('https://www.myinstants.com/media/sounds/lizard-button.mp3'),
    'flashbang':  mp3('https://www.myinstants.com/media/sounds/throwing-flashbang-sound-effect-cs-go.mp3'),
  };

  // ── visual effects (screen/body) ──
  const EFFECTS = {
    'faaah':      () => { overlay('rgba(255,255,100,0.3)', 500); shake(4, 300); },
    'fart':       null,
    'bruh':       () => bodyFilter('grayscale(100%)', 1400),
    'oof':        minusHP,
    'bonk':       () => { overlay('rgba(255,140,0,0.45)', 350); shake(8, 200); },
    'pipes':      () => { bodyTransform('rotate(6deg)', 500); overlay('rgba(150,150,150,0.2)', 300); },
    'nani':       () => bodyTransform('scaleX(-1)', 700),
    'yeet':       () => bodyTransform('translateX(40px) rotate(3deg)', 400),
    'sus':        imposterScreen,
    'amogus':     amogusAnimation,
    'gg':         () => { confetti(); overlay('rgba(0,200,100,0.2)', 500); },
    'undertaker': () => overlay('rgba(0,0,0,0.85)', 2200),
    'messi':      () => { overlay('rgba(255,215,0,0.35)', 700); popText('🐐', '#ffd700'); goldStars(); },
    'xqc':        flicker,
    'sadge':      () => { droopPage(); hamsterViolin(); },
    'nooo':       () => { shake(12, 900); bodyFilter('brightness(0.6)', 900); },
    'omg':        null,
    'lol':        () => {
      const ys = ['-12px','0','-7px','0','-3px','0'];
      ys.forEach((y,i) => setTimeout(() => {
        document.body.style.transform = `translateY(${y})`;
        if (i === ys.length-1) setTimeout(() => { document.body.style.transform = ''; }, 80);
      }, i * 90));
    },
    'lizard':     null,
    'flashbang':  flashbangFx,
  };

  // ── per-click odds of screen effect after first guaranteed ──
  const ODDS = {
    'nani':1/20, 'yeet':1/10, 'sus':1/15,  'amogus':1/10,
    'gg':1/10,   'undertaker':1/10, 'nooo':1/20, 'flashbang':1/15,
    'sadge':1/10,
  };

  // ── always-on per-click (cursor anims etc., not gated by odds) ──
  const ALWAYS = {
    'nooo': noooCursorAnim,
  };

  const REACTIONS = {
    'faaah':'FAAAH ⚡', 'fart':'fart 💨',    'bruh':'bruh 💀',    'oof':'OOF 😬',
    'bonk':'BONK 🍗',   'pipes':'pipes 📏',  'nani':'NANI 🥷',    'yeet':'YEET 🏌🏾',
    'sus':'impostor ඞ', 'amogus':'amogus ඞ', 'gg':'GG 🎮',        'undertaker':'⚰️',
    'messi':'MESSI ⚽',  'xqc':'xQc 👃',      'sadge':'sadge 😢',  'nooo':'NOOOO 😱',
    'omg':'OMG 🎯',     'lol':'lol 😂',      'lizard':'🦎',       'flashbang':'FLASHBANG 💥',
  };

  // ── first-open disclaimer (epilepsy / flash warning) ──
  function showDisclaimer(callback) {
    if (localStorage.getItem('meme_disc')) { callback(); return; }
    localStorage.setItem('meme_disc', '1');
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;background:rgba(17,16,9,0.97);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.1rem;padding:2rem;animation:appear 0.2s ease;';
    const title = document.createElement('div');
    title.style.cssText = 'font-family:"IBM Plex Mono",monospace;font-size:0.65rem;color:#d4894a;letter-spacing:0.1em;';
    title.textContent = '// secret.wav — before you proceed';
    const msg = document.createElement('div');
    msg.style.cssText = 'font-family:"IBM Plex Mono",monospace;font-size:0.82rem;color:#ede8dc;max-width:380px;text-align:center;line-height:1.9;';
    msg.innerHTML = '⚠️ some effects include <span style="color:#d4894a">flashing lights</span>, sudden bright whites, and intense screen shakes.<br><br>if you are photosensitive or prone to epileptic episodes, avoid <span style="color:#d4894a">flashbang</span> and <span style="color:#d4894a">xqc</span> modes.';
    const btn = document.createElement('button');
    btn.style.cssText = 'margin-top:0.4rem;background:#d4894a;color:#111009;border:none;padding:0.5rem 1.5rem;font-family:"IBM Plex Mono",monospace;font-size:0.75rem;font-weight:500;';
    btn.textContent = '→ got it';
    btn.onclick = () => { el.remove(); callback(); };
    el.appendChild(title); el.appendChild(msg); el.appendChild(btn);
    document.body.appendChild(el);
  }

  // ── panel UI ──
  const panel = document.createElement('div');
  panel.id = 'meme-panel';
  const hdr = document.createElement('div'); hdr.className = 'meme-header'; hdr.textContent = '// secret.wav';
  const inputLine = document.createElement('div'); inputLine.className = 'meme-input-line';
  const promptEl = document.createElement('span'); promptEl.className = 'meme-prompt'; promptEl.textContent = '>';
  const input = document.createElement('input');
  input.id = 'meme-input'; input.type = 'text';
  input.setAttribute('autocomplete','off'); input.setAttribute('autocorrect','off'); input.setAttribute('spellcheck','false');
  inputLine.appendChild(promptEl); inputLine.appendChild(input);
  const hintEl = document.createElement('div'); hintEl.className = 'meme-hint';
  hintEl.textContent = '\` to close \xb7 type + enter to activate';
  panel.appendChild(hdr); panel.appendChild(inputLine); panel.appendChild(hintEl);
  document.body.appendChild(panel);

  const indicator = document.createElement('div'); indicator.id = 'meme-indicator';
  document.body.appendChild(indicator);

  // ── state ──
  let activeWord = null, firstEffect = true;
  const TRAILS = { 'fart':'fart', 'sadge':'sadge' };

  function setActive(word) {
    activeWord = word; firstEffect = true;
    setCursor(word);
    setTrail(word ? TRAILS[word] : null);
    if (word === 'omg') setTimeout(spawnAimBoard, 300);
    else if (omgTarget) { omgTarget.remove(); omgTarget = null; }
    if (word) { indicator.textContent = REACTIONS[word] || word; indicator.classList.add('meme-ind-on'); }
    else indicator.classList.remove('meme-ind-on');
  }

  function stopAll() {
    setActive(null);
    document.body.style.transform = document.body.style.filter = '';
    document.body.style.transition = document.body.style.animation = '';
    document.querySelectorAll('#meme-aim-board').forEach(el => el.remove());
    const cur = document.getElementById('terminal-cursor');
    if (cur) {
      cur.textContent        = '';
      cur.style.background   = cur.style.width  = cur.style.height = '';
      cur.style.fontSize     = cur.style.lineHeight = cur.style.animation = '';
      cur.style.opacity      = cur.style.color  = cur.style.mixBlendMode = '';
    }
  }

  function shouldFire() {
    if (firstEffect) { firstEffect = false; return true; }
    return Math.random() < (ODDS[activeWord] || 1/9);
  }

  document.addEventListener('click', e => {
    if (!activeWord || e.target.closest('#meme-panel')) return;
    if (activeWord === 'omg') return; // aim board handles sound
    // always-on per-click (cursor anims etc.)
    if (ALWAYS[activeWord]) ALWAYS[activeWord]();
    // flashbang: both sound + effect gated together
    if (activeWord === 'flashbang') {
      if (shouldFire()) {
        SOUNDS['flashbang']();
        setTimeout(() => flashbangFx(), 1000);
      }
      return;
    }
    // sound plays every click; screen effect delayed 1s with odds
    if (SOUNDS[activeWord]) SOUNDS[activeWord]();
    if (EFFECTS[activeWord] && shouldFire()) {
      const fx = EFFECTS[activeWord];
      setTimeout(() => { if (activeWord) fx(); }, 1000);
    }
  });

  function tryActivate(val) {
    const lower = val.toLowerCase();
    const sorted = Object.keys(SOUNDS).sort((a, b) => b.length - a.length);
    for (const word of sorted) {
      if (lower.includes(word)) {
        setActive(word);
        if (ALWAYS[word]) ALWAYS[word]();
        if (SOUNDS[word]) SOUNDS[word]();
        if (EFFECTS[word]) EFFECTS[word]();
        firstEffect = false; // confirmation already fired it
        panel.classList.add('meme-flash');
        setTimeout(() => panel.classList.remove('meme-flash'), 200);
        return true;
      }
    }
    return false;
  }

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.value.trim().toLowerCase();
      if (val === '' || val === 'stop') { stopAll(); togglePanel(false); return; }
      const matched = tryActivate(input.value);
      if (matched) togglePanel(false);
    }
    if (e.key === 'Escape') { e.preventDefault(); togglePanel(false); }
    if (e.key === '`') { e.preventDefault(); togglePanel(false); }
  });

  let isOpen = false;
  function doOpen() {
    isOpen = true;
    panel.classList.add('meme-open');
    input.value = '';
    hintEl.textContent = activeWord
      ? 'active: ' + (REACTIONS[activeWord] || activeWord) + ' \xb7 enter to change'
      : '\` to close \xb7 type + enter to activate';
    setTimeout(() => input.focus(), 30);
  }
  function togglePanel(force) {
    const opening = force !== undefined ? force : !isOpen;
    if (!opening) { isOpen = false; panel.classList.remove('meme-open'); return; }
    showDisclaimer(doOpen);
  }

  document.addEventListener('keydown', e => {
    if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') && active.id !== 'meme-input') return;
    e.preventDefault();
    togglePanel();
  });

  // ── mobile: 9 taps on nav-name opens panel ──
  (function () {
    const TARGET = 9, WINDOW = 3000;
    let taps = 0, timer = null;
    function resetTaps() { taps = 0; }
    document.addEventListener('touchstart', e => {
      const navName = e.target.closest('.nav-name');
      if (!navName) return;
      taps++;
      clearTimeout(timer);
      timer = setTimeout(resetTaps, WINDOW);
      if (taps >= TARGET) {
        taps = 0; clearTimeout(timer);
        togglePanel();
      }
    }, { passive: true });
  })();
})();

// ── MODULES (live status) ──
const STATUS_MODULES = [
  {
    id: 'sprout',
    name: 'sprout',
    url: 'https://sprout-saiworks.nncs.in/',
    tech: 'posts/sprout.html',
    displayUrl: 'sprout-saiworks.nncs.in',
    stack: 'Java 21 · Spring Boot · Angular · Postgres · NATS · Cloudflare Workers',
    infra: 'two cells: old Android phone + laptop · Cloudflare tunnels',
    route: ['you', 'cloudflare', 'my phone or laptop'],
    desc: 'A simulated stock brokerage in 19 services, live as two cells that take over each other’s customers. Measured: 400 users at p95 under 1 s; a whole cell lost and its customers served again in 176–258 s, with 0 of 7,000 orders lost or doubled.',
  },
  {
    id: 'eventsnap',
    name: 'tasveerlee',
    url: 'https://eventsnap-saiworks.nncs.in/',
    tech: 'https://eventsnap-saiworks.nncs.in/demo/technical',
    displayUrl: 'eventsnap-saiworks.nncs.in',
    stack: 'Next.js · PocketBase · AWS Rekognition · Cloudflare R2',
    infra: 'old Android phone · Cloudflare tunnel',
    route: ['you', 'cloudflare', 'my phone'],
    desc: 'Face-recognition photo delivery for Indian weddings: guests register with a selfie and get a private WhatsApp gallery of the photos they appear in. Formerly eventsnap.',
  },
  {
    id: 'invoicesnap',
    name: 'invoicesnap',
    url: 'https://invoicesnap-saiworks.nncs.in/',
    tech: 'https://invoicesnap-saiworks.nncs.in/demo/technical',
    displayUrl: 'invoicesnap-saiworks.nncs.in',
    stack: 'Next.js · PocketBase · Gemini · @react-pdf/renderer',
    infra: 'old Android phone · Cloudflare tunnel',
    route: ['you', 'cloudflare', 'my phone'],
    desc: 'GST-compliant invoices for Indian freelancers: AI drafts from a description, clients pay by UPI, reminders go out on WhatsApp.',
  },
  {
    id: 'menuqr',
    name: 'menuqr',
    todo: true,
    stack: 'Next.js · Supabase · Razorpay · WhatsApp API',
    desc: 'SaaS platform for restaurants to replace physical menus with QR codes and handle orders via WhatsApp.',
  },
  {
    id: 'staffping',
    name: 'staffping',
    todo: true,
    stack: 'Next.js · Supabase · Razorpay · WhatsApp API',
    desc: 'Shift scheduling and QR code clock-in tool for small businesses with WhatsApp attendance notifications.',
  },
  {
    id: 'waitlistdrop',
    name: 'waitlistdrop',
    url: 'https://waitlist-saiworks.nncs.in/',
    tech: 'https://waitlist-saiworks.nncs.in/demo/technical',
    displayUrl: 'waitlist-saiworks.nncs.in',
    stack: 'Next.js · PocketBase · Radix UI · web-push',
    infra: 'old Android phone · Cloudflare tunnel',
    route: ['you', 'cloudflare', 'my phone'],
    desc: 'Waitlist management with QR codes and web push notifications.',
  },
  {
    id: 'backseat',
    name: 'backseat',
    url: 'https://backseat-saiworks.nncs.in/ping',
    link: '#server',
    displayUrl: '~/server: how the phone runs everything',
    stack: 'Python · Flask · Typer · SSH/SCP · Cloudflare tunnels',
    infra: 'old Android phone · Termux',
    route: ['you', 'cloudflare', 'my phone'],
    desc: 'Turns an old Android phone (Termux) into a personal deploy server with SSH and Cloudflare tunnel support. Its live dashboard shows the phone serving these apps.',
  },
  {
    id: 'homeloan-calc',
    name: 'homeloan-calc',
    url: 'https://loancalc-saiworks.nncs.in/',
    tech: 'posts/homeloancalc.html',
    displayUrl: 'loancalc-saiworks.nncs.in',
    stack: 'React 19 · Vite · hand-written SVG charts · Vitest · PWA',
    infra: 'old Android phone · Cloudflare tunnel',
    route: ['you', 'cloudflare', 'my phone'],
    desc: 'Home loan planner for India: prepayments, step-up EMIs, rate changes and Section 24(b)/80C tax savings per financial year, all in a shareable link. v2.1 adds "Should I switch lenders?": interest saved net of switching costs and the break-even month.',
  },
  {
    id: 'cardrail',
    name: 'cardrail',
    repo: 'https://github.com/SaiNayakk/cardrail',
    docs: 'https://github.com/SaiNayakk/cardrail/blob/main/docs/testing.md',
    stack: 'Java 21 · Spring Boot · ISO 8583 over TCP · Angular · Postgres',
    desc: 'Every party a card payment touches (gateway, acquirer, card network, issuer, and a closed loop) as separate services speaking ISO 8583. CI pre-prod: authorisations at p95 16 ms, zero double captures or refunds, and chaos tests that freeze the issuer and the network mid-payment.',
  },
];

const isPinged = m => !m.todo && !m.repo;

const STATUS_HISTORY_SIZE = 30;

function statusGetHistory(id) {
  try { return JSON.parse(localStorage.getItem('status_h_' + id) || '[]'); } catch { return []; }
}

function statusPushHistory(id, up) {
  let h = statusGetHistory(id);
  h.push(up ? 1 : 0);
  if (h.length > STATUS_HISTORY_SIZE) h = h.slice(-STATUS_HISTORY_SIZE);
  localStorage.setItem('status_h_' + id, JSON.stringify(h));
}

async function statusPingModule(mod) {
  const start = performance.now();
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    await fetch(mod.url, { mode: 'no-cors', cache: 'no-cache', signal: ctrl.signal });
    clearTimeout(t);
    return { up: true, ms: Math.round(performance.now() - start) };
  } catch {
    clearTimeout(t);
    return { up: false, ms: null };
  }
}

function statusRender(states) {
  const grid = document.getElementById('modules-grid');
  if (!grid) return;

  const liveModules = STATUS_MODULES.filter(isPinged);
  const repoModules = STATUS_MODULES.filter(m => m.repo);
  const todoModules = STATUS_MODULES.filter(m => m.todo);

  const renderLive = liveModules.map(mod => {
    const s = states[mod.id] || { status: 'checking', ms: null };
    const history = statusGetHistory(mod.id);

    const dotClass = s.status === 'up' ? 'status-dot-live'
                   : s.status === 'down' ? 'status-dot-down'
                   : 'status-dot-checking';
    const dotChar  = s.status === 'up' ? '●' : s.status === 'down' ? '●' : '○';
    const label    = s.status === 'up' ? 'online' : s.status === 'down' ? 'offline' : 'checking…';
    const latency  = s.ms != null ? `${s.ms}ms` : '—';

    const segs = Array.from({ length: STATUS_HISTORY_SIZE }, (_, i) => {
      const idx = history.length - STATUS_HISTORY_SIZE + i;
      if (idx < 0) return '<span class="status-uptime-seg"></span>';
      return `<span class="status-uptime-seg ${history[idx] ? 'up' : 'down'}"></span>`;
    }).join('');

    const checks = history.length;
    const pct    = checks ? Math.round((history.filter(x => x).length / checks) * 100) : null;
    const uptimeTxt = pct != null
      ? `${pct}% uptime · last ${checks} check${checks > 1 ? 's' : ''}`
      : 'no history yet';

    return `
      <div class="status-card">
        <div class="status-card-header">
          <div class="status-name-group">
            <div class="status-name">${mod.name}</div>
            <div class="status-url">${mod.tech
              ? `<a href="${mod.tech}" target="_blank" rel="noopener">how it's built ↗</a> <span class="status-url-sep">·</span> <a class="status-url-live" href="${mod.url}" target="_blank" rel="noopener">live app ↗</a>`
              : `<a href="${mod.link || mod.url}"${(mod.link || mod.url).startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${mod.displayUrl} ${(mod.link || mod.url).startsWith('#') ? '→' : '↗'}</a>`}</div>
          </div>
          <div class="status-badge">
            <span class="status-indicator ${dotClass}">${dotChar} ${label}</span>
            <span class="status-latency">${latency}</span>
          </div>
        </div>
        <div class="status-divider"></div>
        <div class="status-meta-line status-stack">stack: <span>${mod.stack}</span></div>
        ${mod.route
          ? `<div class="route" role="img" aria-label="route: ${mod.route.join(', then ')}">
               <span class="route-k">route</span>
               <ol class="route-line">${mod.route.map(r => `<li class="${r.includes('phone') ? 'home' : ''}"><i></i><span>${r}</span></li>`).join('')}<b class="route-packet"></b></ol>
             </div>`
          : `<div class="status-meta-line">infra: <span>${mod.infra}</span></div>`}
        <div class="status-meta-line status-desc">desc: <span>${mod.desc}</span></div>
        <div class="status-uptime-bar" title="check history — oldest to newest">${segs}</div>
        <div class="status-uptime-label">${uptimeTxt}</div>
      </div>`;
  }).join('');

  const renderRepo = repoModules.length ? `
    <div class="status-wip-section">
      <span class="status-wip-icon" aria-hidden="true">◇</span>
      <span>code and evidence</span>
    </div>
    ${repoModules.map(mod => `
    <div class="status-card">
      <div class="status-card-header">
        <div class="status-name-group">
          <div class="status-name">${mod.name}</div>
          <div class="status-url"><a href="${mod.docs}" target="_blank" rel="noopener">tests and results ↗</a> <span class="status-url-sep">·</span> <a href="${mod.repo}" target="_blank" rel="noopener">github ↗</a></div>
        </div>
      </div>
      <div class="status-divider"></div>
      <div class="status-meta-line status-stack">stack: <span>${mod.stack}</span></div>
      <div class="status-meta-line status-desc">desc: <span>${mod.desc}</span></div>
    </div>`).join('')}` : '';

  const renderTodo = todoModules.length ? `
    <div class="status-wip-section">
      <span class="status-wip-icon" aria-hidden="true">○</span>
      <span>work in progress</span>
    </div>
    ${todoModules.map(mod => `
    <div class="status-card status-card-todo">
      <div class="status-card-header">
        <div class="status-name-group">
          <div class="status-name">${mod.name}</div>
        </div>
        <div class="status-badge">
          <span class="status-indicator status-dot-checking">○ wip</span>
        </div>
      </div>
      <div class="status-divider"></div>
      <div class="status-meta">
        <div class="status-meta-line">stack: <span>${mod.stack}</span></div>
        <div class="status-meta-line">desc: <span>${mod.desc}</span></div>
      </div>
    </div>`).join('')}` : '';

  grid.innerHTML = renderLive + renderRepo + renderTodo;
}

const _sState = {};
let _sCheckedOnce = false;

async function runStatusChecks() {
  const btn = document.getElementById('status-refresh-btn');
  if (btn) btn.disabled = true;

  STATUS_MODULES.filter(isPinged).forEach(m => { _sState[m.id] = { status: 'checking', ms: null }; });
  statusRender(_sState);

  await Promise.all(STATUS_MODULES.filter(isPinged).map(async mod => {
    const res = await statusPingModule(mod);
    statusPushHistory(mod.id, res.up);
    _sState[mod.id] = { status: res.up ? 'up' : 'down', ms: res.ms };
    statusRender(_sState);
  }));

  const now = new Date();
  const el = document.getElementById('status-last-time');
  if (el) el.textContent = 'last checked: ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  if (btn) btn.disabled = false;
}

// render checking state immediately so placeholder never shows
STATUS_MODULES.filter(isPinged).forEach(m => { _sState[m.id] = { status: 'checking', ms: null }; });
statusRender(_sState);

// kick off actual pings as soon as DOM is ready
document.addEventListener('DOMContentLoaded', runStatusChecks);

// re-run on modules nav click
document.querySelector('a[data-section="modules"]')
  ?.addEventListener('click', () => setTimeout(runStatusChecks, 50));

// re-check every 60s while modules section is active
setInterval(() => {
  const sec = document.getElementById('modules');
  if (sec && sec.classList.contains('active')) runStatusChecks();
}, 60000);

// terminal block cursor (desktop pointer only, disabled under reduced motion)
(function () {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cur = null;
  let touchActive = false;

  function ensureCursor() {
    if (cur) return cur;
    cur = document.createElement('div');
    cur.id = 'terminal-cursor';
    cur.style.opacity = '0';
    document.body.appendChild(cur);
    return cur;
  }

  function syncCursor() {
    const enabled = finePointer.matches && !reducedMotion.matches && !touchActive;
    document.documentElement.classList.toggle('has-custom-cursor', enabled);
    if (enabled) {
      ensureCursor();
    } else if (cur) {
      cur.style.opacity = '0';
    }
  }

  document.addEventListener('pointerdown', e => {
    const isTouch = e.pointerType === 'touch';
    if (isTouch !== touchActive) {
      touchActive = isTouch;
      syncCursor();
    }
  }, { passive: true });

  document.addEventListener('mousemove', e => {
    if (touchActive) {
      touchActive = false;
      syncCursor();
    }
    if (!document.documentElement.classList.contains('has-custom-cursor')) return;
    const el = ensureCursor();
    el.style.opacity = '1';
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });

  document.addEventListener('mouseleave', () => {
    if (cur) cur.style.opacity = '0';
  });

  finePointer.addEventListener('change', syncCursor);
  reducedMotion.addEventListener('change', syncCursor);
  syncCursor();
})();

// ── PHONE VITALS ──
// One cached request, shared by the status bar and the server section.
let _vitals = null, _vitalsAt = 0;
function phoneVitals() {
  if (_vitals && Date.now() - _vitalsAt < 30000) return _vitals;
  _vitalsAt = Date.now();
  const once = () => {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), 6000);
    // A plain GET with a cache-busting query: `cache: 'no-cache'` makes Safari/WebKit add
    // request headers, which turns this into a CORS preflight and gets the request blocked.
    return fetch('https://backseat-saiworks.nncs.in/public/vitals?t=' + Date.now(), { signal: ctrl.signal })
      .then(r => r.ok ? r.json() : Promise.reject(r.status));
  };
  // The tunnel reconnects within a few seconds when the phone's network blips, so try once more.
  _vitals = once()
    .catch(() => new Promise(r => setTimeout(r, 4000)).then(once))
    .catch(e => { _vitals = null; throw e; });
  return _vitals;
}

// ── PHONE VITALS (status bar) ──
// The phone serving these apps reports a few public numbers (see backseat /public/vitals).
(function () {
  const el = document.getElementById('phone-vitals');
  if (!el) return;

  function ago(s) {
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${Math.max(m, 1)}m`;
  }

  async function refresh() {
    try {
      const v = await phoneVitals();
      const parts = ['served by the phone', `${v.apps_up}/${v.apps_total} apps up`];
      if (v.battery) {
        parts.push(`batt ${v.battery.percent}%${v.battery.charging ? ' ⚡' : ''}`);
        if (v.battery.temp_c != null) parts.push(`${Math.round(v.battery.temp_c)}°C`);
      }
      if (v.cpu_percent > 0) parts.push(`cpu ${v.cpu_percent}%`);
      parts.push(`up ${ago(v.server_uptime_seconds)}`);
      el.innerHTML = parts.map((p, i) => `&nbsp;·&nbsp; <span class="${i > 1 ? 'pv-extra' : ''}">${p}</span>`).join('');
      el.title = 'live from the Android phone that serves these apps';
    } catch {
      // Keep the last numbers through a short outage; with none yet, the bar looks like it always did.
      if (!el.innerHTML) el.textContent = '';
      setTimeout(refresh, 15000);
    }
  }
  refresh();
  setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 60000);
})();

// ── LAST UPDATED (footer) ──
// Latest commit on the branch being served, cached for 10 minutes.
(function () {
  const BRANCH = 'master';
  const link = document.getElementById('deploy-info');
  if (!link) return;
  const KEY = 'deploy_info_' + BRANCH;

  function ago(iso) {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
    if (s < 86400) return `${Math.round(s / 3600)}h ago`;
    return `${Math.round(s / 86400)}d ago`;
  }
  function show(c) {
    link.textContent = `updated ${ago(c.date)} · ${c.sha}`;
    link.href = `https://github.com/SaiNayakk/whoAmI/commit/${c.sha}`;
    link.title = c.msg;
    link.hidden = false;
    document.querySelectorAll('.footer-sep.deploy-info').forEach(s => { s.hidden = false; });
  }

  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  if (cached && Date.now() - cached.at < 600000) { show(cached); return; }
  fetch(`https://api.github.com/repos/SaiNayakk/whoAmI/commits/${BRANCH}`)
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(j => {
      const c = { sha: j.sha.slice(0, 7), date: j.commit.committer.date, msg: j.commit.message.split('\n')[0], at: Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
      show(c);
    })
    .catch(() => { if (cached) show(cached); });
})();

// ── SERVER SECTION ──
(function () {
  const $ = id => document.getElementById(id);
  if (!$('srv-apps')) return;
  function dur(s) {
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${Math.max(m, 1)}m`;
  }
  async function refresh() {
    try {
      const v = await phoneVitals();
      $('srv-apps').textContent = `${v.apps_up}/${v.apps_total}`;
      $('srv-batt').textContent = v.battery ? `${v.battery.percent}%${v.battery.charging ? ' ⚡' : ''}` : 'n/a';
      $('srv-temp').textContent = v.battery && v.battery.temp_c != null ? `${Math.round(v.battery.temp_c)}°C` : 'n/a';
      $('srv-up').textContent = dur(v.server_uptime_seconds);
      $('srv-note').textContent = 'live from the phone · refreshes every minute';
      lastOk = Date.now();
    } catch {
      $('srv-note').textContent = lastOk
        ? `reconnecting to the phone… these numbers are from ${dur(Math.round((Date.now() - lastOk) / 1000))} ago.`
        : "the phone isn't answering right now. see the fine print below.";
      setTimeout(refresh, 15000);
    }
  }
  let lastOk = 0;
  document.querySelector('a[data-section="server"]')?.addEventListener('click', refresh);
  setInterval(() => { if ($('server').classList.contains('active') && document.visibilityState === 'visible') refresh(); }, 60000);
  refresh();
})();

// Deep links: saiworks.nncs.in/#server opens that section and keeps back/forward in sync.
(function () {
  function fromHash(event) {
    const raw = location.hash.slice(1);
    const id = raw || 'index';
    const el = document.getElementById(id);
    const targetId = (el && el.classList.contains('section')) ? id : (!raw ? 'index' : null);
    if (!targetId) return;
    const targetEl = document.getElementById(targetId);
    if (event && targetEl && !targetEl.classList.contains('active')) {
      transitionTo(() => applySection(targetId));
    } else {
      applySection(targetId);
    }
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', fromHash);
  fromHash();
})();

// ── NAV MAGNET PULL (fine pointer, no reduced motion) ──
(function () {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const links = document.querySelectorAll('.nav-link');
  if (!links.length) return;

  const MAX_PULL = 5;
  const STRENGTH = 0.25;
  const offsets = new WeakMap();

  function reset(el) {
    offsets.delete(el);
    el.style.transform = '';
  }

  function resetAll() {
    links.forEach(reset);
  }

  links.forEach(link => {
    link.addEventListener('mousemove', e => {
      if (!finePointer.matches || reducedMotion.matches) return;
      const cur = offsets.get(link) || { x: 0, y: 0 };
      const r = link.getBoundingClientRect();
      const cx = r.left + r.width / 2 - cur.x;
      const cy = r.top + r.height / 2 - cur.y;
      const tx = Math.max(-MAX_PULL, Math.min(MAX_PULL, (e.clientX - cx) * STRENGTH));
      const ty = Math.max(-MAX_PULL, Math.min(MAX_PULL, (e.clientY - cy) * STRENGTH));
      offsets.set(link, { x: tx, y: ty });
      link.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    });

    link.addEventListener('mouseleave', () => reset(link));
    link.addEventListener('blur', () => reset(link));
  });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') resetAll();
  }, { passive: true });
  finePointer.addEventListener('change', () => { if (!finePointer.matches) resetAll(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) resetAll(); });
})();
