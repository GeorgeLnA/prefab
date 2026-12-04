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

// The hero plays the family arriving once, then a showcase of our house types on a loop:
// over a minute of cinematic shots from our own renders, crossfaded, and cut so the loop
// point is seamless. Both copies are 1080p (a phone crops the middle of the frame, so a
// smaller copy would look soft); the phone copy is just encoded a little lighter.
const FAMILY_CLIP = '/hero/family-arrival.mp4';
const REEL = '/hero/showcase-reel.mp4';
const REEL_SMALL = '/hero/showcase-reel-mobile.mp4';
// Every clip's poster is its own first frame, so nothing changes when it starts moving.
const POSTERS: Record<string, string> = {
  [FAMILY_CLIP]: '/hero/family-arrival-poster.jpg',
  [REEL]: '/hero/showcase-reel-poster.jpg',
  [REEL_SMALL]: '/hero/showcase-reel-poster.jpg',
};

const HomeSmoothScroll: React.FC = () => {
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const [clip, setClip] = useState(0);
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [smallScreen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );
  const HERO_CLIPS = [FAMILY_CLIP, smallScreen ? REEL_SMALL : REEL];
  const last = HERO_CLIPS.length - 1;

  // While the family clip plays, the reel is already loading invisibly underneath, so the
  // change to it happens on the frame the family clip ends. The reel then loops.
  const mounted = reducedMotion || clip === last ? [clip] : [clip, clip + 1];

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
                poster={POSTERS[src]}
                preload="auto"
                muted
                playsInline
                loop={index === last}
                onEnded={active && index < last ? () => setClip(index + 1) : undefined}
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
