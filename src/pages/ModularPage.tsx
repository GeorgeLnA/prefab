import React, { useState } from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SectionHeading from '../components/SectionHeading';
import { AnimatedButton } from '../components/ui/animated-button';
import SeriesPage from '../components/series/SeriesPage';
import FilterChips from '../components/series/FilterChips';

type SortOption = 'name' | 'size' | 'price';
type StoreyFilter = 'all' | '1' | '2';

const STOREY_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: '1', label: '1 storey' },
  { value: '2', label: '2 storey' },
] as const;

const isOneStorey = (house: { type?: string }) =>
  house.type === 'SINGLE-STOREY';
const isTwoStorey = (house: { type?: string }) =>
  house.type === 'TWO-STOREY' || house.type === '1.5-STOREY';

const ModularPage: React.FC = () => {
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [storeyFilter, setStoreyFilter] = useState<StoreyFilter>('all');

  // Filter only Modular category houses, apply storey filter, then sort (ascending)
  const modularHouses = React.useMemo(() => {
    let filtered = houseData.filter(house => house.category === 'MODULAR');
    if (storeyFilter === '1') filtered = filtered.filter(isOneStorey);
    if (storeyFilter === '2') filtered = filtered.filter(isTwoStorey);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'size') cmp = (a.squareFeet || 0) - (b.squareFeet || 0);
      if (sortBy === 'price') cmp = (a.price || 0) - (b.price || 0);
      return cmp;
    });
    return sorted;
  }, [sortBy, storeyFilter]);

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-gray-200 py-4">
      <FilterChips
        label="Filter by number of storeys"
        prefix="Filter"
        options={STOREY_OPTIONS}
        value={storeyFilter}
        onChange={setStoreyFilter}
      />
      <label className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-600">Sort by</span>
        <select
          id="modular-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="field min-h-[2.75rem] w-auto appearance-none bg-[length:12px] bg-[right_0.875rem_center] bg-no-repeat py-2 pl-4 pr-10 text-sm font-medium"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%231a1a18' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`
          }}
        >
          <option value="name">Name</option>
          <option value="size">Size (ft²)</option>
          <option value="price">Price</option>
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
            title="Design Yourself"
            lead="Want something truly unique? Use our modular system to design your own home, tailored to your lifestyle and vision. Expandable, customizable, and built to grow with you."
          />
          <div className="lg:justify-self-end">
            <AnimatedButton asLink={true} href="/design-form" variant="yellow" size="lg">
              Start Designing
            </AnimatedButton>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      <SEO
        title="Modular Homes - Flexible Prefab Living"
        description="Modular prefab homes UK: customizable, expandable designs. Oxford, London, Oxfordshire. Design your own prefabricated house. Flexible living."
        url="/modular"
        keywords={buildKeywords('modular homes UK, modular prefab houses Oxford London, expandable prefab homes, customizable prefabricated houses, X10 X23 X40 modular')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Modular Homes',
          title: 'Flexible Living',
          lead: 'Modular construction for customizable living. Expandable designs that grow with your needs.',
          image: '/MODULAR/x23/snapedit_1697572431807 Large.jpeg',
          video: '/series/modular-showcase.mp4',
          videoPoster: '/series/modular-showcase-poster.jpg',
          imageAlt: 'Two-storey modular prefab home exterior',
          secondary: { label: 'Plan Your Modules', href: '/contact' },
          primary: { label: 'Design Yourself', href: '/design-form' },
        }}
        models={{
          title: 'Flexible Designs',
          lead: 'Each model can be customized and expanded to meet your specific requirements.',
          houses: modularHouses,
          toolbar,
        }}
        afterModels={designYourself}
        features={{
          title: 'Modular Home Flexibility',
          lead: 'Our Modular Home collection offers flexible, customizable living spaces that adapt to your lifestyle and needs.',
          items: [
            {
              icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4',
              title: 'Expandable Design',
              text: 'Easily add modules as your needs change',
            },
            {
              icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
              title: 'Cost Effective',
              text: 'Start smaller and expand when budget allows, maximizing value',
            },
            {
              icon: 'M13 10V3L4 14h7v7l9-11h-7z',
              title: 'Quick Assembly',
              text: 'Faster construction with precision-engineered components',
            },
          ],
        }}
        cta={{
          title: 'Build Your Future, One Module at a Time',
          text: 'Start with what you need today and expand tomorrow with our flexible modular construction system.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModularPage;
