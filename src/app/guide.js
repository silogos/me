'use client';

import { useEffect, useRef, useState } from 'react';
import mouth2 from '../images/guide/mouth2.webp';
import mouth3 from '../images/guide/mouth3.webp';
import mouth6 from '../images/guide/mouth6.webp';
import pose2 from '../images/guide/pose2.webp';
import pose3 from '../images/guide/pose3.webp';
import pose6 from '../images/guide/pose6.webp';
import steps from '../tour.json';
import voice from '../tour-voice.json';
import { glide, panTo, sections, stopPan, watchSections } from './sections';

// Where the mouth sits on each pose, in pixels of the pose image.
const poses = {
  welcome: { image: pose2, mouth: mouth2, x: 167, y: 163, w: 185, h: 121 },
  point: { image: pose3, mouth: mouth3, x: 151, y: 157, w: 183, h: 119 },
  thanks: { image: pose6, mouth: mouth6, x: 133, y: 160, w: 182, h: 117 },
};

// Mouth shapes in the order they appear in the mouth images. The last one is the mouth at rest.
const SHAPES = 'AIUEOMFLSR';
const REST = SHAPES.indexOf('R');
const sounds = [
  [/^(oo|ew)/, 'U', 2],
  [/^(ee|ea|ey)/, 'I', 2],
  [/^(ow|ou|oa)/, 'O', 2],
  [/^th/, 'L', 1],
  [/^(sh|ch|ck)/, 'S', 1],
  [/^a/, 'A', 2],
  [/^[iy]/, 'I', 1.6],
  [/^[uw]/, 'U', 1.6],
  [/^e/, 'E', 1.4],
  [/^o/, 'O', 2],
  [/^[mbp]/, 'M', 1.2],
  [/^[fv]/, 'F', 1.2],
  [/^l/, 'L', 1],
  [/^[a-z0-9]/, 'S', 0.9],
  [/^[.?!]/, 'R', 7],
  [/^,/, 'R', 4],
];
const SECONDS = 0.055;

// Estimates from the spelling which mouth shape is on until which second.
function spell(text, start = 0) {
  const track = [];
  let rest = text.toLowerCase();
  let end = start;
  while (rest) {
    const sound = sounds.find(([pattern]) => pattern.test(rest));
    if (sound) {
      end += sound[2] * SECONDS;
      track.push({ end, shape: SHAPES.indexOf(sound[1]) });
    }
    rest = rest.slice(sound ? rest.match(sound[0])[0].length : 1);
  }
  return track;
}

// With a recording, every word is fitted to the time at which it is spoken.
function fit(text, words) {
  return text.split(/\s+/).flatMap((word, i) => {
    const [start, end] = words[i];
    const track = spell(word.replace(/[.,?!]/g, ''));
    const scale = (end - start) / (track.at(-1)?.end || 1);
    return [{ end: start, shape: REST }, ...track.map(sound => ({ ...sound, end: start + sound.end * scale }))];
  });
}

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A recording only counts while its text is still the text on the page.
const recording = (step, lang) => {
  const clip = voice[lang]?.[step.at];
  return clip?.text === step[lang] ? clip : null;
};

function Character({ step, lang, talking, player, onDone }) {
  const mouth = useRef(null);
  const done = useRef(onDone);
  const { image, mouth: sheet, x, y, w, h } = poses[step.pose];

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const show = shape => mouth.current?.style.setProperty('--shape', shape);
    if (!talking) return show(REST);
    const clip = player && recording(step, lang);
    const track = clip ? fit(step[lang], clip.words) : spell(step[lang]);
    let elapsed = 0;
    let last;
    let frame;
    const tick = now => {
      // Without sound, a tab in the background gets no frames; don't jump ahead when it comes back.
      elapsed = clip ? player.currentTime : elapsed + Math.min((now - (last ?? now)) / 1000, 0.1);
      last = now;
      const sound = track.find(({ end }) => end > elapsed);
      show(sound && player && !calm() ? sound.shape : REST); // no sound, no moving mouth
      if (clip ? !player.ended && !player.error : sound) frame = requestAnimationFrame(tick);
      else done.current?.();
    };
    if (clip) {
      player.src = `/me/tour/${lang}-${step.at}.mp3`;
      player.play().catch(() => {});
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      player?.pause();
    };
  }, [step, lang, talking, player]);

  const share = (part, whole) => `${(part / whole) * 100}%`;
  return (
    <span className="character">
      <img key={step.pose} src={image.src} width={image.width} height={image.height} alt="" />
      <span
        ref={mouth}
        style={{
          left: share(x, image.width),
          top: share(y, image.height),
          width: share(w, image.width),
          height: share(h, image.height),
          backgroundImage: `url(${sheet.src})`,
        }}
      />
    </span>
  );
}

const words = {
  en: {
    go: 'Navigate me',
    stop: 'Stop',
    sound: 'Sound on',
    mute: 'Sound off',
    hide: 'Hide',
    show: 'Show guide',
    again: 'Tell me about this part',
  },
  id: {
    go: 'Pandu saya',
    stop: 'Berhenti',
    sound: 'Pakai suara',
    mute: 'Tanpa suara',
    hide: 'Tutup',
    show: 'Tampilkan pemandu',
    again: 'Ceritakan bagian ini',
  },
};

// Safari only lets a player speak later on if it has played something during a click.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';
const newPlayer = () => {
  const player = new Audio(SILENCE);
  player.play().catch(() => {});
  return player;
};

// The guide stands in the hero, then follows along in the corner and talks about each part the page rests on.
// "Navigate me" makes the page move on by itself once a part has been told.
export default function Guide() {
  const [lang, setLang] = useState('en');
  const [index, setIndex] = useState(0);
  const [talking, setTalking] = useState(false);
  const [open, setOpen] = useState(false); // the controls in the corner
  const [hidden, setHidden] = useState(false);
  const [player, setPlayer] = useState(null);
  const [leading, setLeading] = useState(false);
  const dock = useRef(null);
  const step = steps[index];
  const label = words[lang];

  const tell = () => setTalking(true);
  const goTo = part => {
    glide(sections(steps)[part].start);
    setIndex(part);
  };

  useEffect(() => {
    if (navigator.language.startsWith('id')) setLang('id');
    // Fetch every pose, so changing pose doesn't flicker.
    Object.values(poses).forEach(({ image, mouth }) => [image, mouth].forEach(({ src }) => (new Image().src = src)));
    return watchSections(steps, setIndex);
  }, []);

  useEffect(() => {
    setTalking(false);
    setOpen(false);
    if (hidden) return;
    const wait = setTimeout(tell, index === 0 ? 1000 : 700); // when the page has arrived
    return () => clearTimeout(wait);
  }, [index, hidden]);

  // Put the controls away again when they are not being used.
  useEffect(() => {
    if (!open || talking) return;
    const check = setInterval(() => !dock.current?.matches(':hover, :has(:focus-visible)') && setOpen(false), 3000);
    return () => clearInterval(check);
  }, [open, talking]);

  // Whoever scrolls takes over again.
  useEffect(() => {
    if (!leading) return;
    const stop = () => setLeading(false);
    const onKey = ({ key }) =>
      ['Escape', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(key) && stop();
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchmove', stop, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
      window.removeEventListener('keydown', onKey);
    };
  }, [leading]);

  // Show the whole of a long part while telling about it: rest at the top first, and at the end.
  useEffect(() => {
    if (!leading || !talking) return;
    const { start, end } = sections(steps)[index];
    const seconds = recording(step, lang)?.words.at(-1)[1] ?? 0;
    if (end - start < 40 || seconds < 6) return;
    const wait = setTimeout(() => panTo(end, seconds - 4), 2000);
    return () => {
      clearTimeout(wait);
      stopPan();
    };
  }, [leading, talking, index, step, lang]);

  const next = useRef(0);
  useEffect(() => () => clearTimeout(next.current), [index, leading]);
  const onDone = () => {
    setTalking(false);
    if (!leading) return;
    if (index === steps.length - 1) setLeading(false);
    else next.current = setTimeout(() => goTo(index + 1), 1200);
  };

  // Browsers only allow sound after a click, so the first one anywhere on the page turns it on,
  // unless the visitor has turned the sound off.
  const muted = useRef(false);
  const unmute = () => {
    if (!player && !muted.current && voice.en) setPlayer(newPlayer());
  };
  useEffect(() => {
    if (player || hidden) return;
    const onClick = ({ target }) => {
      const link = target.closest('a');
      const inPage = link?.getAttribute('href').startsWith('#');
      // The guide's own buttons decide for themselves, and a link that leaves the page shouldn't start a talk.
      if (muted.current || target.closest('.host, .tour') || (link && !inPage)) return;
      unmute();
      if (!link) tell();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [player, hidden]);
  const lead = () => {
    if (leading) return setLeading(false);
    unmute();
    setHidden(false);
    setLeading(true);
    // Start with the greeting, or go on from the part on screen; after the last part start over.
    if (index > 0) goTo((index + 1) % steps.length);
    else tell();
  };
  const speak = code => {
    setLang(code);
    if (hidden) return;
    unmute();
    tell();
  };
  const again = () => {
    setOpen(true);
    unmute();
    tell();
  };
  const toggleSound = () => {
    muted.current = Boolean(player);
    setPlayer(player ? null : newPlayer());
    if (!player) tell();
  };
  const toggleHidden = () => {
    setLeading(false);
    setHidden(!hidden);
  };

  const controls = (
    <div className="controls">
      <div className="langs" role="group" aria-label="Guide language">
        {['en', 'id'].map(code => (
          <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => speak(code)}>
            {code === 'en' ? 'English' : 'Indonesia'}
          </button>
        ))}
      </div>
      <div className="lead-row">
        <button type="button" className="go" onClick={lead}>
          {leading ? label.stop : label.go}
        </button>
        {recording(step, lang) && (
          <button type="button" className="toggle" onClick={toggleSound}>
            {player ? label.mute : label.sound}
          </button>
        )}
        {(index > 0 || hidden) && (
          <button type="button" className="toggle" onClick={toggleHidden}>
            {hidden ? label.show : label.hide}
          </button>
        )}
      </div>
    </div>
  );
  const character = <Character step={step} lang={lang} talking={talking} player={player} onDone={onDone} />;

  return (
    <>
      <div className="host enter" lang={lang}>
        <p className="spoken">{steps[0][lang]}</p>
        {controls}
        <div aria-hidden="true">
          {index === 0 ? character : <Character step={steps[0]} lang={lang} talking={false} />}
        </div>
      </div>
      {index > 0 && !hidden && (
        <aside
          className="tour"
          ref={dock}
          aria-label="Guide"
          lang={lang}
          onPointerEnter={({ pointerType }) => pointerType === 'mouse' && setOpen(true)}
        >
          <p className="spoken">{step[lang]}</p>
          {open
            ? controls
            : leading && (
                <button type="button" className="go" onClick={lead}>
                  {label.stop}
                </button>
              )}
          <button type="button" className="again" aria-label={label.again} aria-expanded={open} onClick={again}>
            {character}
          </button>
        </aside>
      )}
    </>
  );
}
