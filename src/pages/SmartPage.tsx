import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const SmartPage: React.FC = () => {
  const smartHouses = houseData.filter(house => house.category === 'SMART');

  return (
    <>
      <SEO
        title="Smart — розумні модульні будинки"
        description="Розумні модульні будинки: автоматизація, енергоефективність. Prefab Homes Україна. Технології для комфортного житла."
        url="/smart"
        keywords={buildKeywords('розумний модульний будинок Україна, home automation prefab, енергоефективні smart homes')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Будинки Smart',
          title: 'Розумне житло',
          lead: 'Просунута автоматизація та енергоефективність — житло майбутнього з інтелектуальними системами.',
          image: '/S-18-1.jpg',
          video: '/series/smart-showcase.mp4',
          videoPoster: '/series/smart-showcase-poster.jpg',
          imageAlt: 'Екстер’єр розумного модульного будинку',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Розумні проєкти',
          lead: 'У кожній моделі — інтегровані smart-технології та енергоефективні системи.',
          houses: smartHouses,
        }}
        features={{
          title: 'Переваги smart-дому',
          lead: 'Будинки Smart поєднують сучасні технології та стійкий дизайн для комфорту, економії та зручності керування.',
          items: [
            {
              icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
              title: 'Розумне освітлення',
              text: 'Автоматичне світло з режимами настрою та економією енергії',
            },
            {
              icon: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z',
              title: 'Клімат-контроль',
              text: 'Розумні системи ОВК для комфорту та ефективності',
            },
            {
              icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
              title: 'Безпека',
              text: 'Сучасні замки, камери та інтегровані системи охорони',
            },
          ],
        }}
        cta={{
          title: 'Готові до житла майбутнього?',
          text: 'Спробуйте зручність та ефективність smart-технологій у наших розумних модульних проєктах.',
          primary: { label: 'Замовити демо', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SmartPage;
