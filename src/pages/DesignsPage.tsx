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
  label: name === 'ALL' ? 'Усі' : name,
}));

/** "1 проєкт", "3 проєкти", "5 проєктів". */
const designsWord = (count: number) => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'проєкт';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'проєкти';
  return 'проєктів';
};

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
    { value: `${relevantHouses.length}+`, label: 'Проєктів у каталозі' },
    { value: '10', label: 'Років гарантії на конструктив' },
    { value: '4', label: 'Серії будинків' },
  ];

  return (
    <>
      <SEO
        title="Каталог проєктів будинків | Prefab Homes"
        description="Готові проєкти модульних та каркасних будинків Prefab Homes в Україні: Nordy, Skandy, Modern, Modular. Площі, типи, актуальні орієнтовні ціни в доларах США."
        url="/designs"
        keywords={buildKeywords('каталог модульних будинків, проєкт каркасного дому, Prefab Homes ціни USD, Nordy Skandy Modern')}
      />
      <div className="bg-white">
        <PageHero
          title="Проєкти будинків"
          lead="Каталог високоякісних модульних та каркасних рішень: сучасна архітектура, енергоефективність і надійні матеріали."
        />

        <section className="bg-white">
          <div className="site-container section">
            {/* Category filter */}
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-6 md:mb-12">
              <FilterChips
                label="Фільтр проєктів за серією"
                options={CATEGORY_OPTIONS}
                value={selectedCategory}
                onChange={setSelectedCategory}
              />
              <p className="tabular text-sm text-gray-600" aria-live="polite">
                {filteredHouses.length} {designsWord(filteredHouses.length)}
              </p>
            </div>

            {/* Designs grid */}
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHouses.map((house) => (
                <li key={house.slug}>
                  <HouseCard
                    house={house}
                    imageAlt={`${house.name} — проєкт ${house.category}`}
                    action={{ label: 'Записатися на консультацію', to: '/contact' }}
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
          title="Важко обрати тип будинку?"
          text="Наші консультанти допоможуть підібрати проєкт під ваш спосіб життя, бюджет і побажання щодо планування."
          primary={{ label: 'Записатися на консультацію', href: '/contact' }}
          secondary={{ label: 'Швидкий розрахунок', href: '/design-form' }}
        />
      </div>
    </>
  );
};

export default DesignsPage;
