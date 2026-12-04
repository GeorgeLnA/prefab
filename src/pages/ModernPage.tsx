import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const ModernPage: React.FC = () => {
  const modernHouses = houseData.filter(house => house.category === 'MODERN');

  // MODERN 120 fronts the page
  const modern120 = houseData.find(house => house.slug === 'modern-120');

  return (
    <>
      <SEO
        title="Modern Collection - Contemporary Prefab Homes"
        description="Modern prefab homes UK: sleek design, premium materials. Oxford, London, Oxfordshire. Contemporary prefabricated houses. View models and pricing."
        url="/modern"
        keywords={buildKeywords('modern prefab homes UK, contemporary prefabricated houses Oxford London, sleek prefab design, premium prefab homes, Modern collection prefab')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Modern Collection',
          title: modern120?.name || 'Contemporary Excellence',
          lead:
            modern120?.description ||
            'Sleek modern design with cutting-edge features. Premium materials and sophisticated aesthetics for contemporary living.',
          image: modern120?.imageUrl || '/MODERN/1_2k Final Large.jpeg',
          video: '/series/modern-showcase.mp4',
          videoPoster: '/series/modern-showcase-poster.jpg',
          imageAlt: 'Modern prefab home exterior',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Contemporary Designs',
          lead: 'Sleek contemporary designs with sophisticated architectural solutions.',
          houses: modernHouses,
        }}
        features={{
          title: 'Sophisticated Living',
          lead: 'Our Modern collection represents the pinnacle of contemporary architecture, combining sleek aesthetics with premium functionality.',
          items: [
            {
              icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
              title: 'Sleek Design',
              text: 'Clean lines and sophisticated aesthetics for contemporary living',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Premium Amenities',
              text: 'State-of-the-art features and luxury finishes throughout',
            },
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Premium Materials',
              text: 'High-quality materials and finishes for lasting elegance',
            },
          ],
        }}
        cta={{
          title: 'Experience Modern Luxury',
          text: 'Discover the perfect blend of contemporary design and sophisticated living with our Modern collection.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModernPage;
