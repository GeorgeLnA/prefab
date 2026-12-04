import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const ModernPage: React.FC = () => {
  const modernHouses = houseData.filter(house => house.category === 'MODERN');

  // Hero backdrop only (title and lead are series-level, like Nordy / Modular)
  const modern120 = houseData.find(house => house.slug === 'modern-120');

  return (
    <>
      <SEO
        title="Modern — сучасні модульні будинки"
        description="Сучасні модульні будинки: витончений дизайн, якісні матеріали. Доставка по Україні. Колекція Modern."
        url="/modern"
        keywords={buildKeywords('сучасні модульні будинки Україна, contemporary prefab Київ, преміум модульні')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Колекція Modern',
          title: 'Сучасна досконалість',
          lead: 'Витончений сучасний дизайн, якісні матеріали та естетика для життя в стилі contemporary.',
          image: modern120?.imageUrl || '/MODERN/1_2k Final Large.jpeg',
          video: '/series/modern-showcase.mp4',
          videoPoster: '/series/modern-showcase-poster.jpg',
          imageAlt: 'Екстер’єр сучасного модульного будинку',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Сучасні рішення',
          lead: 'Витончені плани з архітектурною виразністю та продуманими деталями.',
          houses: modernHouses,
        }}
        features={{
          title: 'Витончене житло',
          lead: 'Колекція Modern — поєднання сучасної естетики та преміальної функціональності.',
          items: [
            {
              icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
              title: 'Чіткий дизайн',
              text: 'Чисті лінії та витончена естетика для сучасного життя',
            },
            {
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
              title: 'Преміальні зручності',
              text: 'Сучасне оснащення та якісні фініші на всій площі',
            },
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Якісні матеріали',
              text: 'Надійні матеріали та обробка для довговічної елегантності',
            },
          ],
        }}
        cta={{
          title: 'Сучасна розкіш',
          text: 'Ідеальне поєднання сучасного дизайну та витонченого комфорту в колекції Modern.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default ModernPage;
