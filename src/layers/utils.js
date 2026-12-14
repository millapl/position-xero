/** Sets opacity and also removes fully transparent elements from hit-testing and focus. */
export function show(el, opacity) {
  el.style.opacity = opacity;
  el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
}

// Share of a runway over which one light sheet hands over to the next.
export const HANDOVER = 0.14;
const MAX_BLUR = 16; // px, when a sheet is almost invisible

/** Soft focus change: the less visible a layer is, the more out of focus it is. */
export function blurByOpacity(el) {
  const opacity = Number(el.style.opacity);
  const between = opacity > 0 && opacity < 1;
  el.style.filter = between ? `blur(${((1 - opacity) * MAX_BLUR).toFixed(1)}px)` : '';
}

/** Slides and fades items in one after the other as `t` goes from 0 to 1. */
export function stagger(items, t) {
  items.forEach((item, i) => {
    const local = Math.min(1, Math.max(0, t * (items.length + 1) - i));
    item.style.opacity = local;
    item.style.translate = `0 ${(1 - local) * 20}px`;
  });
}
