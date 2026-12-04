import React, { useEffect, useState } from 'react';
import { focalFor } from '../data/focal';
import { useParams, Link } from 'react-router-dom';
import { getHouseBySlug, getHouseTotalAreaSqm, houseData } from '../data/houses';
import { AnimatedButton } from '../components/ui/animated-button';
import { useRequestModal } from '../contexts/RequestModalContext';
import SEO from '../components/SEO';
import SectionHeading from '../components/SectionHeading';
import Lightbox from '../components/detail/Lightbox';
import { SpecGroup, SpecRow, Marker, MarkedList } from '../components/detail/Spec';
import HouseCard from '../components/series/HouseCard';
import { buildKeywords } from '../data/seo-keywords';
import { getHousePrice } from '../lib/skandy-nordy-pricing';
import { cn, formatAreaSqm, formatUsdFromUah, getUahPerUsd, SITE_ORIGIN } from '../lib/utils';

const TABS = [
  { id: 'overview', label: 'Огляд' },
  { id: 'specifications', label: 'Характеристики' },
  { id: 'floorplan', label: 'План поверху' },
  { id: 'customization', label: 'Додаткові опції' },
];

const ADD_ONS = [
  {
    title: 'Сантехніка та обладнання ванних',
    text: 'Унітаз, душова зона, змішувачі, бойлер, шафи та все необхідне для ванних кімнат',
  },
  {
    title: 'Опалення та вентиляція',
    text: 'Теплові насоси, радіатори, «тепла підлога», рекуператори та інше HVAC-обладнання',
  },
  {
    title: 'Системи протипожежного захисту',
    text: 'Димові та теплові датчики, пожежна сигналізація, аварійне освітлення',
  },
  {
    title: 'Фундаменти',
    text: 'Поставка та монтаж гвинтових опор або інших бетонних рішень під фундамент',
  },
  {
    title: 'Підйомне обладнання',
    text: 'Оренда кранів, телескопічних навантажувачів, систем запобігання падінню, риштування',
  },
  {
    title: 'Дозвільна документація та збори',
    text: 'Подання документів, архітектурні та інженерні послуги, погодження та супровідна документація',
  },
  {
    title: 'Зовнішні мережі та підготовка ділянки',
    text: 'Земляні роботи, зовнішній дренаж, підключення води, електроенергії та каналізації',
  },
];

// Shown when a house has no "what's included" list of its own.
const DEFAULT_INCLUDED = [
  'Повний несучий каркас і багатошарове утеплення',
  'Трискляні вікна та зовнішні двері',
  'Механічна вентиляція з рекуперацією тепла',
  'Преміальна вбудована кухня з технікою',
  'Повні комплекти санвузлів',
  'Інженерна підлога по всьому дому',
  'Система розумного дому',
  'Монтаж, налагодження та передача об’єкта',
];

// Titles for the generic specification groups.
const SPEC_GROUP_TITLES: Record<string, string> = {
  dimensions: 'Розміри',
  construction: 'Будівництво',
  energy: 'Енергетика та екологія',
  features: 'Особливості',
};

const ARROW_BTN =
  'flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-900 hover:text-white';

const HouseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { openRequestModal } = useRequestModal();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [notIncludedOpen, setNotIncludedOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImageIndex, setLightboxImageIndex] = useState(0);

  const house = slug ? getHouseBySlug(slug) : null;

  // Moving to another house (for example from Similar Designs) starts from its first image.
  useEffect(() => {
    setActiveImageIndex(0);
    setActiveTab('overview');
    setNotIncludedOpen(false);
    setLightboxOpen(false);
  }, [slug]);

  if (!house) {
    return (
      <div className="bg-white">
        <section className="flex min-h-[70vh] items-center pb-20 pt-32 md:pt-40">
          <div className="site-container">
            <h1 className="title-page mb-4 text-gray-900">Будинок не знайдено</h1>
            <p className="lead mb-8 text-gray-600">Шуканий проєкт не існує.</p>
            <Link to="/gallery" className="btn btn-primary">
              До галереї
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // Photos and renders first, then the drawings: floor plan(s), then facades.
  const photoCount = 1 + (house.additionalImages?.length || 0);
  const houseImages = [
    house.imageUrl,
    ...(house.additionalImages || []),
    ...(house.floorPlans || []),
    ...(house.facades || []),
  ];
  const isDrawing = (index: number) => index >= photoCount;

  const openLightbox = (index: number) => {
    setLightboxImageIndex(index);
    setLightboxOpen(true);
  };

  const goToPrevGalleryImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + houseImages.length) % houseImages.length);
  };

  const goToNextGalleryImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % houseImages.length);
  };

  const requestQuote = (context?: string) => openRequestModal({ requestType: 'quote', sourceSlug: house.slug, context });

  // Areas are shown in m², prices are stored in UAH and shown in USD.
  const totalAreaLabel = formatAreaSqm(getHouseTotalAreaSqm(house));
  const priceLabel = formatUsdFromUah(getHousePrice(house));

  const specifications = {
    dimensions: {
      'Загальна площа': totalAreaLabel,
      'Житлова площа': house.livingArea ? formatAreaSqm(house.livingArea.meters) : totalAreaLabel,
      'Спальні': house.type === 'БУНГАЛО' ? '3' : '4',
      'Ванні кімнати': house.type === 'БУНГАЛО' ? '2' : '3',
      'Гараж': 'Подвійний гараж у комплекті',
    },
    construction: {
      'Система стін': 'Утеплений дерев’яний каркас',
      'Утеплення': 'Тришаровий теплоізоляційний контур',
      'Вікна': 'Трискляні пакети з аргоном',
      'Покрівля': 'Фальцева металева покрівля',
      'Фундамент': 'Монолітна плита або підвал',
    },
    energy: {
      'Опалення': 'Тепловий насос і «тепла підлога»',
      'Вентиляція': 'Механічна вентиляція з рекуперацією тепла',
      'Сонячні панелі': 'Передбачено підключення сонячних модулів',
      'Орієнтовні річні витрати на енергію': `${formatUsdFromUah(24_000)}–${formatUsdFromUah(35_000)} на рік (орієнтир)`,
    },
    features: {
      'Розумний дім': 'Інтегрована система автоматизації',
      'Кухня': 'Преміальна вбудована кухня в комплекті',
      'Підлогове покриття': 'Інженерна дошка по всьому дому',
      'Гарантія': '10 років структурної гарантії',
    },
  };

  const area = (value?: { meters: number }) => (value ? formatAreaSqm(value.meters) : undefined);

  // Structured data for Product schema
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": house.name,
    "description": house.description,
    "image": `${SITE_ORIGIN}${house.imageUrl}`,
    "brand": {
      "@type": "Brand",
      "name": "Prefab Homes"
    },
    "offers": {
      "@type": "Offer",
      "url": `${SITE_ORIGIN}/house/${house.slug}`,
      "priceCurrency": "USD",
      "price": Math.round(getHousePrice(house) / getUahPerUsd()),
      "availability": house.inStock ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      "seller": {
        "@type": "Organization",
        "name": "Prefab Homes"
      }
    },
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Площа",
        "value": totalAreaLabel
      },
      {
        "@type": "PropertyValue",
        "name": "Категорія",
        "value": house.category
      },
      {
        "@type": "PropertyValue",
        "name": "Тип",
        "value": house.type
      }
    ]
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Головна",
        "item": `${SITE_ORIGIN}/`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Галерея",
        "item": `${SITE_ORIGIN}/gallery`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": house.name,
        "item": `${SITE_ORIGIN}/house/${house.slug}`
      }
    ]
  };

  const hasStructuredSpecs = Boolean(house.dimensions || house.construction || house.energyEnvironment || house.features);
  const relatedHouses = houseData.filter((h) => h.category === house.category && h.slug !== house.slug).slice(0, 3);

  return (
    <>
      <SEO
        title={`${house.name} — ${house.category} | Prefab Homes`}
        description={`${house.name} — ${house.description} ${totalAreaLabel}, від ${priceLabel}. Модульні та каркасні будинки в Україні від Prefab Homes.`}
        url={`/house/${house.slug}`}
        image={house.imageUrl}
        type="product"
        keywords={buildKeywords(`${house.name}, ${house.category} модульний будинок Україна, каркасний будинок Prefab Homes, ${getHouseTotalAreaSqm(house)} м², ${priceLabel}`)}
        structuredData={[productSchema, breadcrumbSchema]}
      />
      <div className="bg-white">
        <section className="pb-20 pt-28 md:pb-24 md:pt-36">
          <div className="site-container">
            {/* Gallery and summary */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
              {/* Images */}
              <div className="min-w-0">
                <div role="tabpanel" aria-label={`Головне зображення ${activeImageIndex + 1}`}>
                  <button
                    type="button"
                    onClick={() => openLightbox(activeImageIndex)}
                    className="group relative block w-full overflow-hidden rounded-xl bg-gray-100"
                    aria-label={`Відкрити зображення ${activeImageIndex + 1} з ${houseImages.length} на весь екран`}
                  >
                    <img
                      src={houseImages[activeImageIndex]} style={{ objectPosition: focalFor(houseImages[activeImageIndex]) }}
                      alt={`${house.name} — основний вигляд ${activeImageIndex + 1} з ${houseImages.length}`}
                      className={cn('aspect-[3/2] w-full', isDrawing(activeImageIndex) ? 'bg-white object-contain' : 'object-cover')}
                    />
                    <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-md transition-colors group-hover:bg-primary">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
                      </svg>
                    </span>
                  </button>
                </div>

                {/* Thumbnails */}
                {houseImages.length > 1 && (
                  <div className="mt-4 flex items-center gap-4">
                    <div
                      className="flex min-w-0 flex-1 gap-3 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      role="tablist"
                      aria-label="Галерея зображень будинку"
                    >
                      {houseImages.map((image, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setActiveImageIndex(index)}
                          className={cn(
                            'relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100 transition-opacity sm:w-24',
                            activeImageIndex === index ? 'ring-2 ring-gray-900 ring-offset-2' : 'opacity-70 hover:opacity-100',
                          )}
                          role="tab"
                          aria-selected={activeImageIndex === index}
                          aria-label={`Переглянути зображення ${index + 1} з ${houseImages.length}, ${house.name}`}
                          tabIndex={activeImageIndex === index ? 0 : -1}
                        >
                          <img
                            src={image} style={{ objectPosition: focalFor(image) }}
                            alt={`${house.name}, зображення ${index + 1}`}
                            className={cn('h-full w-full', isDrawing(index) ? 'bg-white object-contain' : 'object-cover')}
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>

                    {/* Previous / next */}
                    <div className="hidden shrink-0 items-center gap-3 sm:flex">
                      <button type="button" onClick={goToPrevGalleryImage} aria-label="Попереднє зображення" className={ARROW_BTN}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <span className="tabular min-w-[3.5rem] text-center text-sm text-gray-600">
                        {activeImageIndex + 1} / {houseImages.length}
                      </span>
                      <button type="button" onClick={goToNextGalleryImage} aria-label="Наступне зображення" className={ARROW_BTN}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}

                {/* Previous / next on phones, under the thumbnails */}
                {houseImages.length > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-4 sm:hidden">
                    <button type="button" onClick={goToPrevGalleryImage} aria-label="Попереднє зображення" className={ARROW_BTN}>
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <span className="tabular min-w-[3.5rem] text-center text-sm text-gray-600">
                      {activeImageIndex + 1} / {houseImages.length}
                    </span>
                    <button type="button" onClick={goToNextGalleryImage} aria-label="Наступне зображення" className={ARROW_BTN}>
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="min-w-0">
                <div className="space-y-8 lg:sticky lg:top-28">
                  <div>
                    <p className="eyebrow mb-3">{house.type}</p>
                    <h1 className="title-page text-gray-900">{house.name}</h1>
                    {house.description && <p className="lead mt-4 text-gray-600">{house.description}</p>}
                  </div>

                  {/* Key stats */}
                  <dl className="grid grid-cols-2 border-y border-gray-200">
                    <div className="py-5 pr-5">
                      <dt className="text-sm text-gray-600">Загальна площа</dt>
                      <dd className="tabular mt-1 text-2xl font-semibold tracking-tight text-gray-900">{totalAreaLabel}</dd>
                    </div>
                    <div className="border-l border-gray-200 py-5 pl-5">
                      <dt className="text-sm text-gray-600">Ціна</dt>
                      <dd className="tabular mt-1 text-2xl font-semibold tracking-tight text-gray-900">{priceLabel}</dd>
                    </div>
                  </dl>

                  {/* Key features */}
                  {house.keyFeatures && house.keyFeatures.length > 0 && (
                    <div>
                      <h2 className="title-card mb-1 text-gray-900">Ключові переваги</h2>
                      <MarkedList items={house.keyFeatures} divided />
                    </div>
                  )}

                  <AnimatedButton variant="yellowOnWhite" size="lg" className="w-full" onClick={() => requestQuote()}>
                    Запит на комерційну пропозицію
                  </AnimatedButton>
                </div>
              </div>
            </div>

            {/* Detail tabs */}
            <div className="pt-16 md:pt-24">
              <div className="mb-10 border-b border-gray-200">
                <div
                  className="-mb-px flex gap-7 overflow-x-auto sm:gap-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  role="tablist"
                  aria-label={`${house.name}: деталі проєкту`}
                >
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'shrink-0 whitespace-nowrap border-b-2 pb-4 pt-2 text-base transition-colors',
                        activeTab === tab.id
                          ? 'border-primary font-semibold text-gray-900'
                          : 'border-transparent text-gray-500 hover:text-gray-900',
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-96">
                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:gap-20">
                    <div>
                      <h3 className="title-card mb-5 text-xl text-gray-900">Про {house.name}</h3>
                      {house.about ? (
                        <div className="space-y-4 text-gray-700">
                          {house.about.split('\n').filter((paragraph) => paragraph.trim()).map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4 text-gray-700">
                          <p>
                            {house.name} — це сучасний модульний дім, що поєднує енергоефективність, естетику та надійність.
                            Тип {house.type.toLowerCase()} дозволяє максимально ефективно використати площу при збереженні високої якості будівництва.
                          </p>
                          <p>
                            Конструкція розрахована на низькі витрати на опалення та комфортний мікроклімат круглий рік.
                            Передбачено місце під «розумний дім» для керування освітленням, кліматом і безпекою.
                          </p>
                          <p>
                            Завдяки заводській точності та швидкому монтажу на ділянці ви отримуєте готовий до житла дім у стислі терміни — без компромісів щодо якості.
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="title-card mb-5 text-xl text-gray-900">Що входить у вартість</h3>
                      {house.whatsIncluded && house.whatsIncluded.length > 0 ? (
                        <ul className="space-y-4">
                          {house.whatsIncluded.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <Marker />
                              <div>
                                <span className="font-semibold text-gray-900">{item.title}</span>
                                {item.description && <span className="text-gray-700"> {item.description}</span>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <ul className="space-y-3">
                          {DEFAULT_INCLUDED.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                              <Marker />
                              <span className="text-gray-800">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* What's not included, collapsed by default */}
                      {house.whatsNotIncluded && house.whatsNotIncluded.length > 0 && (
                        <div className="mt-10 border-t border-gray-200 pt-5">
                          <button
                            type="button"
                            onClick={() => setNotIncludedOpen(!notIncludedOpen)}
                            aria-expanded={notIncludedOpen}
                            className="flex w-full items-center justify-between gap-4 text-left"
                          >
                            <h3 className="title-card text-xl text-gray-900">Що не входить у вартість</h3>
                            <svg
                              className={cn('h-5 w-5 shrink-0 text-gray-600 transition-transform duration-200', notIncludedOpen && 'rotate-180')}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {notIncludedOpen && (
                            <ul className="mt-5 space-y-4">
                              {house.whatsNotIncluded.map((item, index) => (
                                <li key={index} className="flex items-start gap-3">
                                  <Marker muted />
                                  <div>
                                    <span className="font-semibold text-gray-900">{item.title}</span>
                                    {item.description && <span className="text-gray-700"> {item.description}</span>}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'specifications' && (
                  <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2">
                    {house.dimensions && (
                      <SpecGroup title="Розміри">
                        <dl>
                          <SpecRow label="Загальна площа" value={house.dimensions.totalArea ? totalAreaLabel : undefined} />
                          <SpecRow label="Житлова площа" value={area(house.dimensions.livingArea)} />
                          <SpecRow label="Накрита тераса" value={area(house.dimensions.coveredTerrace)} />
                          <SpecRow label="Спальні" value={house.dimensions.bedrooms} />
                          <SpecRow label="Ванні кімнати" value={house.dimensions.bathrooms ? String(house.dimensions.bathrooms) : undefined} />
                          <SpecRow label="Габарити" value={house.dimensions.overallSize} />
                          <SpecRow label="Гардеробні" value={house.dimensions.walkInWardrobes} />
                        </dl>
                      </SpecGroup>
                    )}
                    {house.construction && (
                      <SpecGroup title="Будівництво">
                        <dl>
                          <SpecRow label="Система стін" value={house.construction.wallSystem} />
                          <SpecRow label="Утеплення" value={house.construction.insulation} />
                          <SpecRow label="Вікна" value={house.construction.windows} />
                          <SpecRow label="Покрівля" value={house.construction.roof} />
                          <SpecRow label="Фундамент" value={house.construction.foundation} />
                        </dl>
                      </SpecGroup>
                    )}
                    {house.energyEnvironment && house.energyEnvironment.length > 0 && (
                      <SpecGroup title="Енергетика та екологія">
                        <MarkedList items={house.energyEnvironment} divided />
                      </SpecGroup>
                    )}
                    {house.features && house.features.length > 0 && (
                      <SpecGroup title="Особливості">
                        <MarkedList items={house.features} divided />
                      </SpecGroup>
                    )}
                    {/* Generic specification for houses without their own data */}
                    {!hasStructuredSpecs &&
                      Object.entries(specifications).map(([category, specs]) => (
                        <SpecGroup key={category} title={SPEC_GROUP_TITLES[category] ?? category}>
                          <dl>
                            {Object.entries(specs).map(([key, value]) => (
                              <SpecRow key={key} label={key} value={value} />
                            ))}
                          </dl>
                        </SpecGroup>
                      ))}
                  </div>
                )}

                {activeTab === 'floorplan' && (
                  <div>
                    {house.floorPlans && house.floorPlans.length > 0 ? (
                      <div className="space-y-12">
                        {house.floorPlans.map((floorPlan, index) => (
                          <figure key={index}>
                            <figcaption className="title-card mb-4 text-xl text-gray-900">
                              {house.floorPlans && house.floorPlans.length > 1 ? `Варіант ${index + 1}` : 'План поверху'}
                            </figcaption>
                            <button
                              type="button"
                              onClick={() => openLightbox(photoCount + index)}
                              className="block w-full overflow-hidden rounded-xl border border-gray-200 bg-white p-3 sm:p-6"
                              aria-label={`Відкрити план поверху ${index + 1} (${house.name}) на весь екран`}
                            >
                              <img src={floorPlan} alt={`${house.name} — план поверху ${index + 1}`} className="block h-auto w-full object-contain" loading="lazy" />
                            </button>
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-gray-200 p-8 sm:p-12">
                        <h3 className="title-card mb-3 text-xl text-gray-900">План поверху незабаром</h3>
                        <p className="mb-6 max-w-prose text-gray-700">
                          Для цієї моделі готуються детальні архітектурні креслення та плани.
                        </p>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => openRequestModal({ requestType: 'floor_plan', sourceSlug: house.slug, context: 'План поверху' })}
                        >
                          Замовити план поверху
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'customization' && (
                  <div>
                    <h3 className="title-card mb-6 text-xl text-gray-900">Додаткові опції</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {ADD_ONS.map((addOn, index) => (
                        <div
                          key={addOn.title}
                          className={cn(
                            'flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6',
                            index === ADD_ONS.length - 1 && ADD_ONS.length % 2 === 1 && 'md:col-span-2',
                          )}
                        >
                          <h4 className="title-card mb-2 text-gray-900">{addOn.title}</h4>
                          <p className="mb-5 flex-1 text-gray-600">{addOn.text}</p>
                          <button type="button" className="btn btn-outline btn-sm w-full sm:w-auto" onClick={() => requestQuote(addOn.title)}>
                            Запит на комерційну пропозицію
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-10">
                      <AnimatedButton asLink={true} href="/contact" variant="yellowOnWhite">
                        Записатися на консультацію
                      </AnimatedButton>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Related houses */}
            {relatedHouses.length > 0 && (
              <div className="mt-20 border-t border-gray-200 pt-16 md:mt-24 md:pt-20">
                <SectionHeading title="Схожі проєкти" />
                <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 md:grid-cols-3">
                  {relatedHouses.map((relatedHouse) => (
                    <HouseCard key={relatedHouse.slug} house={relatedHouse} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {lightboxOpen && (
        <Lightbox
          items={houseImages.map((src, index) => ({
            src,
            alt: `${house.name} — повноекранний перегляд ${index + 1} з ${houseImages.length}`,
          }))}
          index={lightboxImageIndex}
          onIndexChange={setLightboxImageIndex}
          onClose={() => setLightboxOpen(false)}
          loop
          label={`${house.name}: зображення`}
        />
      )}
    </>
  );
};

export default HouseDetailPage;
