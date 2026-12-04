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
        title="Nordy — скандинавські модульні будинки"
        description="Колекція Nordy: мінімалізм, натуральні матеріали. Доставка по Україні. Модульні будинки у скандинавському стилі."
        url="/skandy-nordy"
        keywords={buildKeywords('Nordy модульні будинки Україна, скандинавські prefab, мінімалістичні модульні Київ')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Колекція Nordy',
          title: 'Північна гармонія',
          lead: 'Мінімалізм у дусі Півночі: натуральні матеріали, чисті лінії та стійке житло.',
          image: '/NORDY/NORDY 35_1.2F 4K.jpg',
          video: '/series/nordy-showcase.mp4',
          videoPoster: '/series/nordy-showcase-poster.jpg',
          imageAlt: 'Екстер’єр будинку Nordy',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Північна майстерність',
          lead: 'Кожна модель відображає філософію скандинавського дизайну та північну якість виконання.',
          houses: nordyHouses,
        }}
        features={{
          title: 'Наші принципи',
          items: [
            {
              icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
              text: 'Натуральні матеріали для теплої та автентичної атмосфери',
            },
            {
              icon: 'M13 10V3L4 14h7v7l9-11h-7z',
              text: 'Високий тепловий комфорт завдяки передовій SIP-ізоляції',
            },
            {
              icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
              text: 'Швидше заселення завдяки точному заводському виробництву',
            },
            {
              icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
              text: 'Чистий та передбачуваний монтаж без зайвих ускладнень',
            },
          ],
        }}
        cta={{
          title: 'Північний стиль життя',
          text: 'Спокій і стійкість скандинавського дизайну в колекції Nordy.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SkandyNordyPage;
