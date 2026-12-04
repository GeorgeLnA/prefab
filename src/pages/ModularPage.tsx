import React, { useState } from 'react';
import { getHouseTotalAreaSqm, houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { getHousePrice, isModularOneStorey, isModularTwoStorey } from '../lib/skandy-nordy-pricing';
import SectionHeading from '../components/SectionHeading';
import { AnimatedButton } from '../components/ui/animated-button';
import SeriesPage from '../components/series/SeriesPage';
import FilterChips from '../components/series/FilterChips';

type SortOption = 'name' | 'size' | 'price';
type StoreyFilter = 'all' | '1' | '2';

const STOREY_OPTIONS = [
  { value: 'all', label: 'Усі' },
  { value: '1', label: '1 поверх' },
  { value: '2', label: '2 поверхи' },
] as const;

const ModularPage: React.FC = () => {
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [storeyFilter, setStoreyFilter] = useState<StoreyFilter>('all');

  // Filter only Modular category houses, apply storey filter, then sort (ascending)
  const modularHouses = React.useMemo(() => {
    let filtered = houseData.filter(house => house.category === 'MODULAR');
    if (storeyFilter === '1') filtered = filtered.filter(isModularOneStorey);
    if (storeyFilter === '2') filtered = filtered.filter(isModularTwoStorey);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'size') cmp = getHouseTotalAreaSqm(a) - getHouseTotalAreaSqm(b);
      if (sortBy === 'price') cmp = getHousePrice(a) - getHousePrice(b);
      return cmp;
    });
    return sorted;
  }, [sortBy, storeyFilter]);

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-gray-200 py-4">
      <FilterChips
        label="Фільтр за кількістю поверхів"
        prefix="Фільтр"
        options={STOREY_OPTIONS}
        value={storeyFilter}
        onChange={setStoreyFilter}
      />
      <label className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-600">Сортування</span>
        <select
          id="modular-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="field min-h-[2.75rem] w-auto appearance-none bg-[length:12px] bg-[right_0.875rem_center] bg-no-repeat py-2 pl-4 pr-10 text-sm font-medium"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%231a1a18' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`
          }}
        >
          <option value="name">Назва</option>
          <option value="size">Площа (м²)</option>
          <option value="price">Ціна</option>
        </select>
      </label>
    </div>
  );

  const designYourself = (
    <section className="on-dark bg-gray-900 text-white">
      <div className="site-container section">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <SectionHeading
            onDark
            className="!mb-0"
            title="Створіть проєкт під себе"
            lead="Скористайтеся модульною системою: планування під ваш стиль життя, можливість розширення та чіткі терміни виробництва."
          />
          <div className="lg:justify-self-end">
            <AnimatedButton asLink={true} href="/design-form" variant="yellow" size="lg">
              Розпочати проєктування
            </AnimatedButton>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      <SEO
        title="Модульні будинки — гнучкі рішення | Prefab Homes"
        description="Модульні будинки Prefab Homes в Україні: адаптивні проєкти, розширення, орієнтовні ціни в доларах США. Підбір моделей X10, X23, X40 та інші."
        url="/modular"
        keywords={buildKeywords('модульний будинок Україна, збірний дім, розширюваний проєкт, Prefab Homes modular, каталог модулів')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Модульні будинки',
          title: 'Гнучке планування',
          lead: 'Модульна система дозволяє підлаштувати дім під ваш спосіб життя та масштабувати проєкт у майбутньому.',
          image: '/MODULAR/x23/snapedit_1697572431807 Large.jpeg',
          video: '/series/modular-showcase.mp4',
          videoPoster: '/series/modular-showcase-poster.jpg',
          imageAlt: 'Двоповерховий модульний будинок, екстер’єр',
          secondary: { label: 'Обговорити модулі', href: '/contact' },
          primary: { label: 'Спроєктувати самостійно', href: '/design-form' },
        }}
        models={{
          title: 'Гнучкі проєкти',
          lead: 'Кожну модель можна адаптувати та доповнювати модулями відповідно до ваших потреб.',
          houses: modularHouses,
          toolbar,
        }}
        afterModels={designYourself}
        features={{
          title: 'Переваги модульного дому',
          lead: 'Колекція модульних проєктів — це свобода планування та зрозуміла логіка нарощування площі.',
          items: [
            {
              icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4',
              title: 'Можливість розширення',
              text: 'Додавайте модулі, коли змінюються потреби родини',
            },
            {
              icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
              title: 'Економічність',
              text: 'Почніть з потрібного обсягу та інвестуйте в розширення поступово',
            },
            {
              icon: 'M13 10V3L4 14h7v7l9-11h-7z',
              title: 'Швидкий монтаж',
              text: 'Заводська точність прискорює збірку на ділянці',
            },
          ],
        }}
        cta={{
          title: 'Будуйте поетапно — модуль за модулем',
          text: 'Почніть із потрібної площі сьогодні й розширюйтесь завтра завдяки гнучкій модульній технології.',
          primary: { label: 'Замовити перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModularPage;
