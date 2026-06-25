(() => {
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;

  const preloader = document.getElementById('preloader');
  const loaderNumber = document.getElementById('loaderNumber');
  const loaderLine = document.getElementById('loaderLine');
  let loadValue = 0;
  const loadTimer = setInterval(() => {
    loadValue += Math.max(1, Math.round((100 - loadValue) * .12));
    loadValue = Math.min(loadValue, 100);
    loaderNumber.textContent = String(loadValue).padStart(2, '0');
    loaderLine.style.width = `${loadValue}%`;
    if (loadValue >= 100) {
      clearInterval(loadTimer);
      setTimeout(() => preloader.classList.add('is-hidden'), 250);
    }
  }, 42);

  const experience = document.getElementById('experience');
  const stage = document.getElementById('stage');
  const scenes = [...document.querySelectorAll('.scene')];
  const arts = [...document.querySelectorAll('.js-art')];
  const sceneNumber = document.getElementById('sceneNumber');
  const sceneProgress = document.getElementById('sceneProgress');
  const scrollHint = document.getElementById('scrollHint');
  const header = document.getElementById('siteHeader');

  arts.forEach((art, artIndex) => {
    const holder = art.querySelector('.art__slices');
    const source = art.dataset.asset;
    const slices = touch ? 5 : 8;
    for (let i = 0; i < slices; i++) {
      const slice = document.createElement('span');
      slice.className = 'art__slice';
      slice.dataset.slice = i;
      const top = (i / slices) * 100;
      const bottom = 100 - ((i + 1) / slices) * 100;
      slice.style.clipPath = `inset(${top}% 0 ${bottom}% 0)`;
      const img = document.createElement('img');
      img.src = source;
      img.alt = '';
      slice.appendChild(img);
      holder.appendChild(slice);
    }
  });

  let targetY = scrollY;
  let smoothY = scrollY;
  let progress = 0;
  let activeScene = 0;
  const setTarget = () => { targetY = scrollY; };
  addEventListener('scroll', setTarget, { passive: true });

  const renderScenes = () => {
    const rectTop = experience.offsetTop;
    const max = Math.max(1, experience.offsetHeight - innerHeight);
    progress = clamp((smoothY - rectTop) / max);
    const span = scenes.length - 1;
    activeScene = Math.round(progress * span);
    sceneNumber.textContent = String(activeScene + 1).padStart(2, '0');
    sceneProgress.style.width = `${progress * 100}%`;
    scrollHint.style.opacity = progress > .055 ? '0' : '1';

    scenes.forEach((scene, index) => {
      const local = progress * span - index;
      const visibility = smooth(1 - Math.abs(local));
      const opacity = clamp(visibility * 1.22);
      scene.style.opacity = opacity.toFixed(3);
      scene.classList.toggle('is-interactive', Math.abs(local) < .52);
      scene.style.transform = `translate3d(${local * -5.5}vw, ${Math.abs(local) * 1.8}vh, ${-Math.abs(local) * 90}px)`;

      const lines = scene.querySelectorAll('.split-lines > *');
      lines.forEach((line, li) => {
        const stagger = clamp(visibility * 1.35 - li * .09);
        const lineEase = ease(stagger);
        line.style.opacity = lineEase;
        line.style.transform = `translate3d(${local * -18}px, ${(1 - lineEase) * 28}px, 0)`;
        line.style.filter = `blur(${(1 - lineEase) * 5}px)`;
      });

      const art = scene.querySelector('.art');
      const sliceEls = art.querySelectorAll('.art__slice');
      const direction = index % 2 ? 1 : -1;
      const dispersal = Math.min(1, Math.abs(local));
      sliceEls.forEach((slice, si) => {
        const wave = Math.sin((si + 1) * 1.17 + index) * 16;
        const x = local * (38 + si * 4.7) * direction;
        const y = dispersal * wave + Math.sin(progress * 7 + si) * 2.2;
        const z = (1 - dispersal) * (si % 2 ? 15 : -8) - dispersal * si * 7;
        const rx = dispersal * (si - sliceEls.length / 2) * .55;
        slice.style.opacity = clamp(opacity * (1 - dispersal * .08));
        slice.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateZ(${local * direction * .7}deg) scale(${1 + visibility * .015})`;
      });
      const detail = art.querySelector('.art__detail');
      detail.style.opacity = clamp(opacity * .96);
      detail.style.transform = `translate3d(${local * 13 * direction}px, ${Math.sin(local * 2) * 5}px, 22px) scale(${.985 + visibility * .015})`;
    });
  };

  let lastFrame = performance.now();
  function frame(now = performance.now()) {
    const dt = Math.min(80, Math.max(1, now - lastFrame));
    lastFrame = now;
    const alpha = 1 - Math.exp(-dt / 180);
    smoothY = prefersReduced ? targetY : lerp(smoothY, targetY, alpha);
    renderScenes();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const jumpTo = index => {
    const max = experience.offsetHeight - innerHeight;
    const y = experience.offsetTop + max * (index / (scenes.length - 1));
    scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('[data-jump]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    jumpTo(Number(el.dataset.jump));
    closeMenu();
  }));

  const menu = document.getElementById('mobileMenu');
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const openMenu = () => { menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); menuToggle.setAttribute('aria-expanded', 'true'); };
  const closeMenu = () => { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); menuToggle.setAttribute('aria-expanded', 'false'); };
  menuToggle.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  const cursor = document.getElementById('cursor');
  let pointerX = innerWidth / 2, pointerY = innerHeight / 2;
  if (!touch) {
    addEventListener('pointermove', e => {
      pointerX = e.clientX; pointerY = e.clientY;
      cursor.style.left = `${pointerX}px`; cursor.style.top = `${pointerY}px`;
      const art = e.target.closest('.art');
      cursor.classList.toggle('is-active', !!art || !!e.target.closest('a,button'));
      if (art) {
        const r = art.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width) * 100;
        const y = clamp((e.clientY - r.top) / r.height) * 100;
        art.style.setProperty('--reveal-x', `${x}%`);
        art.style.setProperty('--reveal-y', `${y}%`);
      }
    }, { passive: true });
  }

  // Fluid-like ink trail, rendered locally without external libraries.
  const canvas = document.getElementById('inkCanvas');
  const ctx = canvas.getContext('2d');
  let cw = 0, ch = 0, dpr = 1;
  const droplets = [];
  const resizeCanvas = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = innerWidth; ch = innerHeight;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    canvas.style.width = `${cw}px`; canvas.style.height = `${ch}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  resizeCanvas(); addEventListener('resize', resizeCanvas);
  if (!touch && !prefersReduced) addEventListener('pointermove', e => {
    if (e.target.closest('.art')) droplets.push({x:e.clientX,y:e.clientY,r:5+Math.random()*8,a:.15,dx:(Math.random()-.5)*.5,dy:(Math.random()-.5)*.5});
    if (droplets.length > 95) droplets.splice(0, droplets.length - 95);
  }, {passive:true});
  const drawInk = () => {
    ctx.clearRect(0,0,cw,ch);
    for (let i=droplets.length-1;i>=0;i--) {
      const d=droplets[i]; d.r+=1.35; d.a*=.965; d.x+=d.dx; d.y+=d.dy;
      const g=ctx.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r);
      g.addColorStop(0,`rgba(43,110,101,${d.a})`); g.addColorStop(.55,`rgba(92,145,122,${d.a*.55})`); g.addColorStop(1,'rgba(92,145,122,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,Math.PI*2); ctx.fill();
      if(d.a<.008) droplets.splice(i,1);
    }
    requestAnimationFrame(drawInk);
  }; drawInk();

  const cases = {
    profile: {
      kicker:'Profile · Software Engineering', title:'Engineering with clarity.', theme:'profile', core:'JV',
      summary:'A Computer Science and Engineering student at Ahmedabad University, combining strong algorithmic foundations with practical product building across security, health technology, and responsive web interfaces.',
      facts:[['Education','B.Tech CSE · Ahmedabad University · Expected 2028'],['Core skills','C++, Python, SQL, Django, Streamlit, Tailwind CSS, MySQL'],['Approach','Reason carefully, build simply, explain clearly.'],['Leadership','Secretary · Programming Club · 2026 – Present']],
      actions:[['Open résumé','Jyotier_Vithalani_Resume.pdf'],['LinkedIn','https://www.linkedin.com/in/jyotier-vithlani-187973334/'],['GitHub','https://github.com/Jyotier2006']]
    },
    scamshield: {
      kicker:'Case 01 · Cybersecurity', title:'ScamShield', theme:'scamshield', core:'SEC',
      summary:'A unified cybersecurity dashboard that screens suspicious URLs, phishing text, QR-code payloads, and IP threat indicators, then translates technical signals into safe, suspicious, or dangerous verdicts.',
      facts:[['Challenge','Give non-technical users a fast, understandable risk assessment.'],['System','Heuristic scoring from URL structure, redirects, keywords, and other threat signals.'],['Features','Real-time verdicts, scan history, and secure password generation.'],['Stack','Python · Django · Tailwind CSS']],
      actions:[['View repository','https://github.com/usp13/ScamShield-CyberSecurity'],['Email me','mailto:jyotier.v@ahduni.edu.in']]
    },
    swasthya: {
      kicker:'Case 02 · Health technology', title:'SwasthyaSaathi', theme:'swasthya', core:'HLTH',
      summary:'A healthcare-assistance tool that turns reported symptoms into graded guidance, likely conditions, targeted follow-up questions, practical precautions, and clear red-flag escalation prompts.',
      facts:[['Challenge','Offer structured, cautious guidance without overwhelming the user.'],['System','Rule-based mapping from symptom combinations to severity and next-step guidance.'],['Recognition','3rd Place · PDEU Atrix Hackathon 2026.'],['Stack','Python · Rule-based reasoning']],
      actions:[['View repository','https://github.com/Jyotier2006/SwasthyaSaathi'],['Email me','mailto:jyotier.v@ahduni.edu.in']]
    },
    commerce: {
      kicker:'Case 03 · Product interface', title:'Gandhi Brothers', theme:'commerce', core:'UI',
      summary:'A mobile-first Ayurvedic e-commerce experience with categorized listings, structured product pages, and reusable interface sections that keep a growing catalogue consistent and easy to navigate.',
      facts:[['Challenge','Make product discovery straightforward across devices.'],['Design','Reusable content sections and a responsive, mobile-first information hierarchy.'],['Delivery','Deployed on Vercel with a scalable component structure.'],['Stack','HTML · Tailwind CSS · Vercel']],
      actions:[['View repository','https://github.com/Jyotier2006/gandhi-brothers'],['Email me','mailto:jyotier.v@ahduni.edu.in']]
    },
    achievement: {
      kicker:'Competitive programming · Leadership', title:'Calm inside complexity.', theme:'achievement', core:'CP',
      summary:'Competitive programming is where I train speed, precision, and disciplined problem decomposition. Leadership is where I turn those habits into a stronger technical community.',
      facts:[['Practice','1500+ problems solved across competitive programming platforms.'],['Ratings','Codeforces 1333 · LeetCode 1600+ · CodeChef 1576.'],['Wins','Algo Rush, IITRAM · Hack and Swap, Ahmedabad University.'],['Leadership','Secretary, Programming Club · Ahmedabad University.']],
      actions:[['Codeforces','https://codeforces.com/profile/Jyotier'],['LeetCode','https://leetcode.com/u/Jyotier/'],['CodeChef','https://www.codechef.com/users/jyotier']]
    }
  };

  const modal = document.getElementById('caseModal');
  const modalVisual = document.getElementById('caseVisual');
  const caseKicker = document.getElementById('caseKicker');
  const caseTitle = document.getElementById('caseTitle');
  const caseSummary = document.getElementById('caseSummary');
  const caseFacts = document.getElementById('caseFacts');
  const caseActions = document.getElementById('caseActions');
  const caseClose = document.getElementById('caseClose');
  const caseCore = document.querySelector('.case-core span');
  const openCase = key => {
    const data = cases[key]; if (!data) return;
    caseKicker.textContent = data.kicker; caseTitle.textContent = data.title; caseSummary.textContent = data.summary;
    modalVisual.dataset.theme = data.theme; caseCore.textContent = data.core || 'JV';
    caseFacts.innerHTML = data.facts.map(([label,text]) => `<div class="case-fact"><span>${label}</span><p>${text}</p></div>`).join('');
    caseActions.innerHTML = data.actions.map(([label,url]) => `<a href="${url}" ${url.startsWith('http') || url.endsWith('.pdf') ? 'target="_blank" rel="noreferrer"' : ''}>${label} ↗</a>`).join('');
    modal.showModal(); document.body.style.overflow='hidden';
  };
  const closeCase = () => { modal.close(); document.body.style.overflow=''; };
  caseClose.addEventListener('click', closeCase);
  modal.addEventListener('click', e => { if (e.target === modal) closeCase(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && modal.open) closeCase(); });
  document.querySelectorAll('[data-open-case]').forEach(b => b.addEventListener('click', () => openCase(b.dataset.openCase)));

  arts.forEach(art => {
    let timer = 0, held = false;
    const start = e => {
      if (e.button !== undefined && e.button !== 0) return;
      held = false; art.classList.add('is-holding');
      timer = setTimeout(() => { held = true; art.classList.remove('is-holding'); openCase(art.dataset.case); }, 680);
    };
    const cancel = () => { clearTimeout(timer); art.classList.remove('is-holding'); };
    art.addEventListener('pointerdown', start);
    art.addEventListener('pointerup', cancel);
    art.addEventListener('pointerleave', cancel);
    art.addEventListener('pointercancel', cancel);
    art.addEventListener('click', e => { if (held) e.preventDefault(); });
  });

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  }), { threshold:.12, rootMargin:'0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  const darkObserver = new IntersectionObserver(([entry]) => header.classList.toggle('on-dark', entry.isIntersecting), { threshold:.02 });
  darkObserver.observe(document.querySelector('.portfolio-body'));

  // ─── Three.js 3D wireframe scene ────────────────────────────────────────
  if (typeof THREE !== 'undefined' && !prefersReduced) {
    const threeCanvas = document.getElementById('threeCanvas');
    if (threeCanvas) {
      const renderer = new THREE.WebGLRenderer({ canvas: threeCanvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(innerWidth, innerHeight);
      renderer.setClearColor(0x000000, 0);

      const threeScene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 3000);
      camera.position.z = 600;

      const wireGeos = [
        new THREE.IcosahedronGeometry(200, 1),
        new THREE.OctahedronGeometry(185, 2),
        new THREE.TorusKnotGeometry(120, 36, 120, 16),
        new THREE.BoxGeometry(250, 250, 250, 4, 4, 4),
        new THREE.DodecahedronGeometry(195, 1),
      ];
      const wireColors = [0x1a6b62, 0x0d6679, 0x0f7a53, 0x7a530a, 0x3b38b0];
      const wireMeshes = wireGeos.map((geo, i) => {
        const mat = new THREE.MeshBasicMaterial({ color: wireColors[i], wireframe: true, transparent: true, opacity: 0 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, 0);
        threeScene.add(mesh);
        return mesh;
      });

      const ptGeo = new THREE.BufferGeometry();
      const ptCount = touch ? 250 : 600;
      const ptPos = new Float32Array(ptCount * 3);
      for (let i = 0; i < ptCount * 3; i++) ptPos[i] = (Math.random() - .5) * 2600;
      ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
      const ptMat = new THREE.PointsMaterial({ color: 0x3a9e88, size: 2.2, transparent: true, opacity: 0.15 });
      const ptCloud = new THREE.Points(ptGeo, ptMat);
      threeScene.add(ptCloud);

      let mx3 = 0, my3 = 0;
      if (!touch) addEventListener('pointermove', e => { mx3 = (e.clientX / innerWidth - .5) * 2; my3 = -(e.clientY / innerHeight - .5) * 2; }, { passive: true });
      addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

      let t3 = 0;
      const renderThree = () => {
        t3 += 0.007;
        const span3 = scenes.length - 1;
        wireMeshes.forEach((mesh, i) => {
          const local = progress * span3 - i;
          const vis = Math.max(0, 1 - Math.abs(local) * 2.4);
          mesh.material.opacity = vis * (touch ? 0.07 : 0.13);
          mesh.rotation.x += 0.004 + i * 0.001;
          mesh.rotation.y += 0.006 + i * 0.0006;
          mesh.rotation.x += my3 * 0.0018 * vis;
          mesh.rotation.y += mx3 * 0.0018 * vis;
          const s = 1 + vis * 0.06 + Math.sin(t3 + i) * 0.018;
          mesh.scale.setScalar(s);
        });
        ptCloud.rotation.y = t3 * 0.55;
        ptCloud.rotation.x = Math.sin(t3 * 0.38) * 0.1;
        ptMat.opacity = 0.1 + Math.sin(t3 * 0.7) * 0.05;
        camera.position.x += (mx3 * 38 - camera.position.x) * 0.022;
        camera.position.y += (my3 * 28 - camera.position.y) * 0.022;
        camera.lookAt(threeScene.position);
        renderer.render(threeScene, camera);
        requestAnimationFrame(renderThree);
      };
      renderThree();
    }
  }

  // ─── Animated stat counters ──────────────────────────────────────────────
  {
    const cntObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target.querySelector('strong');
        if (!el || el.dataset.counted) return;
        el.dataset.counted = '1';
        const raw = el.textContent.trim();
        const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
        const suffix = raw.replace(/[0-9.]/g, '');
        const dur = 1700;
        const t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur);
          const v = num * ease(p);
          el.textContent = (Number.isInteger(num) ? Math.round(v) : v.toFixed(0)) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cntObs.unobserve(entry.target);
      });
    }, { threshold: .55 });
    document.querySelectorAll('.numbers article').forEach(el => cntObs.observe(el));
  }

  // ─── 3D card tilt ────────────────────────────────────────────────────────
  if (!touch && !prefersReduced) {
    document.querySelectorAll('.profile-panel, .awards__grid article, .contact-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg) translateZ(6px)`;
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; card.classList.remove('is-tilting'); });
    });
  }

  // ─── Skill bar reveal on scroll ──────────────────────────────────────────
  {
    const skillObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.skill-bar__fill').forEach(f => f.classList.add('is-filled'));
        skillObs.unobserve(entry.target);
      });
    }, { threshold: .3 });
    document.querySelectorAll('.profile-panel').forEach(el => skillObs.observe(el));
  }

  // ─── Body particle field ─────────────────────────────────────────────────
  {
    const bp = document.querySelector('.body-particles');
    if (bp) {
      for (let i = 0; i < 28; i++) {
        const p = document.createElement('div');
        p.className = 'body-particle';
        const sz = 1 + Math.random() * 2.5;
        p.style.cssText = `left:${Math.random()*100}%;bottom:${Math.random()*65}%;width:${sz}px;height:${sz}px;--dur:${7+Math.random()*12}s;--delay:${-Math.random()*14}s;--tx:${(Math.random()-.5)*90}px`;
        bp.appendChild(p);
      }
    }
  }

  // Optional synthesized ambience: no autoplay and no external audio file.
  const soundButton = document.getElementById('soundToggle');
  let audioCtx, master, source, filter;
  soundButton.addEventListener('click', async () => {
    const on = soundButton.getAttribute('aria-pressed') === 'true';
    if (on) {
      soundButton.setAttribute('aria-pressed','false');
      if (master) master.gain.setTargetAtTime(0, audioCtx.currentTime, .25);
      return;
    }
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 3, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*.16;
      source = audioCtx.createBufferSource(); source.buffer=buffer; source.loop=true;
      filter = audioCtx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=410;
      master = audioCtx.createGain(); master.gain.value=0;
      source.connect(filter).connect(master).connect(audioCtx.destination); source.start();
    }
    await audioCtx.resume(); master.gain.setTargetAtTime(.045,audioCtx.currentTime,.4);
    soundButton.setAttribute('aria-pressed','true');
  });
})();
