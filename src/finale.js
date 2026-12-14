/**
 * Footer animation, as on positionxero.com/experience: each time the footer comes into view
 * the X is alone, then the drafting grid and circle are drawn, the other letters appear in
 * wireframe and fill in, and the construction lines go. The timing lives in style.css.
 */
export function initFinale(el, { reducedMotion }) {
  if (!el || reducedMotion) return;
  el.classList.add('is-ready');
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.35) el.classList.add('is-playing');
      // Fully out of view: reset, so it plays again next time.
      else if (!entry.isIntersecting) el.classList.remove('is-playing');
    },
    { threshold: [0, 0.35] },
  );
  observer.observe(el);
}
