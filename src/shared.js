/**
 * Shared AX Shoots Interactive Engine
 * - Sound & Haptics Engine (Web Audio API)
 * - Cinematic Page Loader
 * - Swipeable Right-Side Navigation Drawer (<dialog> + Scroll Snap + IntersectionObserver)
 */

export class SoundAndHapticEngine {
  constructor() {
    this.audioCtx = null;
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

  vibrate(ms = 10) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(ms); } catch (e) { }
    }
  }

  playHover() {
    this.vibrate(6);
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.04);
      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) { }
  }

  playClick() {
    this.vibrate(14);
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) { }
  }

  playReelOpen() {
    this.vibrate([15, 25, 20]);
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.25);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (e) { }
  }

  playClose() {
    this.vibrate(8);
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      gain.gain.setValueAtTime(0.03, now);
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

export function bootstrapAXShoots(loaderStages) {
  initLoader(loaderStages);

  const onReady = () => {
    bindInteractiveSFX();
    initNavigationDrawer();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('click', () => sfx.initAudio(), { once: true });
  window.addEventListener('touchstart', () => sfx.initAudio(), { once: true });
}
