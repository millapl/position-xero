import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initPageSnap } from './pageSnap.js';

gsap.registerPlugin(ScrollTrigger);

// Mobile browsers resize the viewport when the URL bar collapses; refreshing then would jump.
ScrollTrigger.config({ ignoreMobileResize: true });

function initSmoothScroll() {
  const lenis = new Lenis({ autoRaf: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/**
 * One ScrollTrigger per runway. Each writes its 0→1 progress into a shared state
 * object; consumers are pure functions of that state, so scrolling backwards or
 * jumping to any position always produces the same frame.
 */
export function initScroll({ reducedMotion, onChange }) {
  const lenis = reducedMotion ? null : initSmoothScroll();
  if (lenis) initPageSnap(lenis);

  const runways = [...document.querySelectorAll('.runway')];
  const state = {
    order: runways.map((el) => el.dataset.runway),
    progress: {},
    length: {},
    current: runways[0].dataset.runway,
  };

  let ready = false;

  const emit = () => {
    // Runways are contiguous, so the current one is the last that has started.
    state.current = state.order.findLast((name) => state.progress[name] > 0) ?? state.order[0];
    onChange(state);
  };

  const triggers = runways.map((el) => {
    const name = el.dataset.runway;
    const sync = (self) => {
      state.progress[name] = self.progress;
      state.length[name] = self.end - self.start;
      if (ready) emit();
    };
    return ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom top',
      onUpdate: sync,
      onRefresh: sync,
    });
  });

  triggers.forEach((trigger, i) => {
    state.progress[state.order[i]] = trigger.progress;
    state.length[state.order[i]] = trigger.end - trigger.start;
  });
  ready = true;
  emit();

  return { lenis, state };
}
