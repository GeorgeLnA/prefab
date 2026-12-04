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

// The hero plays the family arriving once, then the house assembling on a loop.
const HERO_CLIPS = ['/hero/family-arrival.mp4', '/hero/house-assembly.mp4'];
const HERO_POSTER = '/hero/family-arrival-poster.jpg';

const HomeSmoothScroll: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [clip, setClip] = useState(0);
  const isLastClip = clip === HERO_CLIPS.length - 1;

  // The hero stays pinned while the page slides over it. Play only while it can be
  // seen, and never for visitors who asked for reduced motion (they keep the poster).
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sync = () => {
      const covered = window.scrollY > window.innerHeight;
      if (covered && !video.paused) video.pause();
      if (!covered && video.paused) video.play().catch(() => {});
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, [clip]);

  return (
    <article className="w-full">
        {/* Hero */}
        <section className="on-dark sticky top-0 h-[100svh] min-h-[600px] overflow-hidden bg-gray-950 text-white">
          <video
            key={clip}
            ref={videoRef}
            src={HERO_CLIPS[clip]}
            poster={clip === 0 ? HERO_POSTER : undefined}
            preload="auto"
            muted
            playsInline
            loop={isLastClip}
            onEnded={() => setClip((current) => Math.min(current + 1, HERO_CLIPS.length - 1))}
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full object-cover object-[40%] md:object-center"
          />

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
