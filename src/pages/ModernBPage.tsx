import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const ModernBPage: React.FC = () => {
  const modernBHouses = houseData.filter(house => house.category === 'MODERN-B');

  return (
    <>
      <SEO
        title="Modern-B Collection - Contemporary Prefab Homes"
        description="Modern-B prefab homes UK: bold contemporary design, premium features. Oxford, London delivery. Prefabricated houses with striking architecture."
        url="/modern-b"
        keywords={buildKeywords('Modern-B prefab homes UK, contemporary prefabricated houses Oxford London, bold prefab design, architectural prefab homes')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Modern-B Collection',
          title: 'Bold Architecture',
          lead: 'Contemporary architecture with bold design elements. Striking facades and innovative solutions for the modern lifestyle.',
          image: '/prefab_homes_modern_b_80_front_perspective.jpg',
          video: '/series/modern-b-showcase.mp4',
          videoPoster: '/series/modern-b-showcase-poster.jpg',
          imageAlt: 'Modern-B prefab home, front perspective',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Contemporary Innovation',
          lead: 'Bold contemporary architecture with innovative design solutions.',
          houses: modernBHouses,
        }}
        features={{
          title: 'Architectural Innovation',
          lead: 'Our Modern-B collection pushes the boundaries of contemporary design with striking architectural elements and innovative features.',
          items: [
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Bold Architecture',
              text: 'Striking contemporary designs that make a statement',
            },
            {
              icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
              title: 'Contemporary Style',
              text: 'Modern aesthetics with cutting-edge design principles',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Unique Features',
              text: 'Distinctive architectural elements and premium materials',
            },
          ],
        }}
        cta={{
          title: 'Experience Bold Modern Living',
          text: "Experience contemporary architecture at its finest with our Modern-B collection's striking designs and innovative features.",
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModernBPage;
