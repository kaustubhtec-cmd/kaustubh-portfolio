/* ==========================================================================
   KAUSTUBH PORTFOLIO — INTERACTIVE ENGINE
   1. Staggered "ABOUT ME" First-Page Headline
   2. My Projects Interactive Rotating Card Showcase (NEXVORA + 5 Live Sites)
   3. Redesigned Contact Form with Project-Type Chips & Scroll Reveal
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. KINETIC DUAL-LAYER WAVY "ABOUT ME" HERO HEADLINE
     ------------------------------------------------------------------------ */
  const TITLE_TEXT = 'ABOUT ME';
  const waveSolid = document.getElementById('waveSolid');
  const waveOutline = document.getElementById('waveOutline');

  const solidChars = [];
  const outlineChars = [];

  if (waveSolid && waveOutline) {
    for (const ch of TITLE_TEXT) {
      const displayChar = ch === ' ' ? '\u00A0' : ch;

      const sSpan = document.createElement('span');
      sSpan.className = 'wave-char';
      sSpan.textContent = displayChar;
      waveSolid.appendChild(sSpan);
      solidChars.push(sSpan);

      const oSpan = document.createElement('span');
      oSpan.className = 'wave-char';
      oSpan.textContent = displayChar;
      waveOutline.appendChild(oSpan);
      outlineChars.push(oSpan);
    }
  }

  /* ------------------------------------------------------------------------
     2. MY PROJECTS — INTERACTIVE ROTATING CARD SHOWCASE
     ------------------------------------------------------------------------ */
  const PROJECTS = [
    {
      id: 'nexvora',
      badge: 'STARTUP',
      code: '00 / CEO',
      title: 'NEXVORA.WEB',
      subtitle: 'Digital Venture & Web Studio',
      url: 'https://nexvora-web.vercel.app/',
      theme: 'card-theme-nexvora',
      image: 'assets/nexvora-home.png',
      featuredFrame: true,
      art: ''
    },
    {
      id: 'crownzair',
      badge: '01 / LIVE',
      code: 'FASHION',
      title: 'CROWNZAIR',
      subtitle: 'Luxury Fashion House',
      url: 'https://crownzair-fashion-c5pr.vercel.app/',
      theme: 'card-theme-crownzair',
      image: 'assets/crownzair-home.png',
      art: ''
    },
    {
      id: 'aurepetalia',
      badge: '02 / LIVE',
      code: 'PARFUMS',
      title: 'AUREPETALIA',
      subtitle: 'Haute Parfumerie',
      url: 'https://aurepetalia-parfums.vercel.app/',
      theme: 'card-theme-aurepetalia',
      image: 'assets/aurepetalia-home.png',
      art: ''
    },
    {
      id: 'kesari',
      badge: '03 / LIVE',
      code: 'COUTURE',
      title: 'KESARI',
      subtitle: 'Modern Fashion Label',
      url: 'https://kesari-fashion.vercel.app/',
      theme: 'card-theme-kesari',
      image: 'assets/kesari-home.png',
      art: ''
    },
    {
      id: 'builders',
      badge: '04 / LIVE',
      code: 'BUILDERS',
      title: 'NEXVORA BUILDERS',
      subtitle: 'Architecture & Spaces',
      url: 'https://nexvorabuilders.vercel.app/',
      theme: 'card-theme-builders',
      image: 'assets/builders-home.png',
      art: ''
    },
    {
      id: 'aetheris',
      badge: '05 / LIVE',
      code: 'CAMPUS',
      title: 'AETHERIS UNI',
      subtitle: 'Higher Education Portal',
      url: 'https://aetherisuniversity.vercel.app/',
      theme: 'card-theme-aetheris',
      image: 'assets/aetheris-home.png',
      art: ''
    }
  ];

  const wheelViewport = document.getElementById('wheelViewport');
  const wheelTrack = document.getElementById('wheelTrack');
  const wheelDots = document.getElementById('wheelDots');
  const dialActiveLabel = document.getElementById('dialActiveLabel');
  const dialActiveSub = document.getElementById('dialActiveSub');
  const dialLiveLink = document.getElementById('dialLiveLink');
  const btnPrev = document.getElementById('wheelPrev');
  const btnNext = document.getElementById('wheelNext');

  const cardEls = [];
  const dotEls = [];
  const total = PROJECTS.length;

  // Automatically sync live site counters with the PROJECTS array length
  const liveSitesCountEl = document.getElementById('liveSitesCount');
  if (liveSitesCountEl) {
    liveSitesCountEl.textContent = `${String(total).padStart(2, '0')}+`;
  }
  const projectsCountTextEl = document.getElementById('projectsCountText');
  if (projectsCountTextEl) {
    projectsCountTextEl.textContent = `${total}+`;
  }

  let targetIndex = 0;
  let currentIndex = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartTarget = 0;
  let hasDragged = false;
  let isHoveringWheel = false;
  let lastAutoTime = performance.now();

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function jumpToProject(idx) {
    const activeIdx = mod(Math.round(targetIndex), total);
    let delta = idx - activeIdx;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    targetIndex = Math.round(targetIndex) + delta;
    lastAutoTime = performance.now();
  }

  const NEXVORA_CREST_FRAME_SVG = `
    <svg class="nexvora-crest-frame" viewBox="0 0 260 330" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="nexSilverRail" x1="0" y1="0" x2="260" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E2E8F0"/>
          <stop offset="35%" stop-color="#60A5FA"/>
          <stop offset="70%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#93C5FD"/>
        </linearGradient>
        <linearGradient id="nexSapphireGem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#60A5FA"/>
          <stop offset="55%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>
      </defs>

      <!-- Outer Faceted Metallic Silver-Blue Frame -->
      <path d="M6 6 H254 V324 H6 Z M16 16 V314 H244 V16 Z" fill="url(#nexSilverRail)" fill-rule="evenodd" stroke="#090D16" stroke-width="1.5"/>

      <!-- Corner Armor Brackets -->
      <path d="M2 2 H34 L24 14 H14 V24 L2 34 Z" fill="url(#nexSilverRail)" stroke="#090D16" stroke-width="1.4"/>
      <path d="M258 2 H226 L236 14 H246 V24 L258 34 Z" fill="url(#nexSilverRail)" stroke="#090D16" stroke-width="1.4"/>
      <path d="M2 328 H34 L24 316 H14 V306 L2 296 Z" fill="url(#nexSilverRail)" stroke="#090D16" stroke-width="1.4"/>
      <path d="M258 328 H226 L236 316 H246 V306 L258 296 Z" fill="url(#nexSilverRail)" stroke="#090D16" stroke-width="1.4"/>

      <!-- Top Winged Sapphire Crest + Center Diamond -->
      <path d="M56 3 L106 11 L130 2 L154 11 L204 3 L192 18 L146 21 L130 27 L114 21 L68 18 Z" fill="url(#nexSapphireGem)" stroke="#BFDBFE" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="130,3 141,14 130,24 119,14" fill="#93C5FD" stroke="#FFFFFF" stroke-width="1.6"/>

      <!-- Left & Right Cobalt Side Inlays -->
      <path d="M4 112 L13 122 V208 L4 218 Z" fill="url(#nexSapphireGem)" stroke="#090D16" stroke-width="1.2"/>
      <path d="M256 112 L247 122 V208 L256 218 Z" fill="url(#nexSapphireGem)" stroke="#090D16" stroke-width="1.2"/>

      <!-- Bottom Center Shield Notch & Cobalt Accents -->
      <path d="M98 317 H162 L150 328 H110 Z" fill="url(#nexSilverRail)" stroke="#090D16" stroke-width="1.4"/>
      <rect x="68" y="319" width="22" height="6" rx="2" fill="url(#nexSapphireGem)"/>
      <rect x="170" y="319" width="22" height="6" rx="2" fill="url(#nexSapphireGem)"/>
    </svg>
  `;

  if (wheelTrack) {
    PROJECTS.forEach((proj, idx) => {
      const card = document.createElement('article');
      const extraClasses = [
        proj.theme,
        proj.image ? 'has-full-img' : '',
        proj.featuredFrame ? 'card-featured-frame' : ''
      ].filter(Boolean).join(' ');
      card.className = `project-card ${extraClasses}`;
      card.dataset.index = String(idx);
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${proj.title} — ${proj.subtitle}`);

      const fullBgMarkup = proj.image
        ? `<img class="card-full-img" src="${proj.image}" alt="${proj.title} website screenshot" loading="eager" /><div class="card-scrim" aria-hidden="true"></div>`
        : '';

      const frameMarkup = proj.featuredFrame ? NEXVORA_CREST_FRAME_SVG : '';

      card.innerHTML = `
        ${fullBgMarkup}
        ${frameMarkup}
        <span class="card-cta-pill">VISIT ↗</span>
        <div class="card-top">
          <span class="card-badge">${proj.badge}</span>
          <span class="card-code">${proj.code}</span>
        </div>
        ${proj.image ? '' : `<div class="card-art">${proj.art}</div>`}
        <div class="card-bottom">
          <h3 class="card-title">${proj.title}</h3>
          <span class="card-sub">${proj.subtitle}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        if (hasDragged) return;
        const activeIdx = mod(Math.round(targetIndex), total);
        if (activeIdx === idx) {
          window.open(proj.url, '_blank', 'noopener,noreferrer');
        } else {
          jumpToProject(idx);
        }
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });

      wheelTrack.appendChild(card);
      cardEls.push(card);

      if (wheelDots) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'wheel-dot';
        dot.setAttribute('aria-label', `Show ${proj.title}`);
        dot.addEventListener('click', () => jumpToProject(idx));
        wheelDots.appendChild(dot);
        dotEls.push(dot);
      }
    });
  }

  let lastRenderedActive = -1;
  function updateDockInfo(activeIdx) {
    if (activeIdx === lastRenderedActive) return;
    lastRenderedActive = activeIdx;
    const proj = PROJECTS[activeIdx];
    if (!proj) return;

    if (dialActiveLabel) dialActiveLabel.textContent = proj.title;
    if (dialActiveSub) dialActiveSub.textContent = proj.subtitle;
    if (dialLiveLink) dialLiveLink.setAttribute('href', proj.url);

    dotEls.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === activeIdx);
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      targetIndex = Math.round(targetIndex) - 1;
      lastAutoTime = performance.now();
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      targetIndex = Math.round(targetIndex) + 1;
      lastAutoTime = performance.now();
    });
  }

  if (wheelViewport) {
    wheelViewport.addEventListener('mouseenter', () => { isHoveringWheel = true; });
    wheelViewport.addEventListener('mouseleave', () => { isHoveringWheel = false; });

    wheelViewport.addEventListener('pointerdown', (e) => {
      isDragging = true;
      hasDragged = false;
      dragStartX = e.clientX;
      dragStartTarget = targetIndex;
      wheelViewport.setPointerCapture(e.pointerId);
    });

    wheelViewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) hasDragged = true;
      targetIndex = dragStartTarget - dx / 220;
      lastAutoTime = performance.now();
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      targetIndex = Math.round(targetIndex);
      lastAutoTime = performance.now();
      setTimeout(() => { hasDragged = false; }, 60);
    };

    wheelViewport.addEventListener('pointerup', endDrag);
    wheelViewport.addEventListener('pointercancel', endDrag);
  }

  function tick(now) {
    // Kinetic Dual-Layer Wavy "ABOUT ME"
    if (!prefersReducedMotion && solidChars.length > 0) {
      const t = now * 0.0024;
      const amp = window.innerWidth < 640 ? 7 : 13;
      for (let i = 0; i < solidChars.length; i++) {
        const phase = t - i * 0.56;
        const ySolid = Math.sin(phase) * amp;
        const rSolid = Math.cos(phase) * 2.8;
        solidChars[i].style.transform = `translate3d(0, ${ySolid.toFixed(2)}px, 0) rotate(${rSolid.toFixed(2)}deg)`;

        const yOut = Math.sin(phase + Math.PI) * (amp * 1.15);
        const rOut = Math.cos(phase + Math.PI) * 3.2;
        outlineChars[i].style.transform = `translate3d(0, ${yOut.toFixed(2)}px, 0) rotate(${rOut.toFixed(2)}deg)`;
      }
    }

    if (!prefersReducedMotion && !isDragging && !isHoveringWheel && now - lastAutoTime > 3800) {
      targetIndex = Math.round(targetIndex) + 1;
      lastAutoTime = now;
    }

    currentIndex += (targetIndex - currentIndex) * (isDragging ? 0.28 : 0.11);

    const vw = window.innerWidth;
    const radius = vw < 640 ? 430 : vw < 1024 ? 640 : 820;
    const angleStep = vw < 640 ? 27 : 21.5;

    const activeIdx = mod(Math.round(currentIndex), total);
    updateDockInfo(activeIdx);

    for (let i = 0; i < total; i++) {
      const card = cardEls[i];
      if (!card) continue;

      let diff = i - mod(currentIndex, total);
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      const angleDeg = diff * angleStep;
      const angleRad = (angleDeg * Math.PI) / 180;

      const x = Math.sin(angleRad) * radius;
      const y = (1 - Math.cos(angleRad)) * radius * 0.85;
      const rot = angleDeg * 0.9;
      const absDiff = Math.abs(diff);
      const scale = Math.max(0.76, 1 - absDiff * 0.065);
      const zIndex = Math.round(40 - absDiff * 10);
      const opacity = absDiff > 2.65 ? 0 : Math.max(0.42, 1 - absDiff * 0.15);

      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.zIndex = String(zIndex);
      card.style.opacity = opacity.toFixed(3);
      card.style.pointerEvents = absDiff > 2.5 ? 'none' : 'auto';

      card.classList.toggle('is-active', i === activeIdx && absDiff < 0.45);
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  /* ------------------------------------------------------------------------
     3. SCROLL REVEAL & TOPBAR ACTIVE TILE SCROLL-SPY
     ------------------------------------------------------------------------ */
  const topbarTiles = document.querySelectorAll('.nav-link[data-section]');
  const trackedSections = ['about', 'projects', 'nexvora', 'skills']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveTile(sectionId) {
    topbarTiles.forEach((tile) => {
      tile.classList.toggle('is-active', tile.dataset.section === sectionId);
    });
  }

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveTile(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    trackedSections.forEach((sec) => spyObserver.observe(sec));
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     4. CONTACT PROJECT-TYPE CHIPS & FORM FEEDBACK
     ------------------------------------------------------------------------ */
  let selectedType = 'AI-Powered Website';
  const chipsContainer = document.getElementById('projectTypeChips');
  if (chipsContainer) {
    const chips = chipsContainer.querySelectorAll('.chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        selectedType = chip.dataset.type || chip.textContent.trim();
      });
    });
  }

  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('senderName');
      const sender = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'there';
      formStatus.textContent = `Thanks, ${sender}! Your ${selectedType} inquiry has been received. You can also connect via nexvora-web.vercel.app.`;
      contactForm.reset();
    });
  }
})();
