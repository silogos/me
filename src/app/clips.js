'use client';

import { useEffect, useRef, useState } from 'react';

const clips = ['cartoon-3d', 'neon', 'comic', 'snow-globe'];

// Clips load and play only while on screen. With reduced motion they wait for the button.
export default function Clips() {
  const group = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(group.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    group.current.querySelectorAll('video').forEach(video => {
      // play() rejects if autoplay is blocked or we pause first; the poster is fine then.
      if (playing && visible) video.play().catch(() => {});
      else video.pause();
    });
  }, [playing, visible]);

  return (
    <div>
      <div className="clips" ref={group} role="img" aria-label="Four short animated videos made with VLOW">
        {clips.map(clip => (
          <video
            key={clip}
            src={`/me/vlow/${clip}.mp4`}
            poster={`/me/vlow/${clip}.jpg`}
            width="360"
            height="640"
            preload="none"
            muted
            loop
            playsInline
          />
        ))}
      </div>
      <button className="toggle" type="button" onClick={() => setPlaying(!playing)}>
        {playing ? 'Pause clips' : 'Play clips'}
      </button>
    </div>
  );
}
