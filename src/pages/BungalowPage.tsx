import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const BungalowPage: React.FC = () => {
  const bungalowHouses = houseData.filter(house => house.category === 'BUNGALOW');

  return (
    <>
      <SEO
        title="Bungalow Collection - Single-Story Prefab Homes"
        description="Bungalow prefab homes UK: single-storey, accessible. Oxford, London, Oxfordshire. Prefabricated bungalow houses. Comfortable living."
        url="/bungalow"
        keywords={buildKeywords('bungalow prefab homes UK, single-storey prefabricated houses Oxford London, accessible prefab bungalow, bungalow prefab')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Bungalow Collection',
          title: 'Single-Storey Living',
          lead: 'Spacious single-storey bungalows with open plan living and accessible design. Perfect for comfortable family living.',
          image: '/fasad-1.jpg',
          video: '/series/bungalow-showcase.mp4',
          videoPoster: '/series/bungalow-showcase-poster.jpg',
          imageAlt: 'Single-storey prefab bungalow at dusk',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Spacious Designs',
          lead: 'Single-storey bungalows designed for comfortable and accessible family living.',
          houses: bungalowHouses,
        }}
        features={{
          title: 'Accessible Comfort',
          lead: 'Our Bungalow collection offers spacious single-storey living with open plan designs and accessibility features for comfortable family life.',
          items: [
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Single-Storey',
              text: 'No stairs, easy navigation and accessible design',
            },
            {
              icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
              title: 'Open Plan',
              text: 'Spacious layouts with seamless flow between rooms',
            },
            {
              icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
              title: 'Family Friendly',
              text: 'Perfect for families with children and elderly members',
            },
          ],
        }}
        cta={{
          title: 'Experience Bungalow Living',
          text: 'Experience the comfort and accessibility of single-storey living with our spacious bungalow designs.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default BungalowPage;
