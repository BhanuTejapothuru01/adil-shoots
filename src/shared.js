/**
 * Shared AX Shoots Interactive Engine
 * - Sound & Haptics Engine (Web Audio API)
 * - Cinematic Page Loader
 * - Swipeable Right-Side Navigation Drawer (<dialog> + Scroll Snap + IntersectionObserver)
 */

export class SoundAndHapticEngine {
  constructor() {
    this.audioCtx = null;
    this.lastHoverTime = 0;
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  vibrate(pattern = 10) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(pattern); } catch (e) { }
    }
  }

  playHover() {
    const nowMs = Date.now();
    if (nowMs - this.lastHoverTime < 50) return;
    this.lastHoverTime = nowMs;
    this.vibrate([8]);
    this.initAudio();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.03);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (e) { }
  }

  playClick() {
    this.vibrate([22]);
    this.initAudio();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.05);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) { }
  }

  playReelOpen() {
    this.vibrate([45, 25, 65]);
    this.initAudio();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const sub = this.audioCtx.createOscillator();
      const subGain = this.audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(120, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.38);
      subGain.gain.setValueAtTime(0.35, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      sub.connect(subGain);
      subGain.connect(this.audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.4);

      const snap = this.audioCtx.createOscillator();
      const snapGain = this.audioCtx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(2200, now);
      snap.frequency.exponentialRampToValueAtTime(400, now + 0.12);
      snapGain.gain.setValueAtTime(0.1, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      snap.connect(snapGain);
      snapGain.connect(this.audioCtx.destination);
      snap.start(now);
      snap.stop(now + 0.12);
    } catch (e) { }
  }

  playClose() {
    this.vibrate([15]);
    this.initAudio();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) { }
  }
}

export const sfx = new SoundAndHapticEngine();
window.axSfx = sfx;

export function initLoader(stages) {
  const loader = document.getElementById('page-loader');
  const percentEl = document.getElementById('loader-percent');
  const barEl = document.getElementById('loader-bar');
  const statusEl = document.getElementById('loader-status');
  const timecodeEl = document.getElementById('loader-timecode');

  if (!loader) return;

  let currentPercent = 0;
  let frame = 0;
  const statusStages = stages || [
    { at: 15, text: 'INITIALIZING TIMELINE...' },
    { at: 35, text: 'IMPORTING 4K FOOTAGE...' },
    { at: 55, text: 'APPLYING RETENTION HOOKS...' },
    { at: 75, text: 'SYNCING 808 AUDIO DESIGN...' },
    { at: 90, text: 'COLOR GRADING REELS...' },
    { at: 100, text: 'RENDER COMPLETE' }
  ];

  const timecodeInterval = setInterval(() => {
    frame++;
    const ff = String(frame % 60).padStart(2, '0');
    const ss = String(Math.floor(frame / 60) % 60).padStart(2, '0');
    if (timecodeEl) timecodeEl.textContent = `00:00:${ss}:${ff}`;
  }, 16);

  const interval = setInterval(() => {
    if (currentPercent < 90) {
      currentPercent += Math.floor(Math.random() * 10) + 6;
      if (currentPercent > 90) currentPercent = 90;
      updateProgress(currentPercent);
    }
  }, 40);

  function updateProgress(val) {
    if (percentEl) percentEl.textContent = val + '%';
    if (barEl) barEl.style.width = val + '%';
    const match = statusStages.filter(s => val >= s.at).pop();
    if (match && statusEl) statusEl.textContent = match.text;
  }

  function finishLoader() {
    clearInterval(interval);
    clearInterval(timecodeInterval);
    updateProgress(100);
    setTimeout(() => {
      loader.classList.add('loaded');
      loader.setAttribute('aria-busy', 'false');
      setTimeout(() => {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 550);
    }, 120);
  }

  if (document.readyState === 'complete') {
    finishLoader();
  } else {
    window.addEventListener('load', finishLoader);
    setTimeout(finishLoader, 1500);
  }
}

export function initNavigationDrawer() {
  const drawer = document.getElementById('nav-drawer');
  const openBtn = document.getElementById('nav-drawer-open');
  const closeBtn = document.getElementById('nav-drawer-close');
  if (!drawer || !openBtn || !closeBtn) return;

  const scroller = drawer.querySelector('.Drawer-scroller');
  const sheet = drawer.querySelector('.Drawer-sheet');
  if (!scroller || !sheet) return;

  let isClosing = false;

  // Fallback backdrop opacity driver for browsers without scroll-driven animations
  if (!CSS.supports('animation-timeline: scroll()')) {
    scroller.addEventListener('scroll', () => {
      const maxScroll = sheet.offsetWidth || 1;
      const ratio = Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    });
  }

  async function openDrawer() {
    sfx.playClick();
    isClosing = false;
    drawer.showModal();

    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: 0, behavior: 'instant' });
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))
      );
    }

    scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'auto' });
  }

  function closeDrawer() {
    if (!drawer.open || isClosing) return;
    isClosing = true;
    sfx.playClose();
    scroller.scrollTo({ left: 0, behavior: 'auto' });

    // Safety fallback if reduced-motion or instantaneous scroll skips observer batching
    setTimeout(() => {
      if (drawer.open && scroller.scrollLeft <= 2) {
        onDrawerClosed();
      }
    }, 450);
  }

  function onDrawerOpened() {
    openBtn.setAttribute('aria-expanded', 'true');
  }

  function onDrawerClosed() {
    if (drawer.open) {
      drawer.close();
    }
    isClosing = false;
    openBtn.setAttribute('aria-expanded', 'false');
  }

  const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        onDrawerClosed();
      } else if (entry.intersectionRatio >= 0.99 && drawer.open) {
        onDrawerOpened();
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  observer.observe(sheet);

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);

  // Light-dismiss when clicking backdrop outside sheet
  drawer.addEventListener('click', (event) => {
    if (!sheet.contains(event.target)) {
      closeDrawer();
    }
  });

  // Intercept Escape key so drawer slides out instead of snapping shut
  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  // Close drawer smoothly if clicking an internal hash link on the current page
  drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer());
  });
}

export function bindInteractiveSFX() {
  const interactiveElements = document.querySelectorAll(
    'a, button, .reel-item, .project-card, .workflow-card, .service-card-interactive, .btn-skew, .btn-skew-secondary, .btn-social'
  );
  interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => sfx.playHover());
    el.addEventListener('click', () => {
      if (!el.classList.contains('reel-item') && !el.classList.contains('project-card')) {
        sfx.playClick();
      }
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
}

export function initLazyAndAutoplayVideos() {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function syncReducedMotion(prefersReducedMotion) {
    for (const video of document.querySelectorAll('video[autoplay], video[data-autoplay]')) {
      if (prefersReducedMotion) {
        video.removeAttribute('autoplay');
        video.pause();
      } else if (!video.hasAttribute('loading') || Object.hasOwn(HTMLMediaElement.prototype, 'loading')) {
        video.setAttribute('autoplay', '');
        video.play().catch(() => { });
      }
    }
  }

  syncReducedMotion(reducedMotionQuery.matches);
  reducedMotionQuery.addEventListener('change', (event) => {
    syncReducedMotion(event.matches);
  });

  // Fallback for browsers without native <video loading="lazy"> support
  const supportsLazyMedia = Object.hasOwn(HTMLMediaElement.prototype, 'loading');
  if (!supportsLazyMedia) {
    const lazyMediaElements = document.querySelectorAll('video[loading="lazy"]');
    if (lazyMediaElements.length > 0) {
      const mediaObserver = new IntersectionObserver(
        (entries, observer) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const media = entry.target;

            if (media.dataset.poster) {
              media.poster = media.dataset.poster;
              delete media.dataset.poster;
            }
            if (media.dataset.preload) {
              media.preload = media.dataset.preload;
              delete media.dataset.preload;
            }
            if (media.dataset.src) {
              media.src = media.dataset.src;
              delete media.dataset.src;
            }
            for (const source of media.querySelectorAll('source[data-src]')) {
              source.src = source.dataset.src;
              delete source.dataset.src;
            }

            media.load();
            if (media.dataset.autoplay && !reducedMotionQuery.matches) {
              media.setAttribute('autoplay', '');
              media.play().catch(() => { });
            }
            observer.unobserve(media);
          }
        },
        { rootMargin: '250px 0px' }
      );

      for (const media of lazyMediaElements) {
        if (media.hasAttribute('autoplay')) {
          media.dataset.autoplay = '1';
          media.removeAttribute('autoplay');
          media.pause();
        }
        if (media.hasAttribute('poster')) {
          media.dataset.poster = media.getAttribute('poster');
          media.removeAttribute('poster');
        }
        if (media.hasAttribute('preload') && media.getAttribute('preload') !== 'none') {
          media.dataset.preload = media.getAttribute('preload');
        }
        for (const source of media.querySelectorAll('source[src]')) {
          source.dataset.src = source.getAttribute('src');
          source.removeAttribute('src');
        }
        media.preload = 'none';
        mediaObserver.observe(media);
      }
    }
  }
}

export function initGhostScrollAndHover() {
  const ghostCards = document.querySelectorAll(
    '.reel-item, .project-card, .service-card-interactive, .workflow-card'
  );

  // Subtle ethereal pointer mist aura tracking
  ghostCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });

  // IntersectionObserver scroll-glide fallback for browsers without native view() animation-timeline
  const supportsViewTimeline = CSS.supports(
    '(animation-timeline: view()) and (animation-range: entry)'
  );
  const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  if (!supportsViewTimeline && allowsMotion && ghostCards.length > 0) {
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const scrollObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const r = entry.intersectionRatio;
          const clamped = Math.min(1, r / 0.35);
          entry.target.style.opacity = String(0.25 + clamped * 0.75);
        }
      },
      { threshold: thresholds }
    );
    ghostCards.forEach((el) => scrollObserver.observe(el));
  }
}

export function bootstrapAXShoots(loaderStages) {
  initLoader(loaderStages);

  const onReady = () => {
    bindInteractiveSFX();
    initNavigationDrawer();
    initLazyAndAutoplayVideos();
    initGhostScrollAndHover();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('click', () => sfx.initAudio(), { once: true });
  window.addEventListener('touchstart', () => sfx.initAudio(), { once: true });
}
