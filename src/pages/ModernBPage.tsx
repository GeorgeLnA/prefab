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
        title="Modern-B — смілива сучасна архітектура"
        description="Колекція Modern-B: виразні форми, преміальні рішення. Модульні будинки з характерною архітектурою. Доставка по Україні."
        url="/modern-b"
        keywords={buildKeywords('Modern-B модульні Україна, сучасна архітектура prefab, дизайнерські модульні')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Колекція Modern-B',
          title: 'Смілива архітектура',
          lead: 'Сучасна архітектура з виразними акцентами, характерними фасадами та інноваційними рішеннями для активного способу життя.',
          image: '/prefab_homes_modern_b_80_front_perspective.jpg',
          video: '/series/modern-b-showcase.mp4',
          videoPoster: '/series/modern-b-showcase-poster.jpg',
          imageAlt: 'Будинок Modern-B, вигляд спереду',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Сучасні інновації',
          lead: 'Сміла архітектура та інноваційні планувальні рішення.',
          houses: modernBHouses,
        }}
        features={{
          title: 'Архітектурні інновації',
          lead: 'Колекція Modern-B розширює межі сучасного дизайну завдяки виразним формам та продуманим деталям.',
          items: [
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Сміла архітектура',
              text: 'Виразні сучасні форми, що привертають увагу',
            },
            {
              icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
              title: 'Сучасний стиль',
              text: 'Актуальна естетика та передові принципи планування',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Унікальні акценти',
              text: 'Характерні архітектурні елементи та преміальні матеріали',
            },
          ],
        }}
        cta={{
          title: 'Сміле сучасне житло',
          text: 'Колекція Modern-B — виразна архітектура та інновації для тих, хто цінує характер і сучасність.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModernBPage;
