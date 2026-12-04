import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const SkandyPage: React.FC = () => {
  // Skandy houses are the MOBILE category in the data
  const skandyHouses = houseData.filter(house => house.category === 'MOBILE');

  // SKANDY 120 fronts the page
  const skandy120 = houseData.find(house => house.slug === 'skandy-120');

  return (
    <>
      <SEO
        title="Skandy Homes - Movable Prefab Living"
        description="Skandy movable prefab homes UK: no building permit options, quick installation. Oxford, London, Oxfordshire. SIP prefabricated houses. Flexible living."
        url="/skandy"
        keywords={buildKeywords('Skandy prefab homes UK, movable prefabricated houses Oxford London, no permit prefab, SIP homes UK, Scandinavian prefab')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Skandy Homes',
          title: skandy120?.name || 'Scandinavian Excellence',
          lead:
            skandy120?.description ||
            'High-performance SIP homes with Scandinavian design. Energy-efficient, precision-built, and designed for comfortable year-round living.',
          image: skandy120?.imageUrl || '/SKANDY/SKANDY 70 1.jpeg',
          video: '/series/skandy-showcase.mp4',
          videoPoster: '/series/skandy-showcase-poster.jpg',
          imageAlt: 'Skandy prefab home exterior',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Scandinavian Craftsmanship',
          lead: 'Each Skandy model embodies Scandinavian design principles with natural materials, clean lines, and exceptional energy efficiency.',
          houses: skandyHouses,
          imagePositions: { 'SKANDY 80': '75% center' },
        }}
        features={{
          title: 'Our Core Principles',
          lead: 'Skandy homes combine high-performance SIP construction with Scandinavian design aesthetics for comfortable, energy-efficient living.',
          items: [
            {
              icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
              title: 'High-Performance SIP',
              text: 'Outstanding thermal insulation with excellent airtightness for energy efficiency',
            },
            {
              icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
              title: 'Natural Materials',
              text: 'Timber cladding and Scandinavian-inspired finishes for authentic warmth',
            },
            {
              icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
              title: 'Fast Assembly',
              text: 'Precision-manufactured components for clean, fast on-site assembly',
            },
          ],
        }}
        cta={{
          title: 'Embrace Scandinavian Living',
          text: 'Experience the tranquility and sustainability of Scandinavian design with our carefully crafted Skandy collection.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SkandyPage;
