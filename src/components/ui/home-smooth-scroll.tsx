import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HouseTypes from '../HouseTypes';
import ModularHomes from '../ModularHomes';
import HouseDesigns from '../HouseDesigns';
import TurnKey from '../TurnKey';
import ReadyToStartSection from '../ReadyToStartSection';
import NoBuildPermissionSection from '../NoBuildPermissionSection';
import Reviews from '../Reviews';
import { AnimatedButton } from './animated-button';

// The hero plays the family arriving once, then cycles through our houses being put
// together from their parts, each ending on the real render of that model.
const FAMILY_CLIP = '/hero/family-arrival.mp4';
const BUILD_CLIPS = [
  '/hero/house-assembly.mp4', // Modern 95
  '/hero/build-nordy-35.mp4',
  '/hero/build-skandy-70.mp4',
  '/hero/build-modern-120.mp4',
  '/hero/build-modular-x40.mp4',
  '/hero/build-bungalow-b60.mp4',
  '/hero/build-nordy-130.mp4',
  '/hero/build-smart-s126.mp4',
  '/hero/build-modern-20.mp4',
  '/hero/build-modular-x10.mp4',
  '/hero/build-skandy-120.mp4',
];
const HERO_CLIPS = [FAMILY_CLIP, ...BUILD_CLIPS];
// Every clip's poster is its own first frame, so nothing changes when it starts moving.
const posterFor = (src: string) => src.replace(/\.mp4$/, '-poster.jpg');

// After the last build clip, go back to the first build clip (the family plays once).
const nextClip = (current: number) => (current + 1 < HERO_CLIPS.length ? current + 1 : 1);

const HomeSmoothScroll: React.FC = () => {
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const [clip, setClip] = useState(0);
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Two stacked videos: the one playing, and the next one loaded and waiting underneath
  // (invisible). When the current clip ends the next is shown on the same frame, so the
  // cut is seamless. Kept in clip order so React never moves a playing element.
  const mounted = reducedMotion ? [clip] : [clip, nextClip(clip)].sort((a, b) => a - b);

  // The hero stays pinned while the page slides over it. Play only while it can be
  // seen, and never for visitors who asked for reduced motion (they keep the poster).
  useEffect(() => {
    const video = videos.current[HERO_CLIPS[clip]];
    if (!video || reducedMotion) return;

    const sync = () => {
      const covered = window.scrollY > window.innerHeight;
      if (covered && !video.paused) video.pause();
      if (!covered && video.paused) video.play().catch(() => {});
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, [clip, reducedMotion]);

  return (
    <article className="w-full">
        {/* Hero */}
        <section className="on-dark sticky top-0 h-[100svh] min-h-[600px] overflow-hidden bg-gray-950 text-white">
          {mounted.map((index) => {
            const src = HERO_CLIPS[index];
            const active = index === clip;
            return (
              <video
                key={src}
                ref={(element) => {
                  videos.current[src] = element;
                }}
                src={src}
                poster={posterFor(src)}
                preload="auto"
                muted
                playsInline
                onEnded={active ? () => setClip(nextClip) : undefined}
                aria-hidden="true"
                tabIndex={-1}
                className={`absolute inset-0 h-full w-full object-cover object-center ${active ? 'opacity-100' : 'opacity-0'}`}
              />
            );
          })}

          {/* Keeps the header and the headline readable over any frame */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgb(15 15 14 / 0.66) 0%, rgb(15 15 14 / 0.4) 36%, rgb(15 15 14 / 0) 66%), linear-gradient(180deg, rgb(15 15 14 / 0.45) 0%, rgb(15 15 14 / 0) 24%, rgb(15 15 14 / 0) 44%, rgb(15 15 14 / 0.55) 76%, rgb(15 15 14 / 0.86) 100%)',
            }}
          />

          <div className="site-container relative flex h-full flex-col justify-end pb-12 md:pb-20">
            <div className="max-w-3xl">
              <p className="eyebrow mb-5 text-primary">Заводська точність</p>
              <h1 className="display-1 text-white">Енергоефективні будинки</h1>
              <p className="lead mt-6 max-w-xl text-white/85">
                Будинки заводського виробництва з продуманими деталями, змонтовані на вашій ділянці за лічені дні.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <AnimatedButton asLink href="/designs" variant="yellow" size="lg">
                  Переглянути проєкти
                </AnimatedButton>
                <Link to="/contact" className="btn btn-lg btn-outline-light">
                  Записатися на консультацію
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Everything below slides over the pinned hero */}
        <div className="relative z-10 bg-white">
          <HouseTypes />
          <ModularHomes />
          <HouseDesigns />
          <TurnKey />
          <NoBuildPermissionSection />
          <Reviews variant="home" />
          <ReadyToStartSection />
        </div>
    </article>
  );
};

export default HomeSmoothScroll;
