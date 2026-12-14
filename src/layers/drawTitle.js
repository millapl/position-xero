const SVG = 'http://www.w3.org/2000/svg';

/**
 * Prepares a title to be "drawn": each word gets an SVG copy on top of it, whose outline is
 * traced by CSS. The HTML text keeps the layout (so lines still wrap), then fills in.
 */
export function prepareDrawTitle(title) {
  const words = title.textContent.trim().split(/\s+/);

  const spans = words.map((word) => {
    const span = document.createElement('span');
    span.className = 'draw__word';

    const fill = document.createElement('span');
    fill.className = 'draw__fill';
    fill.textContent = word;

    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('aria-hidden', 'true'); // decorative copy, the text is read once
    const text = document.createElementNS(SVG, 'text');
    text.setAttribute('y', '0.833em'); // baseline of the title font at line-height 1
    text.textContent = word;
    svg.append(text);

    span.append(fill, svg);
    return span;
  });

  title.classList.add('draw');
  title.replaceChildren(...spans.flatMap((span, i) => (i ? [' ', span] : [span])));
}
