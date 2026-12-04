import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';
import { modelsCount } from '../lib/plural';

const LoungePage: React.FC = () => {
  const loungeHouses = houseData.filter(house => house.category === 'LOUNGE');

  return (
    <>
      <SEO
        title="Lounge — просторі модульні будинки з відкритим плануванням"
        description="Колекція Lounge: відкриті плани, преміальний комфорт. Доставка по Україні. Сучасні модульні рішення."
        url="/lounge"
        keywords={buildKeywords('Lounge модульні будинки, open plan prefab Україна, просторі модульні Київ')}
      />
      <SeriesPage
        hero={{
          title: 'Колекція Lounge',
          lead: 'Просторе відкрите планування та преміальний комфорт. Серія Lounge поєднує відпочинок і сучасний дизайн для повноцінного життя.',
          note: loungeHouses.length > 0 ? `${modelsCount(loungeHouses.length)} у наявності` : undefined,
        }}
        models={{
          title: 'Моделі Lounge',
          lead: 'Оберіть модель Lounge з оптимальним балансом комфорту, стилю та практичності.',
          houses: loungeHouses,
        }}
        features={{
          title: 'Lounge-життя',
          lead: 'Колекція Lounge поєднує відкриті плани, якісні фініші та енергоефективність для максимального комфорту.',
          items: [
            {
              icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2V7z',
              title: 'Відкрите планування',
              text: 'Максимум світла та плавні переходи між зонами',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Преміальні фініші',
              text: 'Якісні матеріали та обробка для довговічної краси',
            },
            {
              icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
              title: 'Енергоефективність',
              text: 'Рішення з низьким енергоспоживанням та витратами на утримання',
            },
          ],
        }}
        cta={{
          title: 'Спробуйте Lounge',
          text: 'Зв’яжіться з нашою командою, щоб адаптувати модель Lounge під вас або записатися на консультацію та переглянути варіанти.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default LoungePage;
