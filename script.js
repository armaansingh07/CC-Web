(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.getElementById('scrollProgress');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Scroll progress is updated in one animation frame at a time.
  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();

  // Reveal content as it enters the viewport; fall back to visible content.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Screenshot frames stay intentional when the optional original images are absent.
  document.querySelectorAll('.screen-frame img').forEach(img => {
    const showImage = () => img.closest('.screen-frame')?.classList.add('has-image');
    img.addEventListener('load', showImage, { once: true });
    if (img.complete && img.naturalWidth > 0) showImage();
    img.addEventListener('error', () => img.closest('.screen-frame')?.classList.remove('has-image'), { once: true });
  });

  // Pointer spotlight and restrained 3D tilt on fine-pointer devices only.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      let frame = 0;
      const move = event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${x * 100}%`);
          card.style.setProperty('--my', `${y * 100}%`);
          card.style.setProperty('--rx', `${(0.5 - y) * 3.2}deg`);
          card.style.setProperty('--ry', `${(x - 0.5) * 3.2}deg`);
          card.style.setProperty('--lift', '-3px');
        });
      };
      const reset = () => {
        cancelAnimationFrame(frame);
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--lift', '0px');
      };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', reset);
    });
  }

  // Register the lightweight shell cache; APK downloads and remote fonts are never cached.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}), { once: true });
  }
})();
