import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const SkandyPage: React.FC = () => {
  // Skandy houses are the MOBILE category in the data
  const skandyHouses = houseData.filter(house => house.category === 'MOBILE');

  // Hero backdrop only (title and lead are series-level, like Nordy / Modular)
  const skandyHeroBackdrop = houseData.find(house => house.slug === 'skandy-120');

  return (
    <>
      <SEO
        title="Skandy — мобільні модульні будинки"
        description="Рухомі модульні будинки Skandy: варіанти без буддозволу, швидкий монтаж. Київ, Львів, Одеса. SIP-панельні конструкції. Гнучке проживання."
        url="/skandy"
        keywords={buildKeywords('Skandy модульні будинки Україна, рухомі скандинавські будинки, без дозволу SIP, модульні SIP Київ')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Будинки Skandy',
          title: 'Скандинавська якість',
          lead: 'Високоефективні SIP-будинки у скандинавському стилі: енергоефективність, точне виробництво та комфорт цілий рік.',
          image: skandyHeroBackdrop?.imageUrl || '/SKANDY/SKANDY 70 1.jpeg',
          video: '/series/skandy-showcase.mp4',
          videoPoster: '/series/skandy-showcase-poster.jpg',
          imageAlt: 'Екстер’єр будинку Skandy',
          primary: { label: 'Записатися на консультацію', href: '/contact' },
        }}
        models={{
          title: 'Скандинавська майстерність',
          lead: 'Кожна модель Skandy відображає принципи скандинавського дизайну: натуральні матеріали, чисті лінії та високу енергоефективність.',
          houses: skandyHouses,
          imagePositions: { 'SKANDY 80': '75% center' },
        }}
        features={{
          title: 'Наші основні принципи',
          lead: 'Будинки Skandy поєднують високоефективну SIP-конструкцію зі скандинавською естетикою для комфортного та енергоефективного життя.',
          items: [
            {
              icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
              title: 'Високоефективний SIP',
              text: 'Видатна теплоізоляція та герметичність для максимальної енергоефективності',
            },
            {
              icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
              title: 'Натуральні матеріали',
              text: 'Дерев’яне облицювання та скандинавські фінішні рішення для теплої атмосфери',
            },
            {
              icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
              title: 'Швидкий монтаж',
              text: 'Точно виготовлені елементи для акуратного та швидкого збирання на об’єкті',
            },
          ],
        }}
        cta={{
          title: 'Живіть у стилі Скандинавії',
          text: 'Відчуйте спокій та стійкість скандинавського дизайну з нашою ретельно продуманою колекцією Skandy.',
          primary: { label: 'Запланувати перегляд', href: '/contact' },
          secondary: { label: 'Усі моделі', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SkandyPage;
