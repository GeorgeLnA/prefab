import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedButton } from '../components/ui/animated-button';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';

const linkGroups = [
  {
    title: 'Популярні розділи',
    links: [
      { label: 'Проєкти', to: '/designs' },
      { label: 'Технології', to: '/technology' },
      { label: 'Контакти', to: '/contact' },
    ],
  },
  {
    title: 'Серії',
    links: [
      { label: 'Nordy', to: '/skandy-nordy' },
      { label: 'Skandy', to: '/skandy' },
      { label: 'Modern', to: '/modern' },
      { label: 'Модульні будинки', to: '/modular' },
    ],
  },
  {
    title: 'Корисне',
    links: [
      { label: 'Блог', to: '/blog' },
      { label: 'Питання та відповіді', to: '/faq' },
      { label: 'Про нас', to: '/about' },
    ],
  },
];

const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEO
        title="404 — сторінку не знайдено"
        description="Сторінку не знайдено на prefabhomes.com.ua. Поверніться на головну або перегляньте каталог проєктів."
        noindex={true}
      />
      <div>
        <PageHero
          eyebrow="Помилка 404"
          title="Сторінку не знайдено"
          lead="Можливо, посилання застаріло або сторінку перенесено. Повернімося до каталогу."
        >
          <AnimatedButton asLink={true} href="/" variant="yellow" size="lg">
            На головну
          </AnimatedButton>
        </PageHero>

        <section className="bg-white">
          <div className="site-container section">
            <p className="eyebrow mb-8">Або перейдіть до одного з розділів</p>
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-3">
              {linkGroups.map((group) => (
                <div key={group.title} className="border-t border-gray-900 pt-5">
                  <h2 className="title-card text-gray-900">{group.title}</h2>
                  <ul className="mt-4 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.to}>
                        <Link to={link.to} className="link-arrow font-medium text-gray-700 transition-colors hover:text-gray-900">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default NotFoundPage;
