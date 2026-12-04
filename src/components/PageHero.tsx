import React from 'react';
import { cn } from '../lib/utils';
import { focalFor } from '../data/focal';

interface PageHeroProps {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** Optional photo behind the text. Without it the band is plain charcoal. */
  image?: string;
  imageAlt?: string;
  /** `tall` is for series pages that open on a house photo. */
  size?: 'default' | 'tall';
  children?: React.ReactNode;
  className?: string;
}

// The opening band of every inner page: charcoal, left-aligned, clears the fixed header.
const PageHero: React.FC<PageHeroProps> = ({ eyebrow, title, lead, image, imageAlt = '', size = 'default', children, className }) => {
  return (
    <section
      className={cn(
        'on-dark relative isolate flex overflow-hidden bg-gray-900 text-white',
        size === 'tall' ? 'min-h-[70vh] items-end md:min-h-[86vh]' : 'items-end',
        className,
      )}
    >
      {image && (
        <>
          <img
            src={image}
            alt={imageAlt}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            style={{ objectPosition: focalFor(image) }}
          />
          {/* Darkens the top for the header and the lower two thirds for the text */}
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                'linear-gradient(180deg, rgb(15 15 14 / 0.55) 0%, rgb(15 15 14 / 0.12) 26%, rgb(15 15 14 / 0.42) 52%, rgb(15 15 14 / 0.8) 80%, rgb(15 15 14 / 0.9) 100%)',
            }}
          />
        </>
      )}
      <div className={cn('site-container pt-32 md:pt-40', size === 'tall' ? 'pb-12 md:pb-16' : 'pb-12 md:pb-16')}>
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow mb-4 text-primary">{eyebrow}</p>}
          <h1 className="title-page text-white">{title}</h1>
          {lead && <p className="lead mt-5 max-w-2xl text-white/80">{lead}</p>}
          {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
};

export default PageHero;
