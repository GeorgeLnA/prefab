import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { AnimatedButton } from '../components/ui/animated-button';
import PageHero from '../components/PageHero';

const nextSteps = [
  { title: 'Перша розмова', text: 'Уточнюємо задачу, бюджет і терміни' },
  { title: 'Проєкт і пропозиція', text: 'Готуємо варіант комплектації та орієнтовний кошторис' },
  { title: 'Старт виробництва', text: 'Погоджуємо договір і запускаємо виготовлення комплекту' },
];

const ThanksPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Дякуємо"
        description="Дякуємо за звернення до Prefab Homes. Ми отримали ваше повідомлення і невдовзі відповімо."
        url="/thanks"
        keywords={buildKeywords('заявка Prefab Homes, дякуємо за звернення', { includeServices: true })}
      />
      <div>
        <PageHero
          eyebrow="Дякуємо"
          title="Повідомлення отримано"
          lead="Ми відповімо протягом 24 годин. За потреби ви можете переглянути каталог або написати нам ще раз."
        >
          <AnimatedButton asLink={true} href="/designs" variant="yellow" size="lg">
            Переглянути проєкти
          </AnimatedButton>
        </PageHero>

        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">Що далі</p>
                <h2 className="title-section text-gray-900">Дякуємо за інтерес до Prefab Homes</h2>
                <p className="mt-4 text-gray-600">Ми на зв’язку.</p>
              </div>
              <div className="min-w-0">
                <ol className="border-b border-gray-200">
                  {nextSteps.map((step, index) => (
                    <li key={step.title} className="grid grid-cols-[2.75rem_1fr] gap-x-5 border-t border-gray-200 py-6">
                      <span className="tabular flex h-11 w-11 items-center justify-center rounded-lg bg-gray-900 text-sm font-semibold text-primary">
                        0{index + 1}
                      </span>
                      <div>
                        <h3 className="title-card text-gray-900">{step.title}</h3>
                        <p className="mt-1.5 text-gray-600">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-8 text-gray-600">
                  Хочете щось додати?{' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                  >
                    Напишіть нам ще раз
                  </Link>{' '}
                  або{' '}
                  <Link
                    to="/"
                    className="font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                  >
                    поверніться на головну
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ThanksPage;
