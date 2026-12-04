import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { HouseType } from '../../data/houses';
import PageHero from '../PageHero';
import SectionHeading from '../SectionHeading';
import CtaBand from '../CtaBand';
import { AnimatedButton } from '../ui/animated-button';
import { cn } from '../../lib/utils';
import { modelsCount } from '../../lib/plural';
import HouseCard from './HouseCard';

export interface SeriesFeature {
  /** SVG path data for a 24x24 stroked icon. */
  icon: string;
  title?: string;
  text: string;
}

interface SeriesAction {
  label: string;
  href: string;
}

export interface SeriesPageProps {
  hero: {
    eyebrow?: string;
    title: string;
    lead: string;
    /** Photo behind the text. Leave out for a plain charcoal band. */
    image?: string;
    imageAlt?: string;
    /** Muted showcase loop over the photo (the photo stays as the fallback). */
    video?: string;
    videoPoster?: string;
    /** Amber button. */
    primary?: SeriesAction;
    /** Outlined button, shown before the amber one. */
    secondary?: SeriesAction;
    /** Small factual note under the lead, e.g. a model count. */
    note?: string;
  };
  models: {
    title: string;
    lead: string;
    houses: HouseType[];
    /** Per-house CSS object-position, keyed by house name. */
    imagePositions?: Record<string, string>;
    /** Filter / sort controls shown between the heading and the grid. */
    toolbar?: React.ReactNode;
  };
  /** Extra band between the models and the features. */
  afterModels?: React.ReactNode;
  features: {
    title: string;
    lead?: string;
    items: SeriesFeature[];
  };
  cta: {
    title: string;
    text: string;
    primary: SeriesAction;
    secondary: SeriesAction;
  };
}

// The layout shared by every house-series page:
// photo hero, model grid, the series' principles, closing amber band.
const SeriesPage: React.FC<SeriesPageProps> = ({ hero, models, afterModels, features, cta }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const hasMedia = Boolean(hero.image);
  const count = models.houses.length;

  return (
    <div>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lead={hero.lead}
        image={hero.image}
        imageAlt={hero.imageAlt}
        video={hero.video}
        videoPoster={hero.videoPoster}
        size={hasMedia ? 'tall' : 'default'}
      >
        {hero.note && (
          <p className="tabular w-full text-sm font-semibold uppercase tracking-label text-primary">{hero.note}</p>
        )}
        {hero.secondary && (
          <Link to={hero.secondary.href} className="btn btn-lg btn-outline-light">
            {hero.secondary.label}
          </Link>
        )}
        {hero.primary && (
          <AnimatedButton asLink={true} href={hero.primary.href} variant="yellow" size="lg">
            {hero.primary.label}
          </AnimatedButton>
        )}
      </PageHero>

      {/* Models */}
      <section id="models" className="bg-white">
        <div className="site-container section">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-14">
            <SectionHeading
              eyebrow={count > 0 ? modelsCount(count) : undefined}
              title={models.title}
              lead={models.lead}
              className="!mb-0"
            />
            <Link to="/designs" className="link-arrow">
              Усі проєкти
            </Link>
          </div>

          {models.toolbar && <div className="mb-8 md:mb-10">{models.toolbar}</div>}

          {count > 0 ? (
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {models.houses.map((house) => (
                <li key={house.slug}>
                  <HouseCard house={house} imagePosition={models.imagePositions?.[house.name]} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-gray-200 pt-6 text-gray-600">Наразі в цій колекції немає моделей.</p>
          )}
        </div>
      </section>

      {afterModels}

      {/* What the series stands for: one heading, then a single island holding the points
          (the same pattern as the "Why prefab" block on the home page). */}
      <section className="border-t border-gray-200 bg-white">
        <div className="site-container section">
          <SectionHeading title={features.title} lead={features.lead} className="mb-0" />
          <dl
            className={cn(
              'mt-10 grid divide-y divide-gray-200 overflow-hidden rounded-3xl border border-gray-200 bg-white md:mt-12 md:divide-x md:divide-y-0',
              features.items.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3',
            )}
          >
            {features.items.map((item) => (
              <div key={item.title ?? item.text} className="flex items-start gap-5 p-6 sm:p-8 md:block lg:p-10">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-gray-900">
                  <svg
                    className="h-7 w-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d={item.icon} />
                  </svg>
                </div>
                <div className="md:mt-7">
                  {item.title ? (
                    <>
                      <dt className="text-xl font-semibold tracking-tight text-gray-900">{item.title}</dt>
                      <dd className="mt-2 text-gray-600">{item.text}</dd>
                    </>
                  ) : (
                    <dd className="text-gray-800">{item.text}</dd>
                  )}
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBand title={cta.title} text={cta.text} primary={cta.primary} secondary={cta.secondary} />
    </div>
  );
};

export default SeriesPage;
