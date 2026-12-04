import React from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';
import CtaBand from '../components/CtaBand';
import { formatUsdFromUah } from '../lib/utils';

// One topic row: label and title on the left (sticky on desktop), detail on the right.
const Topic: React.FC<{ eyebrow: string; title: string; intro: string; children: React.ReactNode }> = ({
  eyebrow,
  title,
  intro,
  children,
}) => (
  <div className="grid grid-cols-1 gap-x-16 gap-y-6 border-t border-gray-200 py-14 first:border-t-0 first:pt-0 last:pb-0 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
    <div className="lg:sticky lg:top-28 lg:self-start">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className="title-section text-gray-900">{title}</h2>
    </div>
    <div className="min-w-0">
      <p className="lead max-w-prose text-gray-700">{intro}</p>
      <div className="mt-8">{children}</div>
    </div>
  </div>
);

// Figures in a hairline grid.
const Figures: React.FC<{ items: { value: string; label: string }[] }> = ({ items }) => (
  <dl
    className={`grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 ${
      items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
    }`}
  >
    {items.map((item) => (
      <div key={item.label} className="flex flex-col-reverse justify-end gap-1 bg-white p-6">
        <dt className="text-sm text-gray-600">{item.label}</dt>
        <dd className="tabular text-3xl font-light tracking-tight text-gray-900">{item.value}</dd>
      </div>
    ))}
  </dl>
);

// Small print under a block of figures.
const Footnote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mt-4 text-xs text-gray-500">{children}</p>
);

// List with small amber square markers.
const MarkedList: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="space-y-3 text-gray-700">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-[0.65em] h-1.5 w-1.5 flex-shrink-0 bg-primary" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const TechnologyPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Технології та інновації"
        description="Як Prefab Homes будує енергоефективні модульні та каркасні будинки в Україні: SIP, точне виробництво, розумні системи та стійкі матеріали."
        url="/technology"
        keywords={buildKeywords('технології модульного будинку, SIP панелі, CNC виробництво, енергоефективний дім, розумний будинок Prefab Homes')}
      />
      <div>
        <PageHero
          eyebrow="Технології"
          title="Інженерія для результату"
          lead="Точні рішення в виробництві та збірці, які дають передбачувану якість, ефективність і комфорт у експлуатації."
        />

        {/* Main Content */}
        <section className="bg-white">
          <div className="site-container section">
            {/* Energy Efficiency */}
            <Topic
              eyebrow="Енергоефективність"
              title="Низькі втрати тепла та передбачувані витрати"
              intro={`Утеплення, трискляні пакети та узгоджені інженерні рішення дозволяють досягати високих класів енергоефективності. За типових умов витрати на опалення зазначено як завдання тримати в комфортному діапазоні — зокрема орієнтовно до ${formatUsdFromUah(35_000)} на рік для середнього проєкту з якісною оболонкою та вентиляцією з рекуперацією (в доларах США за курсом сайту).`}
            >
              <Figures
                items={[
                  { value: '≈90%', label: 'Потенціал економії тепла* порівняно з будинками застарілої специфікації' },
                  { value: 'Сонце', label: 'Готовність до сонячних панелей та акумуляції' },
                ]}
              />
              <Footnote>* Індивідуально залежить від проєкту, клімату та режиму проживання.</Footnote>
            </Topic>

            {/* Manufacturing */}
            <Topic
              eyebrow="Виробництво"
              title="Точність на заводі"
              intro="Вузли виготовляються в контрольованих умовах на сучасному обладнанні: стабільна геометрія, менше відходів і передбачуваний монтаж на ділянці."
            >
              <MarkedList
                items={[
                  'ЧПУ-розкрій та контроль допусків для зручної збірки',
                  'Серійні операції з єдиними стандартами якості',
                  'Перевірки на ключових етапах виробництва',
                  'Суттєве зменшення будівельних відходів на об’єкті',
                ]}
              />
            </Topic>

            {/* Smart Systems */}
            <Topic
              eyebrow="Розумні системи"
              title="Інтегрована автоматизація"
              intro="Передбачена інфраструктура для керування освітленням, кліматом, безпекою та обліком енергії зі смартфона або голосових помічників."
            >
              <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card text-gray-900">Автоматизація дому</h3>
                  <p className="mt-2 text-gray-700">
                    Сценарії для освітлення та клімату, сумісність з поширеними екосистемами розумного дому.
                  </p>
                </div>
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card text-gray-900">Безпека та моніторинг</h3>
                  <p className="mt-2 text-gray-700">
                    Закладені рішення для замків, відео та датчиків — за узгодженою специфікацією проєкту.
                  </p>
                </div>
              </div>
            </Topic>

            {/* Materials */}
            <Topic
              eyebrow="Матеріали"
              title="Відповідальне будівництво"
              intro="Підбираємо матеріали з прозорим походженням і довгим терміном служби, щоб зменшити екологічний слід без втрати надійності."
            >
              <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card mb-4 text-gray-900">Несучі рішення</h3>
                  <MarkedList
                    items={[
                      'Інженерний каркас із деревини',
                      'Структурно-ізольовані панелі (SIP)',
                      'Сталь та інші елементи за проєктом',
                      'Сучасні суміші та системи під фундамент',
                    ]}
                  />
                </div>
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card mb-4 text-gray-900">Оздоблення та утеплення</h3>
                  <MarkedList
                    items={[
                      'Екологічно збалансовані утеплювачі',
                      'Фасадні рішення з деревини та композитів',
                      'Лакофарбові матеріали з низьким вмістом ЛОС',
                      'Енергоефективні трискляні вікна',
                    ]}
                  />
                </div>
              </div>
            </Topic>

            {/* Assembly */}
            <Topic
              eyebrow="Монтаж"
              title="Швидка збірка на ділянці"
              intro="Модульний принцип скорочує «мокрі» процеси на майданчику, зменшує залежність від погоди та дає прогнозований графік здачі."
            >
              <Figures
                items={[
                  { value: '6–8', label: 'тижнів виробництва комплекту' },
                  { value: '3–5', label: 'днів типового монтажу каркасу на ділянці*' },
                  { value: '10–12', label: 'тижнів загальний орієнтир до заселення*' },
                ]}
              />
              <Footnote>* Залежить від проєкту, логістики та готовності ділянки.</Footnote>
            </Topic>
          </div>
        </section>

        <CtaBand
          title="Подивіться реалізацію на власні очі"
          text="Запитайте консультацію або перегляньте готові проєкти в каталозі — допоможемо підібрати комплектацію під ваш бюджет."
          primary={{ label: 'Записатися на консультацію', href: '/contact' }}
          secondary={{ label: 'Каталог проєктів', href: '/designs' }}
        />
      </div>
    </>
  );
};

export default TechnologyPage;
