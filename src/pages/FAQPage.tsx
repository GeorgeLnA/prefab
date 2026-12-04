import React, { useState } from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { AnimatedButton } from '../components/ui/animated-button';
import PageHero from '../components/PageHero';
import { formatUsdFromUah, SITE_PHONE_DISPLAY, SITE_PHONE_TEL } from '../lib/utils';

const FAQPage: React.FC = () => {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  const faqCategories = [
    {
      title: 'Загальні питання',
      faqs: [
        {
          question: 'Що таке модульний / каркасний будинок Prefab Homes?',
          answer:
            'Це будинок, елементи якого виготовляються на виробництві з високою точністю, а на ділянці виконується монтаж. Такий підхід дає кращий контроль якості, скорочує терміни будівництва та зазвичай підвищує енергоефективність порівняно з класичним «мокрим» будівництвом повністю на майданчику.'
        },
        {
          question: 'Скільки триває будівництво?',
          answer:
            'Виготовлення комплекту зазвичай займає близько 6–8 тижнів, монтаж на ділянці — від кількох днів залежно від проєкту. Загальний термін від укладення договору до заселення зазвичай орієнтовно 10–12 тижнів — залежить від підготовки ділянки та індивідуальних опцій.'
        },
        {
          question: 'Чи такі будинки надійні, як звичайні цегляні?',
          answer:
            'Так. Ми використовуємо сертифіковані рішення (у т. ч. SIP та каркасні системи), проєкти відповідають вимогам щодо навантажень, утеплення та безпеки. Конструкція розраховується під норми та умови експлуатації в Україні.'
        },
        {
          question: 'Чи можна змінити планування та комплектацію?',
          answer:
            'Так. Доступні зміни плану, підбір оздоблення, енергетичні опції та інтеграція «розумного дому». Команда проєктувальників допоможе адаптувати модель під ваші потреби та ділянку.'
        }
      ]
    },
    {
      title: 'Проєктування та будівництво',
      faqs: [
        {
          question: 'Що таке SIP-панелі?',
          answer:
            'SIP (Structural Insulated Panel — структурно-ізольована панель) — це «сандвіч» з утеплювача між двома несучими обшивками. Такі стіни міцні, з низькими тепловтратами і швидко збираються на об’єкті.'
        },
        {
          question: 'Які серії будинків ви пропонуєте?',
          answer:
            'У портфелі — модульні проєкти (Modular Home), серія Nordy (лаконічний скандинавський характер), Smart (акцент на автоматизацію), Modern та Modern-B (сучасна архітектура), а також окремі рішення на кшталт бунгало — залежно від актуального каталогу на сайті.'
        },
        {
          question: 'Чи надаєте архітектурний супровід?',
          answer:
            'Так. Ми супроводжуємо клієнта на етапі адаптації типових рішень або розробки індивідуальних змін з урахуванням рельєфу, під’їзних шляхів та інженерії ділянки.'
        },
        {
          question: 'Що входить у комплекс «під ключ»?',
          answer:
            'У базовий пакет зазвичай входять несучий каркас/конструктив, утеплення, вікна, вентиляція з рекуперацією, кухня та санвузли в узгодженій комплектації, підлоги, основні інженерні системи та монтаж. Точний перелік фіксується у специфікації договору.'
        }
      ]
    },
    {
      title: 'Енергоефективність',
      faqs: [
        {
          question: 'Наскільки економні ваші будинки в експлуатації?',
          answer:
            'Проєкти орієнтовані на низькі витрати на опалення та кондиціювання завдяки якісному утепленню, вікнам та вентиляції з рекуперацією. Багато клієнтів відзначають суттєву економію порівняно з будинками старої специфікації.'
        },
        {
          question: 'Які орієнтовні річні витрати на енергію?',
          answer:
            `Залежить від площі, клімату та режиму проживання. Як орієнтир для добре утепленого дому вітчизняного проєкту часто наводять діапазон порядку ${formatUsdFromUah(24_000)}–${formatUsdFromUah(35_000)} на рік (опалення, базове електроспоживання в межах типового сценарію; суми в доларах США — за конфігураційним курсом сайту).`
        },
        {
          question: 'Чи можна одразу закласти сонячні панелі?',
          answer:
            'Так. Комплектацію можна передбачити під фотоелектричні модулі, акумулятори та зарядку для електромобіля — за окремим кошторисом.'
        },
        {
          question: 'Яке типове рішення для опалення?',
          answer:
            'Часто це повітряний тепловий насос у поєднанні з «теплою підлогою» та механічною вентиляцією з рекуперацією тепла для стабільного мікроклімату.'
        }
      ]
    },
    {
      title: 'Ціна та етапи',
      faqs: [
        {
          question: 'З якого бюджету починаються проєкти?',
          answer:
            'Орієнтовні ціни на повні комплекти залежать від серії та метражу — актуальні суми в каталозі показані в доларах США (за конфігураційним курсом). Фінальна ціна визначається площею, комплектацією, логістикою та станом ділянки.'
        },
        {
          question: 'Що входить у базову вартість у каталозі?',
          answer:
            'У базу зазвичай входить заводський комплект конструкції та узгоджена стандартна комплектація. Підготовка ділянки, зовнішні мережі та преміальні опції розраховуються додатково.'
        },
        {
          question: 'Чи допомагаєте з фінансуванням?',
          answer:
            'Ми можемо порадити логіку етапів оплати та типові схеми; питання кредитування вирішуються безпосередньо з банком або фінансовим партнером клієнта.'
        },
        {
          question: 'Як виглядає графік оплат?',
          answer:
            'Типово: аванс на старт проєкту, платежі на етапах виробництва та поставки, завершальний після монтажу. Конкретний графік узгоджується в договорі.'
        }
      ]
    },
    {
      title: 'Монтаж та гарантії',
      faqs: [
        {
          question: 'Чи організовуєте підготовку ділянки?',
          answer:
            'Можемо скоординувати геодезію, фундамент, під’їзди та підключення комунікацій з перевіреними підрядниками в регіоні будівництва.'
        },
        {
          question: 'Які гарантії ви надаєте?',
          answer:
            'Передбачено гарантію на несучі конструкції (зазвичай до 10 років), обмежену гарантію на інженерію та оздоблення згідно з умовами договору та паспортів на обладнання.'
        },
        {
          question: 'Що робити, якщо після здачі виникла проблема?',
          answer:
            'Працює служба супроводу: заявка, виїзд або дистанційна діагностика, усунення в межах гарантії або платного сервісу після неї.'
        },
        {
          question: 'Чи здійснюєте доставку по Україні?',
          answer:
            'Так, логістика та монтаж можуть бути організовані по всій Україні з урахуванням доступу для спецтехніки та габаритів модулів.'
        }
      ]
    }
  ];

  return (
    <>
      <SEO
        title="Питання та відповіді"
        description="Часті запитання про модульні та каркасні будинки Prefab Homes в Україні: терміни, енергоефективність, комплектація, ціна та гарантії."
        url="/faq"
        keywords={buildKeywords('модульний будинок FAQ, каркасний дім питання, Prefab Homes Україна, енергоефективність, комплектація під ключ')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Питання та відповіді"
          title="Усе, що варто знати на старті"
          lead="Короткі відповіді про технології, комплектацію, терміни та умови співпраці з Prefab Homes."
        />

        {/* FAQ Content */}
        <section className="bg-white">
          <div className="site-container section">
            {faqCategories.map((category, categoryIndex) => (
              <div
                key={categoryIndex}
                className="grid grid-cols-1 gap-x-16 gap-y-6 border-t border-gray-900 pb-16 pt-8 last:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]"
              >
                <h2 className="title-card text-gray-900 lg:sticky lg:top-28 lg:self-start lg:text-xl">
                  {category.title}
                </h2>

                <div className="min-w-0 divide-y divide-gray-200 lg:-mt-5">
                  {category.faqs.map((faq, faqIndex) => {
                    const globalIndex = categoryIndex * 100 + faqIndex;
                    const isOpen = openFAQ === globalIndex;
                    const buttonId = `faq-question-${globalIndex}`;
                    const panelId = `faq-answer-${globalIndex}`;
                    return (
                      <div key={faqIndex}>
                        <h3 className="m-0">
                          <button
                            type="button"
                            id={buttonId}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleFAQ(globalIndex)}
                            className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                          >
                            <span
                              className={`text-base leading-snug transition-colors duration-200 ${
                                isOpen ? 'font-semibold text-gray-900' : 'font-medium text-gray-800 group-hover:text-gray-900'
                              }`}
                            >
                              {faq.question}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded transition-colors duration-200 ${
                                isOpen ? 'bg-gray-900 text-primary' : 'border border-gray-300 text-gray-700 group-hover:border-gray-900'
                              }`}
                            >
                              <span className="absolute h-0.5 w-3.5 bg-current" />
                              <span
                                className={`absolute h-3.5 w-0.5 bg-current transition-transform duration-200 ${
                                  isOpen ? 'scale-y-0' : 'scale-y-100'
                                }`}
                              />
                            </span>
                          </button>
                        </h3>

                        <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen}>
                          <p className="max-w-prose pb-6 pr-10 text-gray-700">{faq.answer}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container flex flex-col gap-6 py-12 md:py-16 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-light tracking-tight text-gray-900 md:text-3xl">Залишилися запитання?</h2>
              <p className="mt-3 text-gray-600">
                Напишіть або зателефонуйте — підкажемо по проєкту, комплектації та наступних кроках.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <AnimatedButton asLink href="/contact" variant="primary">
                Зв’язатися з нами
              </AnimatedButton>
              <a href={SITE_PHONE_TEL} className="btn btn-outline tabular">
                {SITE_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default FAQPage;
