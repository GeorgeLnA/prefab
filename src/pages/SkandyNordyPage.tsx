import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const SkandyNordyPage: React.FC = () => {
  const nordyHouses = houseData.filter(house => house.category === 'NORDY');

  return (
    <>
      <SEO
        title="Nordy Collection - Scandinavian Prefab Homes"
        description="Nordy Scandinavian prefab homes UK: minimalist design, natural materials. Oxford, London, Oxfordshire. Prefabricated houses with Nordic style."
        url="/skandy-nordy"
        keywords={buildKeywords('Nordy prefab homes UK, Scandinavian prefabricated houses Oxford London, Nordic prefab, minimalist prefab homes, Nordy collection')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Nordy Collection',
          title: 'Nordic Harmony',
          lead: 'Nordic inspired minimalist design. Natural materials, clean lines, and sustainable living principles.',
          image: '/NORDY/NORDY 35_1.2F 4K.jpg',
          video: '/series/nordy-showcase.mp4',
          videoPoster: '/series/nordy-showcase-poster.jpg',
          imageAlt: 'Nordy prefab home exterior',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Nordic Craftsmanship',
          lead: 'Each model embodies the essence of Scandinavian design philosophy and Nordic craftsmanship.',
          houses: nordyHouses,
        }}
        features={{
          title: 'Our Core Principles',
          items: [
            {
              icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
              text: 'Natural materials for a warm and authentic living atmosphere',
            },
            {
              icon: 'M13 10V3L4 14h7v7l9-11h-7z',
              text: 'High thermal comfort with advanced SIP insulation',
            },
            {
              icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
              text: 'Faster move-in through precision off-site manufacturing',
            },
            {
              icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
              text: 'Clean, predictable assembly for effortless installation',
            },
          ],
        }}
        cta={{
          title: 'Embrace Nordic Living',
          text: 'Experience the tranquility and sustainability of Scandinavian design with our carefully crafted Nordy collection.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SkandyNordyPage;
