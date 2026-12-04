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
        title="Колекція бунгало — одноповерхові модульні будинки"
        description="Модульні бунгало в Україні: один поверх, доступність. Київ, Львів, доставка. Готові рішення для комфортного життя."
        url="/bungalow"
        keywords={buildKeywords('бунгало модульні Україна, одноповерхові prefab Київ, доступні модульні будинки')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Колекція бунгало',
          title: 'Життя на одному рівні',
          lead: 'Просторі одноповерхові бунгало з відкритим плануванням і продуманою доступністю — ідеально для сімейного комфорту.',
          image: '/fasad-1.jpg',
          video: '/series/bungalow-showcase.mp4',
          videoPoster: '/series/bungalow-showcase-poster.jpg',
          imageAlt: 'Одноповерхове модульне бунгало у сутінках',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Просторі рішення',
          lead: 'Одноповерхові бунгало для комфортного та доступного сімейного життя.',
          houses: bungalowHouses,
        }}
        features={{
          title: 'Доступний комфорт',
          lead: 'Колекція бунгало — просторе одноповерхове життя, відкриті планування та зручність для всієї родини.',
          items: [
            {
              icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
              title: 'Один поверх',
              text: 'Без сходів, зручна навігація та доступний дизайн',
            },
            {
              icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
              title: 'Відкрите планування',
              text: 'Просторі плани з плавним переходом між зонами',
            },
            {
              icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
              title: 'Для родини',
              text: 'Зручно для дітей і людей похилого віку',
            },
          ],
        }}
        cta={{
          title: 'Відчуйте бунгало-життя',
          text: 'Комфорт і доступність одноповерхових планувань у наших просторих бунгало.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default BungalowPage;
