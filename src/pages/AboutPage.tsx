import React from 'react';
import { focalFor } from '../data/focal';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { houseRanges, modularRange, formatPrice } from '../data/ranges';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import { AnimatedButton } from '../components/ui/animated-button';

const differences = [
  {
    title: 'Заводська точність',
    text: 'Менше «людського фактору» порівняно з мокрим циклом: елементи виготовляються на виробництві з контролем якості на кожному етапі.',
  },
  {
    title: 'Тепла й герметична оболонка',
    text: 'Акцент на теплоємкості оболонки, герметичності та інженерії. Комплектацію можна одразу передбачити під сонячні панелі.',
  },
  {
    title: 'Декілька серій',
    text: 'Від компактних модулів до просторих Lounge та Smart.',
  },
  {
    title: 'Супровід замовника',
    text: 'Від першого дзвінка до здачі об’єкта, а після неї — гарантія на несучі конструкції та служба супроводу.',
  },
];

const values = [
  'Якість матеріалів і монтажу',
  'Чесні строки та зрозумілі етапи оплати в договорі',
  'Повага до бюджету клієнта',
  'Сталий підхід: менше відходів, краща енергоефективність',
];

const steps = [
  {
    title: 'Перша консультація',
    text: 'Обговорюємо ваше бачення, вимоги та бажані строки.',
  },
  {
    title: 'Проєкт і кошторис',
    text: 'Ви отримуєте проєктну пропозицію з детальним розрахунком вартості. Проєктувальники адаптують типову модель під вашу ділянку або розроблять індивідуальні зміни.',
  },
  {
    title: 'Виробництво',
    text: 'Комплект будинку виготовляється на виробництві, зазвичай за 6–8 тижнів, поки готується ділянка.',
  },
  {
    title: 'Монтаж на ділянці',
    text: 'Будинок збирають на вашій ділянці — від кількох днів залежно від проєкту.',
  },
];

const figures = [
  { value: '150+', label: 'Реалізованих об’єктів' },
  { value: '10', label: 'Років досвіду команди' },
  { value: '98%', label: 'Задоволених клієнтів' },
];

const ranges = [...houseRanges, modularRange];

const AboutPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Про компанію — Prefab Homes"
        description="Prefab Homes Україна: модульні та SIP-будинки, якість виробництва, супровід проєкту від ідеї до ключів."
        url="/about"
        keywords={buildKeywords('про prefab homes Україна, модульні будинки компанія, SIP виробник')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Prefab Homes"
          title="Будуємо сучасне житло в Україні"
          lead="Ми проєктуємо та постачаємо енергоефективні модульні й SIP-будинки: від консультації та підбору серії до виробництва, логістики та монтажу на вашій ділянці."
        />

        {/* What we do */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">Що ми робимо</p>
                <h2 className="title-section text-gray-900">Наша місія</h2>
              </div>
              <div className="max-w-prose space-y-5 text-gray-700">
                <p className="lead text-gray-900">
                  Зробити якісне, передбачуване за строками й бюджетом житло доступним для родин по всій Україні — без
                  зайвого ризику на будмайданчику та з прозорою комунікацією на кожному етапі.
                </p>
                <p>
                  Кожен будинок починається на виробництві: вузли виготовляються в контрольованих умовах, з ЧПУ-розкроєм
                  і перевірками на ключових етапах. Ми будуємо зі структурно-ізольованих панелей (SIP) та інженерного
                  каркаса з деревини, з енергоефективними вікнами та фасадами з деревини й композитів.
                </p>
                <p>
                  Елементи приїжджають на ділянку готовими до збирання, тож монтаж займає від кількох днів. Робота менше
                  залежить від погоди, відходів менше, а готовий будинок енергоефективний і комфортний цілий рік.
                </p>
              </div>
            </div>

            <div className="mt-14 aspect-[16/9] overflow-hidden rounded-xl bg-gray-100 md:mt-20 md:aspect-[21/9]">
              <img
                src="/NORDY/NORDY 35_1.2F 4K.jpg" style={{ objectPosition: focalFor('/NORDY/NORDY 35_1.2F 4K.jpg') }}
                alt="Nordy 35 — екстер’єр модульного будинку"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* How we build */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">Як ми будуємо</p>
                <h2 className="title-section text-gray-900">Чим ми відрізняємося</h2>
              </div>
              <dl className="border-b border-gray-200">
                {differences.map((item) => (
                  <div key={item.title} className="border-t border-gray-200 py-6 md:py-7">
                    <dt className="title-card text-gray-900">{item.title}</dt>
                    <dd className="mt-1.5 max-w-prose text-gray-600">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">Наш підхід</p>
                <h2 className="title-section text-gray-900">Цінності</h2>
              </div>
              <ul className="border-b border-gray-200">
                {values.map((value) => (
                  <li key={value} className="title-card border-t border-gray-200 py-6 text-gray-900 md:py-7">
                    {value}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Ranges */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-14">
              <SectionHeading
                eyebrow="Наші будинки"
                title="Чотири серії на вибір"
                lead="Оберіть готовий проєкт або сплануйте власний будинок із модулів."
                className="!mb-0"
              />
              <Link to="/designs" className="link-arrow">
                Усі проєкти
              </Link>
            </div>
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {ranges.map((range) => (
                <li key={range.name} className="min-w-0">
                  <Link to={range.path} className="group block">
                    <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={range.image} style={{ objectPosition: focalFor(range.image) }}
                        alt={`Серія ${range.name} — екстер’єр модульного будинку`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-gray-300 pb-4">
                      <h3 className="text-2xl font-light tracking-tight text-gray-900">{range.name}</h3>
                      {range.from !== null && (
                        <span className="tabular whitespace-nowrap text-[0.9375rem] font-semibold text-gray-900">
                          Від {formatPrice(range.from)}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-gray-600">{range.description}</p>
                    <span className="link-arrow mt-4 text-[0.9375rem]">Переглянути моделі</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Process */}
        <section className="on-dark bg-gray-900 text-white">
          <div className="site-container section">
            <SectionHeading
              onDark
              eyebrow="Як це працює"
              title="Від першого дзвінка до готового дому"
              lead="Загальний термін від укладення договору до заселення — орієнтовно 10–12 тижнів, залежно від підготовки ділянки та індивідуальних опцій."
            />
            <ol className="grid gap-x-10 border-b border-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="border-t border-white/15 py-6">
                  <span className="tabular text-sm font-semibold text-primary">0{index + 1}</span>
                  <h3 className="mt-3 text-base font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/70">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap gap-3">
              <AnimatedButton asLink href="/contact" variant="yellow">
                Записатися на консультацію
              </AnimatedButton>
              <Link to="/designs" className="btn btn-outline-light">
                Переглянути проєкти
              </Link>
            </div>
          </div>
        </section>

        {/* Figures */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <h2 className="title-section text-gray-900">Наші орієнтири</h2>
                <p className="lead mt-4 text-gray-600">
                  Цифри й стандарти, на які орієнтуємося в роботі з клієнтами
                </p>
              </div>
              <dl className="grid grid-cols-1 gap-x-10 border-b border-gray-200 sm:grid-cols-3">
                {figures.map((item) => (
                  <div key={item.label} className="flex flex-col-reverse justify-end border-t border-gray-200 py-6">
                    <dt className="mt-1 text-sm font-medium text-gray-600">{item.label}</dt>
                    <dd className="tabular text-4xl font-light tracking-tight text-gray-900 md:text-5xl">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutPage;
