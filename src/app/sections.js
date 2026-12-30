import gsap from 'gsap';

// Keep to real time when frames are dropped, or the page would fall behind the voice.
gsap.ticker.lagSmoothing(0);

// The parts of the page the guide talks about, in the order of tour.json.
const spots = {
  hero: '.hero',
  payments: '.story:nth-child(1)',
  assistant: '.story:nth-child(2)',
  board: '.story:nth-child(3)',
  caster: '#projects',
  vlow: '.vlow',
  apps: '#apps',
  experience: '#experience',
  skills: '#skills',
  contact: '#contact',
};
const stories = ['payments', 'assistant', 'board'];

// The CSS pins the stories, and gives sections the height of the screen, under the same condition.
export const snaps = () => window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 480px)').matches;

// Where the page can rest in each part. A part taller than the screen scrolls freely from start to end.
export function sections(steps) {
  const screen = window.innerHeight;
  const bottom = document.documentElement.scrollHeight - screen;
  const impact = document.querySelector('#impact');
  return steps.map(({ at }) => {
    const story = stories.indexOf(at);
    if (story >= 0 && snaps()) {
      const start =
        impact.getBoundingClientRect().top +
        window.scrollY +
        ((impact.offsetHeight - screen) * (story + 0.65)) / stories.length;
      return { start: Math.round(start), end: Math.round(start) };
    }
    const element = document.querySelector(spots[at]);
    // Caster is the first of the two personal projects, so its part ends where VLOW starts.
    const last = at === 'caster' ? document.querySelector('.caster') : element;
    const start = Math.min(bottom, Math.round(element.getBoundingClientRect().top + window.scrollY));
    const end = Math.round(last.getBoundingClientRect().bottom + window.scrollY - screen);
    return { start, end: Math.max(start, Math.min(bottom, end)) };
  });
}

export function sectionAt(parts, y) {
  return parts.findLastIndex(({ start }, i) => i === 0 || y >= (parts[i - 1].end + start) / 2);
}

let moving = null;

export function stopMoving() {
  moving?.kill();
  moving = null;
}

// Glides to a place on the page; a longer way takes a little longer.
export function glide(top) {
  stopMoving();
  stopPan();
  if (!snaps()) return window.scrollTo({ top, behavior: 'instant' });
  const from = window.scrollY;
  const place = { y: from };
  moving = gsap.to(place, {
    y: top,
    duration: gsap.utils.clamp(0.6, 1.1, (Math.abs(top - from) / window.innerHeight) * 0.9),
    ease: 'power3.inOut',
    onUpdate: () => window.scrollTo({ top: place.y, behavior: 'instant' }),
    onComplete: () => {
      moving = null;
    },
  });
}

let pan = null;

export function stopPan() {
  pan?.kill();
  pan = null;
}

// Moves slowly through a part that is taller than the screen while it is being told.
export function panTo(top, seconds) {
  stopPan();
  if (!snaps()) return;
  const place = { y: window.scrollY };
  pan = gsap.to(place, {
    y: top,
    duration: seconds,
    ease: 'sine.inOut',
    onUpdate: () => window.scrollTo({ top: place.y, behavior: 'instant' }),
  });
}

const QUIET = 120; // ms without wheel events after which the next one is a new gesture
const SWIPE = 36; // px
const EDGE = 2;

const KEYS = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };

// One wheel gesture, swipe or key press moves on one part. Parts taller than the screen scroll as usual
// up to their edge, where the scroll stops; the next gesture then moves on.
// Calls onRest(index) as soon as a part is chosen, or when free scrolling stops in one.
export function watchSections(steps, onRest) {
  let wait;
  let wheelAt = 0;
  let wheelSize = 0;
  let used = false; // this wheel gesture has already moved the page, the rest of it is momentum
  let touch = null;

  // Where a move in this direction leads: null lets the browser scroll, otherwise a place to glide to.
  const ahead = direction => {
    const parts = sections(steps);
    const y = window.scrollY;
    const index = sectionAt(parts, y);
    const { start, end } = parts[index];
    if (direction > 0 ? y < end - EDGE : y > start + EDGE) return { parts, index, edge: direction > 0 ? end : start };
    const next = parts[index + direction];
    return next ? { parts, index: index + direction, top: direction > 0 ? next.start : next.end } : { parts, index };
  };
  const move = ({ index, top }) => {
    if (top === undefined) return;
    glide(top);
    onRest(index);
  };

  const onWheel = event => {
    if (!snaps() || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const now = performance.now();
    const size = Math.abs(event.deltaY);
    // Momentum only gets weaker, so a clearly stronger event is a new push.
    const fresh = now - wheelAt > QUIET || (!moving && size > 12 && size > wheelSize * 1.6);
    wheelAt = now;
    wheelSize = size;
    if (fresh) used = false;
    if (moving || used) {
      used = true;
      return event.preventDefault();
    }
    const direction = Math.sign(event.deltaY);
    const goal = ahead(direction);
    if (goal.edge !== undefined) {
      const step = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY;
      const past = direction > 0 ? window.scrollY + step >= goal.edge : window.scrollY + step <= goal.edge;
      if (!past) return;
      event.preventDefault();
      used = true;
      window.scrollTo({ top: goal.edge, behavior: 'instant' });
      return;
    }
    event.preventDefault();
    used = true;
    move(goal);
  };

  const onTouchStart = ({ touches }) => {
    touch = touches.length === 1 ? { y: touches[0].clientY, x: touches[0].clientX } : null;
  };
  const onTouchMove = event => {
    if (!snaps() || !touch) return;
    const down = touch.y - event.touches[0].clientY;
    const aside = touch.x - event.touches[0].clientX;
    if (moving || touch.held) return event.cancelable && event.preventDefault();
    if (touch.free || !down) return;
    if (Math.abs(aside) > Math.abs(down)) return;
    const goal = ahead(Math.sign(down));
    // Inside a tall part the finger scrolls the page itself.
    if (goal.edge !== undefined) {
      touch.free = true;
      return;
    }
    if (event.cancelable) event.preventDefault();
    if (Math.abs(down) < SWIPE) return;
    touch.held = true;
    move(goal);
  };
  const onTouchEnd = () => {
    touch = null;
    later();
  };

  const onKey = event => {
    const direction = event.key === ' ' && event.shiftKey ? -1 : KEYS[event.key];
    const typing = event.target.closest?.('input, textarea, select, button, summary, video, [contenteditable]');
    if (!direction || !snaps() || event.metaKey || event.ctrlKey || event.altKey) return;
    if (typing && event.key === ' ') return;
    if (moving) return event.preventDefault();
    const goal = ahead(direction);
    if (goal.edge !== undefined) return;
    event.preventDefault();
    move(goal);
  };

  // Links, the scrollbar and touch momentum can stop between two parts; go to the nearest edge.
  const settle = () => {
    if (moving || touch) return;
    const parts = sections(steps);
    const y = window.scrollY;
    const index = sectionAt(parts, y);
    const { start, end } = parts[index];
    if (snaps() && (y < start - EDGE || y > end + EDGE)) glide(y < start ? start : end);
    onRest(index);
  };
  const later = () => {
    clearTimeout(wait);
    if (!moving) wait = setTimeout(settle, 160);
  };

  onRest(sectionAt(sections(steps), window.scrollY));
  const events = [
    ['wheel', onWheel, { passive: false }],
    ['touchstart', onTouchStart, { passive: true }],
    ['touchmove', onTouchMove, { passive: false }],
    ['touchend', onTouchEnd, { passive: true }],
    ['touchcancel', onTouchEnd, { passive: true }],
    ['keydown', onKey],
    ['scroll', later, { passive: true }],
    ['resize', later],
  ];
  events.forEach(([name, run, options]) => window.addEventListener(name, run, options));
  return () => {
    clearTimeout(wait);
    stopMoving();
    stopPan();
    events.forEach(([name, run, options]) => window.removeEventListener(name, run, options));
  };
}
