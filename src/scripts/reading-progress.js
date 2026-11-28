/**
 * Reading progress bar.
 * Activates on pages that contain [data-reading-progress] or .case-body.
 * Renders a thin fixed bar at the top of the viewport.
 * Respects prefers-reduced-motion: bar jumps to final position instantly.
 */
export function initReadingProgress() {
  const bar = document.querySelector('.reading-progress-bar');
  if (!bar) return;

  // Find the scrollable content region
  const content =
    document.querySelector('[data-reading-progress]') ||
    document.querySelector('.case-body') ||
    document.querySelector('main');
  if (!content) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    const rect = content.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    if (total <= 0) { bar.style.setProperty('--progress', '100%'); return; }
    const scrolled = Math.max(0, -rect.top);
    const pct = Math.min(100, (scrolled / total) * 100).toFixed(2);
    bar.style.setProperty('--progress', pct + '%');
    bar.setAttribute('aria-valuenow', Math.round(pct));
  }

  // Apply transition only when motion is acceptable
  function applyTransition() {
    bar.style.transition = reduced.matches ? 'none' : 'width 0.1s linear';
  }
  applyTransition();
  reduced.addEventListener('change', applyTransition);

  let scheduled = false;
  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; update(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}
