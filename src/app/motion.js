'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MOTION = '(prefers-reduced-motion: no-preference)';

// One idea throughout: screens and panels rise into place, and the career bars grow in order.
export default function Motion({ children }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const jobs = gsap.utils.toArray('.job');

      // Opening a role changes the page height, and the refresh that follows stops a smooth scroll.
      // So a link to a role is followed again once that refresh is done.
      let pending = null;
      const goTo = (hash, behavior) => {
        const job = jobs.find(({ id }) => `#${id}` === hash);
        const target = job ?? document.getElementById(hash.slice(1));
        if (job && !job.open) {
          job.open = true;
          pending = () => target.scrollIntoView({ behavior });
        } else if (behavior === 'instant') {
          pending = () => target?.scrollIntoView({ behavior });
        }
      };
      const onRefresh = () => {
        pending?.();
        pending = null;
      };
      const onClick = event => {
        const link = event.target.closest('a[href^="#job-"]');
        if (link) goTo(link.hash);
      };
      const onToggle = () => ScrollTrigger.refresh();
      ScrollTrigger.addEventListener('refresh', onRefresh);
      root.current.addEventListener('click', onClick);
      jobs.forEach(job => job.addEventListener('toggle', onToggle));

      // Opened through a link like #job-5. Reload and back keep the position the browser restores.
      if (window.location.hash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
        goTo(window.location.hash, 'instant');
        // The web font can still change the line breaks above it, so land once more when it is in.
        document.fonts.ready.then(() => {
          goTo(window.location.hash, 'instant');
          ScrollTrigger.refresh();
        });
      }

      const media = gsap.matchMedia();

      // Selected impact: the frame holds still and each story slides up over the last one.
      // The layout is in globals.css under the same media query, so the page height is right from the start.
      media.add(`${MOTION} and (min-height: 480px)`, () => {
        const section = root.current.querySelector('#impact');
        const stories = gsap.utils.toArray('.story');
        const ticks = gsap.utils.toArray('.ticks i');
        gsap.set(stories, { visibility: 'visible' });

        // One unit of the timeline per story.
        const slides = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });
        slides.fromTo(ticks, { '--fill': 0 }, { '--fill': 1, duration: 1, ease: 'none', stagger: 1 }, 0);
        stories.slice(1).forEach((story, i) => {
          slides.fromTo(story, { yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: 'power2.inOut' }, i + 0.7);
        });

        // Every piece is put at its starting point right away, not when its turn comes.
        const play = (targets, from, to, at) => {
          gsap.set(targets, from);
          slides.fromTo(targets, from, to, at);
        };
        const rise = { y: 40, autoAlpha: 0 };
        const risen = { y: 0, autoAlpha: 1 };
        // Payments: the first one fails, then they come through one after another.
        play('.card', { rotation: 10 }, { rotation: -7, duration: 0.5 }, 0);
        play('.paid', rise, { ...risen, duration: 0.18, stagger: 0.14 }, 0.08);
        // AI: question, answer, question, answer.
        play('.ask', rise, { ...risen, duration: 0.12, stagger: 0.32 }, 1);
        play('.answer', rise, { ...risen, duration: 0.12, stagger: 0.32 }, 1.08);
        play('.answer i', { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 0.12, stagger: 0.05 }, 1.12);
        // Scrum: every card starts in "To do" and moves across the board.
        const [first, second] = root.current.querySelector('.board').children;
        play(
          '.board i',
          { x: (i, card) => (1 - card.dataset.column) * (second.offsetLeft - first.offsetLeft) },
          { x: 0, duration: 0.3, ease: 'power2.inOut', stagger: 0.13 },
          2.05
        );

        // Tabbing to a link in a covered story brings that story in.
        const showFocused = ({ target }) => {
          const i = stories.findIndex(story => story.contains(target));
          if (i < 0 || !target.matches(':focus-visible')) return;
          requestAnimationFrame(() => {
            const { start, end } = slides.scrollTrigger;
            window.scrollTo({ top: start + ((end - start) * (i + 0.65)) / stories.length, behavior: 'instant' });
          });
        };
        section.addEventListener('focusin', showFocused);
        return () => section.removeEventListener('focusin', showFocused);
      });

      media.add(MOTION, () => {
        gsap.set('.enter', { autoAlpha: 1 });
        // On a slow connection the CSS fallback may have shown the hero already; don't replay it.
        if (performance.now() < 2000) {
          gsap
            .timeline({ defaults: { ease: 'expo.out', duration: 1.4 } })
            .from('.host .character', { yPercent: 100 })
            .from('.intro .enter', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.1);
        }
        // The phone slides over to the Mac window it casts to.
        gsap.from('.phone', {
          xPercent: -70,
          rotate: -8,
          ease: 'none',
          scrollTrigger: { trigger: '.caster figure', start: 'top 95%', end: 'top 25%', scrub: 0.4 },
        });

        gsap.utils.toArray('.clips video').forEach((clip, i) => {
          gsap.from(clip, {
            y: 90 + i * 60,
            ease: 'none',
            scrollTrigger: { trigger: '.clips', start: 'top bottom', end: 'top 35%', scrub: 0.4 },
          });
        });

        gsap.utils.toArray('.tile img').forEach(image => {
          gsap.from(image, {
            yPercent: 40,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: image.parentElement, start: 'top 90%', once: true },
          });
        });

        // Oldest job first, so the career draws itself in order.
        gsap.from('.bar', {
          scaleX: 0,
          transformOrigin: 'left',
          duration: 0.9,
          ease: 'power3.inOut',
          stagger: { each: 0.1, from: 'end' },
          scrollTrigger: { trigger: '.career', start: 'top 70%', once: true },
        });
      });

      return () => {
        ScrollTrigger.removeEventListener('refresh', onRefresh);
        root.current?.removeEventListener('click', onClick);
        jobs.forEach(job => job.removeEventListener('toggle', onToggle));
      };
    },
    { scope: root }
  );

  return <div ref={root}>{children}</div>;
}
