import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const LoungePage: React.FC = () => {
  const loungeHouses = houseData.filter(house => house.category === 'LOUNGE');

  return (
    <>
      <SEO
        title="Lounge Collection - Spacious Open-Plan Prefab Homes"
        description="Lounge prefab homes UK: open-plan living, premium comfort. Oxford, London delivery. Spacious prefabricated houses. Modern design."
        url="/lounge"
        keywords={buildKeywords('Lounge prefab homes UK, open-plan prefabricated houses Oxford London, spacious prefab homes, Lounge collection prefab')}
      />
      <SeriesPage
        hero={{
          title: 'Lounge Collection',
          lead: 'Spacious open-plan living with premium comfort features. Our Lounge series combines relaxation with modern design for the ultimate living experience.',
          note: loungeHouses.length > 0 ? `${loungeHouses.length} Models Available` : undefined,
        }}
        models={{
          title: 'Lounge Models',
          lead: 'Discover our range of Lounge models, each designed to provide the perfect balance of comfort, style, and functionality.',
          houses: loungeHouses,
        }}
        features={{
          title: 'Lounge Living',
          lead: 'Our Lounge collection combines open-plan living, premium finishes, and energy efficiency for the ultimate in comfort and style.',
          items: [
            {
              icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2V7z',
              title: 'Open-Plan Design',
              text: 'Spacious layouts that maximize natural light and create seamless living spaces',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Premium Finishes',
              text: 'High-quality materials and finishes throughout for lasting beauty and comfort',
            },
            {
              icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
              title: 'Energy Efficient',
              text: 'Passive House certified designs for minimal environmental impact and low running costs',
            },
          ],
        }}
        cta={{
          title: 'Experience Lounge Living',
          text: 'Contact our design team to customize your perfect Lounge model or schedule a consultation to explore all available options.',
          primary: { label: 'Schedule Viewing', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default LoungePage;
