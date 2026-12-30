(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  if (!isMac) ['kbdHint', 'kbdHint2'].forEach(id => $('#' + id).textContent = 'Ctrl K');

  /* ---------- theme ---------- */
  let saved = null;
  try { saved = localStorage.getItem('rb-theme'); } catch (e) {}
  if (saved) root.dataset.theme = saved;
  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('rb-theme', root.dataset.theme); } catch (e) {}
    $('meta[name=theme-color]').content = css('--bg');
  };
  $('#themeBtn').addEventListener('click', toggleTheme);

  /* ---------- split text ---------- */
  $$('[data-split]').forEach(el => {
    const t = el.textContent;
    el.textContent = '';
    [...t].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      s.style.transitionDelay = (i * 0.045) + 's';
      el.appendChild(s);
    });
  });

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const startSite = () => {
    document.body.classList.remove('loading');
    loader.classList.add('done');
    setTimeout(() => document.body.classList.add('ready'), 250);
    setTimeout(() => $$('.hero .reveal').forEach(e => e.classList.add('in')), 700);
  };
  document.body.classList.add('loading');
  let seen = false; try { seen = !!sessionStorage.getItem('rb-seen'); } catch (e) {}
  if (reduced || seen) {
    loader.style.display = 'none';
    startSite();
  } else {
    const t0 = performance.now(), dur = 1500;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      $('#loaderCount').textContent = String(Math.round(e * 100)).padStart(3, '0');
      $('#loaderBar').style.width = e * 100 + '%';
      if (p < 1) requestAnimationFrame(tick);
      else { try { sessionStorage.setItem('rb-seen', 1); } catch (e) {} setTimeout(startSite, 200); }
    };
    requestAnimationFrame(tick);
  }

  /* ---------- clock ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const clock = () => {
    const t = fmt.format(new Date());
    $('#navTime').textContent = 'JAI ' + t;
    $('#footTime').textContent = t.slice(0, 5);
  };
  clock(); setInterval(clock, 1000);

  /* ---------- cursor ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const cur = $('#cursor'), dot = $('#cursorDot'), label = $('#cursorLabel');
  const cpos = { x: mouse.x, y: mouse.y };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  if (finePointer) {
    document.body.classList.add('has-cursor');
    document.addEventListener('mouseleave', () => { cur.classList.add('hidden'); dot.classList.add('hidden'); });
    document.addEventListener('mouseenter', () => { cur.classList.remove('hidden'); dot.classList.remove('hidden'); });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button');
      cur.classList.remove('is-label', 'is-hover');
      if (!t) return;
      if (t.dataset.cursor) { label.textContent = t.dataset.cursor; cur.classList.add('is-label'); }
      else cur.classList.add('is-hover');
    });
  }

  /* ---------- magnetic ---------- */
  if (finePointer && !reduced) $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
      el.style.transform = '';
      setTimeout(() => el.style.transition = '', 600);
    });
  });

  /* ---------- scramble roles ---------- */
  const roles = ['AI automation engineer', 'typescript developer', 'founder, airflow automation', 'web developer', 'ui / ux designer', 'hackathon regular'];
  const chars = '!<>-_\\/[]{}—=+*^?#________';
  const scr = $('#scramble');
  let ri = 0;
  const scramble = to => {
    const from = scr.textContent, len = Math.max(from.length, to.length);
    const q = [];
    for (let i = 0; i < len; i++) { const s = Math.floor(Math.random() * 20); q.push({ f: from[i] || '', t: to[i] || '', s, e: s + Math.floor(Math.random() * 20) }); }
    let frame = 0;
    const run = () => {
      let out = '', done = 0;
      q.forEach(o => {
        if (frame >= o.e) { done++; out += o.t; }
        else if (frame >= o.s) out += chars[Math.floor(Math.random() * chars.length)];
        else out += o.f;
      });
      scr.textContent = out;
      if (done < q.length) { frame++; requestAnimationFrame(run); }
    };
    run();
  };
  setInterval(() => { ri = (ri + 1) % roles.length; scramble(roles[ri]); }, 2800);

  /* ---------- hero dots ---------- */
  const cv = $('#dots'), cx = cv.getContext('2d');
  let W, H, dpr, dots = [], ripples = [], heroVisible = true;
  const gap = 26;
  const buildDots = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) dots.push({ ox: x, oy: y, x, y });
  };
  buildDots();
  addEventListener('resize', buildDots);
  $('.hero').addEventListener('pointerdown', e => {
    if (e.target.closest('a,button')) return;
    const r = cv.getBoundingClientRect();
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0 });
  });
  new IntersectionObserver(([en]) => heroVisible = en.isIntersecting).observe(cv);
  const drawDots = () => {
    if (!heroVisible) return;
    const r = cv.getBoundingClientRect();
    const mx = mouse.x - r.left, my = mouse.y - r.top;
    const fg = css('--fg'), acc = css('--accent');
    cx.clearRect(0, 0, W, H);
    ripples.forEach(rp => rp.r += 9);
    ripples = ripples.filter(rp => rp.r < Math.max(W, H) * 1.2);
    for (const d of dots) {
      let dx = d.ox - mx, dy = d.oy - my, dist = Math.hypot(dx, dy);
      let tx = d.ox, ty = d.oy, glow = 0;
      const R = 160;
      if (dist < R) {
        const f = (1 - dist / R) ** 2;
        tx += (dx / (dist || 1)) * f * 34; ty += (dy / (dist || 1)) * f * 34;
        glow = f;
      }
      for (const rp of ripples) {
        const rd = Math.hypot(d.ox - rp.x, d.oy - rp.y), band = Math.abs(rd - rp.r);
        if (band < 50) {
          const f = (1 - band / 50) * Math.max(0, 1 - rp.r / (Math.max(W, H) * 1.2));
          tx += ((d.ox - rp.x) / (rd || 1)) * f * 14; ty += ((d.oy - rp.y) / (rd || 1)) * f * 14;
          glow = Math.max(glow, f);
        }
      }
      d.x = lerp(d.x, tx, 0.18); d.y = lerp(d.y, ty, 0.18);
      cx.globalAlpha = 0.16 + glow * 0.84;
      cx.fillStyle = glow > 0.25 ? acc : fg;
      cx.beginPath(); cx.arc(d.x, d.y, 1 + glow * 1.6, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
  };

  /* ---------- hero letter wave ---------- */
  const heroChars = $$('.hero__title .ch');

  /* ---------- marquee with scroll velocity ---------- */
  const mq = $('#marquee');
  mq.innerHTML += mq.innerHTML;
  let mqX = 0, lastY = scrollY, vel = 0;

  /* ---------- main loop ---------- */
  const loop = () => {
    // cursor
    cpos.x = lerp(cpos.x, mouse.x, 0.18); cpos.y = lerp(cpos.y, mouse.y, 0.18);
    cur.style.transform = `translate(${cpos.x}px,${cpos.y}px)`;
    dot.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
    // scroll velocity
    const dy = scrollY - lastY; lastY = scrollY;
    vel = lerp(vel, dy, 0.1);
    if (!reduced) {
      mqX -= 1 + Math.abs(vel) * 0.6;
      const half = mq.scrollWidth / 2;
      if (-mqX >= half) mqX += half;
      mq.style.transform = `translateX(${mqX}px) skewX(${Math.max(-12, Math.min(12, -vel * 0.4))}deg)`;
      drawDots();
      if (document.body.classList.contains('ready') && heroVisible) {
        heroChars.forEach(c => {
          const r = c.getBoundingClientRect();
          const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
          const f = Math.max(0, 1 - d / 320);
          c.style.transform = `translateY(${-f * 18}px)`;
          c.style.transition = 'transform .4s cubic-bezier(.16,1,.3,1)';
        });
      }
    }
    updatePreview();
    requestAnimationFrame(loop);
  };

  /* ---------- nav hide / solid / active ---------- */
  const nav = $('#nav');
  let prevY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > prevY && y > 400 && !paletteOpen);
    prevY = y;
    statementProgress();
  }, { passive: true });
  const navLinks = $$('.nav__links a');
  const navObs = new IntersectionObserver(ens => ens.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navObs.observe(s));

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(ens => ens.forEach(en => {
    if (en.isIntersecting && !en.target.closest('.hero')) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  $$('.reveal').forEach(e => io.observe(e));

  /* ---------- statement word reveal ---------- */
  const st = $('#statement');
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', st);
  const statementProgress = () => {
    const r = st.getBoundingClientRect();
    const p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3);
    const n = Math.floor(Math.max(0, Math.min(1, p)) * words.length * 1.05);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
  statementProgress();

  /* ---------- projects ---------- */
  const projects = [
    { title: 'Claim<em>Back</em>', plain: 'ClaimBack', glyph: '₹', tags: ['TypeScript', 'JavaScript', 'Fintech'], year: '2026', g: 'linear-gradient(135deg,#0d2b1f,#0b4a30 55%,#d6ff3f)',
      desc: 'Upload a bank statement and find money you may be owed: failed payments never returned, late refunds, double charges and hidden fees, each with a ready complaint letter. The file never leaves your browser.',
      points: ['Detection engine in strict TypeScript, covered by unit tests', 'Applies RBI refund deadlines and compensation rules', 'Content Security Policy blocks the page from sending data anywhere'], role: 'Solo project', stack: 'TypeScript · JavaScript · Node test · Vercel', url: 'https://claimback-neon.vercel.app', code: 'https://github.com/ritesh1234707/claimback' },
    { title: 'Find<em>IT</em>', plain: 'FindIT', glyph: 'F', tags: ['Java', 'React', 'MySQL'], year: '2026', g: 'linear-gradient(135deg,#0b1030,#6366f1 60%,#06b6d4)',
      desc: 'A lost-and-found platform for college campuses. Students report items, a scoring engine matches lost against found, and admins approve claims after checking proof of ownership.',
      points: ['Java REST API with a DAO layer over MySQL', 'Five-factor matching score: category, keywords, colour, place, date', 'Student and admin roles, BCrypt-hashed passwords'], role: 'Full-stack developer', stack: 'Java · MySQL · React · Docker', code: 'https://github.com/ritesh1234707/FindIT' },
    { title: 'Airflow <em>Automation</em>', plain: 'Airflow Automation', glyph: 'A', tags: ['Agency', 'AI', 'CRM'], year: '2026—', g: 'linear-gradient(135deg,#00c2a8,#0b3d91)',
      desc: 'My AI automation agency. It builds chatbots, voice receptionists and CRM workflows that answer, qualify and follow up with leads around the clock, mainly for service businesses.',
      points: ['I run it: scoping, building and the website', 'Interactive chat and phone-call demos on the site', 'Call booking straight from the page'], role: 'Founder', stack: 'n8n · AI agents · React', url: 'https://airflow-automation-iyf1.vercel.app/' },
    { title: 'AI <em>personal assistant</em>', plain: 'AI personal assistant', glyph: '✦', tags: ['AI Agent', 'n8n', 'LLM'], year: '2025', g: 'linear-gradient(135deg,#101820,#3b2f8f 60%,#d6ff3f)',
      desc: 'An AI assistant built on n8n. You ask in plain language, and it works out which tool to use and does the everyday task for you.',
      points: ['Plain-language requests instead of menus and forms', 'An LLM agent that chooses the right tool for each job'], role: 'Designer & builder', stack: 'n8n · LLM APIs' },
    { title: 'Automated <em>invoices</em>', plain: 'Invoice generator', glyph: '§', tags: ['n8n', 'Automation', 'Finance'], year: '2025', g: 'linear-gradient(135deg,#f7971e,#8a2387)',
      desc: 'A workflow that turns billing details into a finished invoice automatically, so nobody types invoices by hand.',
      points: ['Invoice built from the data, with no manual typing', 'Fewer copy-paste mistakes in amounts and details'], role: 'Automation engineer', stack: 'n8n' },
    { title: 'Mart <em>growth system</em>', plain: 'Mart growth system', glyph: 'M', tags: ['n8n', 'WhatsApp', 'Dashboard'], year: '2026', g: 'linear-gradient(135deg,#ff6d3a,#7a1fa2)',
      desc: 'Four n8n automations for a grocery store, with a live owner dashboard: WhatsApp ordering, repeat-purchase reminders, review requests and a weekly report. Built as a working demo.',
      points: ['Owner sees returning customers, orders and sales at a glance', 'Start an offer campaign from the dashboard', 'Phone numbers are masked before they reach the browser'], role: 'Designer & builder', stack: 'n8n · WhatsApp · JavaScript · Vercel' },
    { title: 'Churn <em>prediction</em>', plain: 'Churn prediction', glyph: '%', tags: ['Python', 'ML'], year: '2026', g: 'linear-gradient(135deg,#1b1b1b,#2b5876 60%,#4e4376)',
      desc: 'Predicts which customers are likely to leave, then picks the decision threshold that saves the most money instead of the usual 0.5.',
      points: ['Logistic Regression, Random Forest and XGBoost compared', 'Handles class imbalance with SMOTE and class weights', 'Turns model scores into an estimate of money saved'], role: 'Solo project', stack: 'Python · scikit-learn · XGBoost', code: 'https://github.com/ritesh1234707/Customer-churn-Prediction' },
    { title: 'Digital literacy <em>game</em>', plain: 'Digital literacy game', glyph: '◎', tags: ['AceHack 4.0', 'Game', 'Social'], year: '2025', g: 'linear-gradient(135deg,#ffb800,#ff3d71)',
      desc: 'Built at AceHack 4.0 — a game-based way for senior citizens to learn everyday digital skills, from sending a message to spotting a scam, through short, friendly levels.',
      points: ['Large touch targets and readable type', 'Short levels with gentle feedback', 'Designed with accessibility first'], role: 'Hackathon team', stack: 'Web · JavaScript · UI/UX' },
  ];
  const list = $('#projects');
  list.innerHTML = projects.map((p, i) => `
    <li class="proj reveal">
      <button class="proj__row" data-i="${i}" data-cursor="open">
        <span class="mono dim">0${i + 1}</span>
        <span class="proj__title">${p.title}</span>
        <span class="proj__tags mono">${p.tags.map(t => `<span>${t}</span>`).join('')}</span>
        <span class="proj__year mono dim">${p.year}</span>
      </button>
    </li>`).join('');
  $$('.proj', list).forEach(e => io.observe(e));

  const pv = $('#preview'), pvIn = $('#previewInner');
  const pvPos = { x: 0, y: 0 };
  let pvActive = false;
  function updatePreview() {
    pvPos.x = lerp(pvPos.x, mouse.x, 0.12); pvPos.y = lerp(pvPos.y, mouse.y, 0.12);
    pv.style.left = pvPos.x + 'px'; pv.style.top = pvPos.y + 'px';
  }
  const art = p => `<div class="pv" style="--g:${p.g}"><span class="pv__meta"><span>${p.tags[0]}</span><span>${p.year}</span></span><span class="pv__glyph">${p.glyph}</span></div>`;
  $$('.proj__row', list).forEach(row => {
    row.addEventListener('pointerenter', () => {
      const p = projects[row.dataset.i];
      pvIn.innerHTML = art(p);
      if (!pvActive) { pvPos.x = mouse.x; pvPos.y = mouse.y; }
      pvActive = true; pv.classList.add('show'); list.classList.add('dim-others');
    });
    row.addEventListener('click', () => openDrawer(+row.dataset.i));
  });
  list.addEventListener('pointerleave', () => { pvActive = false; pv.classList.remove('show'); list.classList.remove('dim-others'); });

  /* ---------- drawer ---------- */
  const drawer = $('#drawer');
  let lastFocus = null;
  const openDrawer = i => {
    const p = projects[i];
    $('#drawerContent').innerHTML = `
      <div class="dr__art">${art(p)}</div>
      <span class="mono dim">0${i + 1} / 0${projects.length}</span>
      <h3 class="dr__title" id="drawerTitle">${p.title}</h3>
      <p class="dr__desc">${p.desc}</p>
      <ul class="dr__list">${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
      ${p.url || p.code ? `<p class="dr__links mono">${p.url ? `<a class="u" href="${p.url}" target="_blank" rel="noopener">Live site ↗</a>` : ''}${p.code ? `<a class="u" href="${p.code}" target="_blank" rel="noopener">Source code ↗</a>` : ''}</p>` : ''}
      <div class="dr__meta">
        <div><span class="mono dim">Role</span><p>${p.role}</p></div>
        <div><span class="mono dim">Year</span><p>${p.year}</p></div>
        <div><span class="mono dim">Stack</span><p>${p.stack}</p></div>
        <div><span class="mono dim">Next</span><p><button class="u" id="drNext">${projects[(i + 1) % projects.length].plain} →</button></p></div>
      </div>`;
    $('#drNext').onclick = () => { $('.drawer__panel').scrollTop = 0; openDrawer((i + 1) % projects.length); };
    lastFocus = lastFocus || document.activeElement;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    $('.drawer__close').focus();
  };
  const closeDrawer = () => {
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    if (lastFocus) lastFocus.focus(); lastFocus = null;
  };
  $$('[data-close]', drawer).forEach(e => e.addEventListener('click', closeDrawer));

  /* ---------- services tilt + glow ---------- */
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      if (finePointer && !reduced) el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  /* ---------- timeline accordion ---------- */
  $$('.tl__row').forEach(b => b.addEventListener('click', () => {
    const li = b.parentElement, open = !li.classList.contains('open');
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
  }));
  $('.tl').classList.add('open'); $('.tl__row').setAttribute('aria-expanded', 'true');

  /* ---------- physics playground ---------- */
  const skills = ['TypeScript', 'Python', 'JavaScript', 'C / C++', 'Java', 'n8n', 'HTML / CSS', 'React', 'Node.js', 'MySQL', 'AI Agents', 'OpenAI', 'REST APIs', 'Git', 'UI / UX', 'Figma', 'Automation', 'Docker', 'Vercel', 'Testing', 'Chatbots', 'Webhooks'];
  const pg = $('#playground'), pc = $('#physics'), px = pc.getContext('2d');
  let PW, PH, balls = [], drag = null, pgVisible = false, pgStarted = false;
  const sizeP = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    PW = pg.clientWidth; PH = pg.clientHeight;
    pc.width = PW * d; pc.height = PH * d; px.setTransform(d, 0, 0, d, 0, 0);
  };
  const spawn = () => {
    const scale = Math.min(1, PW / 900);
    balls = skills.map((s, i) => {
      const r = (44 + (s.length * 2.6) + (i % 3) * 8) * Math.max(0.52, scale * 0.86);
      return { label: s, r, x: r + Math.random() * (PW - 2 * r), y: -r - Math.random() * PH * 1.2, vx: (Math.random() - 0.5) * 4, vy: 0, hi: i % 4 === 0 };
    });
  };
  sizeP();
  addEventListener('resize', () => { sizeP(); balls.forEach(b => { b.x = Math.min(Math.max(b.r, b.x), PW - b.r); b.y = Math.min(b.y, PH - b.r); }); });
  new IntersectionObserver(([en]) => {
    pgVisible = en.isIntersecting;
    if (pgVisible && !pgStarted) { pgStarted = true; spawn(); requestAnimationFrame(physics); }
  }, { threshold: 0.3 }).observe(pg);
  $('#shakeBtn').addEventListener('click', () => balls.forEach(b => { b.vy = -12 - Math.random() * 10; b.vx = (Math.random() - 0.5) * 24; }));

  const local = e => { const r = pc.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  pc.addEventListener('pointerdown', e => {
    const p = local(e);
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      if (Math.hypot(p.x - b.x, p.y - b.y) < b.r) {
        drag = { b, ox: p.x - b.x, oy: p.y - b.y, px: p.x, py: p.y };
        balls.splice(i, 1); balls.push(b);
        pc.setPointerCapture(e.pointerId); break;
      }
    }
  });
  pc.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = local(e);
    drag.b.vx = (p.x - drag.px); drag.b.vy = (p.y - drag.py);
    drag.px = p.x; drag.py = p.y;
    drag.b.x = p.x - drag.ox; drag.b.y = p.y - drag.oy;
  });
  const endDrag = () => { drag = null; };
  pc.addEventListener('pointerup', endDrag); pc.addEventListener('pointercancel', endDrag);

  function physics() {
    requestAnimationFrame(physics);
    if (!pgVisible) return;
    const G = 0.45, damp = 0.995, bounce = 0.55;
    for (const b of balls) {
      if (drag && drag.b === b) continue;
      b.vy += G; b.vx *= damp; b.vy *= damp;
      b.x += b.vx; b.y += b.vy;
      if (b.y + b.r > PH) { b.y = PH - b.r; b.vy *= -bounce; b.vx *= 0.96; }
      if (b.x - b.r < 0) { b.x = b.r; b.vx *= -bounce; }
      if (b.x + b.r > PW) { b.x = PW - b.r; b.vx *= -bounce; }
    }
    for (let k = 0; k < 3; k++) for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], c = balls[j];
      const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = a.r + c.r;
      if (d > 0 && d < min) {
        const nx = dx / d, ny = dy / d, ov = (min - d) / 2;
        const aFix = drag && drag.b === a, cFix = drag && drag.b === c;
        if (aFix) { c.x += nx * ov * 2; c.y += ny * ov * 2; }
        else if (cFix) { a.x -= nx * ov * 2; a.y -= ny * ov * 2; }
        else { a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov; }
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (rv < 0) {
          const imp = -(1 + bounce) * rv / 2;
          if (!aFix) { a.vx -= imp * nx; a.vy -= imp * ny; }
          if (!cFix) { c.vx += imp * nx; c.vy += imp * ny; }
        }
      }
    }
    const fg = css('--fg'), bg = css('--bg2'), acc = css('--accent'), ink = css('--accent-ink'), line = css('--line');
    px.clearRect(0, 0, PW, PH);
    for (const b of balls) {
      px.beginPath(); px.arc(b.x, b.y, b.r, 0, 6.283);
      if (b.hi) { px.fillStyle = acc; px.fill(); }
      else { px.fillStyle = bg; px.fill(); px.strokeStyle = line; px.lineWidth = 1; px.stroke(); }
      px.fillStyle = b.hi ? ink : fg;
      px.font = `500 ${Math.max(12, b.r * 0.32)}px Geist, sans-serif`;
      px.textAlign = 'center'; px.textBaseline = 'middle';
      px.fillText(b.label, b.x, b.y);
    }
  }

  /* ---------- copy / toast ---------- */
  const toast = $('#toast');
  let tt;
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2000); };
  const copy = async txt => { try { await navigator.clipboard.writeText(txt); say('Copied — ' + txt); } catch (e) { say(txt); } };
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => copy(b.dataset.copy)));

  /* ---------- command palette ---------- */
  const pal = $('#palette'), pin = $('#paletteInput'), pl = $('#paletteList');
  let paletteOpen = false, sel = 0, filtered = [];
  const go = id => () => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const cmds = [
    { n: 'Go to About', k: 'navigate', f: go('about') },
    { n: 'Go to Work', k: 'navigate', f: go('work') },
    { n: 'Go to Services', k: 'navigate', f: go('services') },
    { n: 'Go to Experience', k: 'navigate', f: go('experience') },
    { n: 'Go to Stack', k: 'navigate', f: go('skills') },
    { n: 'Go to Contact', k: 'navigate', f: go('contact') },
    { n: 'Book a call', k: 'link', f: () => window.open('https://calendar.app.google/GV6c4zsBCFd4baWG8', '_blank', 'noopener') },
    { n: 'Copy email address', k: 'action', f: () => copy('riteshdasaundhi8@gmail.com') },
    { n: 'Send an email', k: 'action', f: () => location.href = 'mailto:riteshdasaundhi8@gmail.com' },
    { n: 'Open LinkedIn', k: 'link', f: () => document.querySelector('a[href*="linkedin"]').click() },
    { n: 'Toggle light / dark', k: 'action', f: toggleTheme },
    { n: 'Shake the stack', k: 'fun', f: () => { go('skills')(); setTimeout(() => $('#shakeBtn').click(), 700); } },
    ...projects.map((p, i) => ({ n: 'Open project — ' + p.plain, k: 'project', f: () => openDrawer(i) })),
  ];
  const renderPal = () => {
    const q = pin.value.toLowerCase().trim();
    filtered = cmds.filter(c => c.n.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, filtered.length - 1));
    pl.innerHTML = filtered.length ? filtered.map((c, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}"><span>${c.n}</span><span class="mono">${c.k}</span></li>`).join('')
      : '<li><span class="dim">Nothing found</span></li>';
    const s = $('.sel', pl); if (s) s.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => { paletteOpen = true; pal.classList.add('open'); pal.setAttribute('aria-hidden', 'false'); pin.value = ''; sel = 0; renderPal(); setTimeout(() => pin.focus(), 30); };
  const closePal = () => { paletteOpen = false; pal.classList.remove('open'); pal.setAttribute('aria-hidden', 'true'); pin.blur(); };
  const runSel = i => { const c = filtered[i]; if (!c) return; closePal(); setTimeout(c.f, 120); };
  $('#paletteBtn').addEventListener('click', openPal);
  $$('[data-close]', pal).forEach(e => e.addEventListener('click', closePal));
  pin.addEventListener('input', () => { sel = 0; renderPal(); });
  pl.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) runSel(+li.dataset.i); });
  pl.addEventListener('pointermove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; renderPal(); } });

  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); paletteOpen ? closePal() : openPal(); return; }
    if (e.key === 'Escape') { if (paletteOpen) closePal(); else if (drawer.classList.contains('open')) closeDrawer(); return; }
    if (paletteOpen) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); renderPal(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); renderPal(); }
      if (e.key === 'Enter') { e.preventDefault(); runSel(sel); }
      return;
    }
    if (e.target.matches('input,textarea')) return;
    if (e.key === '/' ) { e.preventDefault(); openPal(); }
    if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey) toggleTheme();
  });

  requestAnimationFrame(loop);
})();
