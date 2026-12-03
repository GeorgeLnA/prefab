import React from 'react';
import { Link } from 'react-router-dom';
import { houseData } from '../data/houses';
import { formatGBP } from '../data/ranges';
import { focalFor } from '../data/focal';
import { AnimatedButton } from './ui/animated-button';
import SectionHeading from './SectionHeading';
import ExhibitVideo from './ExhibitVideo';

const FEATURED_MODULAR = ['X10', 'X23', 'X40'];

// The design-your-own range, with the exhibition film, followed by a prompt to get help choosing.
const ModularHomes: React.FC = () => {
  const modularHouses = houseData.filter(
    (house) => house.category === 'MODULAR' && FEATURED_MODULAR.some((code) => house.name.includes(code)),
  );

  return (
    <>
      {/* Modular homes */}
      <section className="on-dark bg-gray-900 text-white">
        <div className="site-container section">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16">
            <div>
              <SectionHeading
                onDark
                eyebrow="Design your own"
                title="Modular Homes"
                lead="Want something truly unique? Use our modular system to design your own home, tailored to your lifestyle and vision. Expandable, customizable, and built to grow with you."
                className="mb-8 md:mb-8"
              />
              <div className="flex flex-wrap gap-3">
                <AnimatedButton asLink href="/design-form" variant="yellow">
                  Instant Quote
                </AnimatedButton>
                <Link to="/modular" className="btn btn-outline-light">
                  See More
                </Link>
              </div>
            </div>
            <ExhibitVideo />
          </div>

          <ul className="mt-12 grid gap-6 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-8">
            {modularHouses.map((house) => (
              <li key={house.slug}>
                <Link to={`/house/${house.slug}`} className="group block">
                  <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-800">
                    <img
                      src={house.imageUrl}
                      alt={house.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      style={{ objectPosition: focalFor(house.imageUrl) }}
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="text-base font-semibold tracking-[0.02em] text-white">{house.name}</h3>
                    <span className="tabular whitespace-nowrap text-[0.9375rem] text-white/80">From {formatGBP(house.price)}</span>
                  </div>
                  <p className="tabular mt-1 text-sm text-white/60">
                    {house.squareFeet.toLocaleString('en-GB')} ft² · {house.type}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Help choosing */}
      <section className="border-b border-gray-200 bg-white">
        <div className="site-container flex flex-col gap-6 py-12 md:py-16 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-light tracking-tight text-gray-900 md:text-3xl">Can't decide which type suits you best?</h2>
            <p className="mt-3 text-gray-600">
              Our design consultants can help you choose the perfect house type based on your lifestyle, budget, and preferences.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <AnimatedButton asLink href="/contact" variant="primary">
              Schedule Consultation
            </AnimatedButton>
            <Link to="/designs" className="btn btn-outline">
              Browse All Designs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default ModularHomes;
