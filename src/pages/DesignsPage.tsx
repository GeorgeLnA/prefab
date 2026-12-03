import React, { useState } from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';
import CtaBand from '../components/CtaBand';
import HouseCard from '../components/series/HouseCard';
import FilterChips from '../components/series/FilterChips';

// Display name -> category in the house data
const CATEGORY_FILTERS = {
  ALL: 'ALL',
  Nordy: 'NORDY',
  Skandy: 'MOBILE',
  Modern: 'MODERN',
  Modular: 'MODULAR',
} as const;

type CategoryName = keyof typeof CATEGORY_FILTERS;

const CATEGORY_OPTIONS = (Object.keys(CATEGORY_FILTERS) as CategoryName[]).map((name) => ({
  value: name,
  label: name === 'ALL' ? 'All' : name,
}));

const DesignsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('ALL');

  // Show Nordy, Skandy, Modern and Modular designs
  const relevantHouses = houseData.filter(house =>
    house.category === 'NORDY' || house.category === 'MOBILE' || house.category === 'MODERN' || house.category === 'MODULAR'
  );

  const filteredHouses = selectedCategory === 'ALL'
    ? relevantHouses
    : relevantHouses.filter(house => house.category === CATEGORY_FILTERS[selectedCategory]);

  const stats = [
    { value: `${relevantHouses.length}+`, label: 'House Designs' },
    { value: '10', label: 'Year Warranty' },
    { value: '4', label: 'House Categories' },
  ];

  return (
    <>
      <SEO
        title="House Designs & Models"
        description="Browse prefab home designs for Oxford, UK and nationwide. Nordy, Skandy, Modern and Modular house models. Specifications, pricing, availability. London, Oxfordshire delivery."
        url="/designs"
        keywords={buildKeywords('prefab house designs UK, modular home models, prefabricated house plans Oxford London, Nordy Skandy Modern Modular, prefab home specifications pricing')}
      />
      <div className="bg-white">
        <PageHero
          title="House Designs"
          lead="Explore our collection of high-performance prefab homes. Each design combines modern aesthetics with energy efficiency and sustainable construction."
        />

        <section className="bg-white">
          <div className="site-container section">
            {/* Category filter */}
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-6 md:mb-12">
              <FilterChips
                label="Filter designs by series"
                options={CATEGORY_OPTIONS}
                value={selectedCategory}
                onChange={setSelectedCategory}
              />
              <p className="tabular text-sm text-gray-600" aria-live="polite">
                {filteredHouses.length} {filteredHouses.length === 1 ? 'design' : 'designs'}
              </p>
            </div>

            {/* Designs grid */}
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHouses.map((house) => (
                <li key={house.slug}>
                  <HouseCard
                    house={house}
                    imageAlt={`${house.name} - ${house.category} prefab home`}
                    action={{ label: 'Schedule Consultation', to: '/contact' }}
                  />
                </li>
              ))}
            </ul>

            {/* Stats */}
            <dl className="mt-16 grid grid-cols-1 border-t border-gray-200 sm:grid-cols-3 md:mt-24">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`flex flex-col-reverse gap-1 border-b border-gray-200 py-8 sm:px-8 sm:first:pl-0 ${index > 0 ? 'sm:border-l' : ''}`}
                >
                  <dt className="text-sm text-gray-600">{stat.label}</dt>
                  <dd className="title-section tabular text-gray-900">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <CtaBand
          title="Can't decide which type suits you best?"
          text="Our design consultants can help you choose the perfect house type based on your lifestyle, budget, and preferences."
          primary={{ label: 'Schedule Consultation', href: '/contact' }}
          secondary={{ label: 'Instant Quote', href: '/design-form' }}
        />
      </div>
    </>
  );
};

export default DesignsPage;
