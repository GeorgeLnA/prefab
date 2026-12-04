import React, { useState } from 'react';
import { focalFor } from '../data/focal';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import CtaBand from '../components/CtaBand';
import Reviews from '../components/Reviews';
import Lightbox from '../components/detail/Lightbox';
import { buildKeywords } from '../data/seo-keywords';
import { cn } from '../lib/utils';

interface GalleryPhoto {
  id: number;
  title: string;
  category: string;
  type: 'image' | 'video';
  thumbnail: string;
  fullSrc: string;
  description: string;
  details: { size: string; completion: string; type: string; location: string };
}

interface CaseStudy {
  title: string;
  text: string;
  tags: string[];
  thumbnail: string;
  pdf: string;
}

const FEATURED_PDF = '/gallery/pdfs/PREFAB PORTFOLIO SAMPLE _compressed (3).pdf';
const FULL_PORTFOLIO_PDF = '/gallery/pdfs/PREFAB HOMES PORTFOLIO_compressed.pdf';

// PDF case studies. Each opens in a new tab.
const caseStudies: CaseStudy[] = [
  {
    title: 'Сучасний будинок 160 м²',
    text: 'Кейс: сучасний модульний будинок із SIP-конструкцією, великими житловими зонами та енергоефективним рішенням.',
    tags: ['Серія Modern', '160 м²', 'SIP-конструкція'],
    thumbnail: '/gallery/pdfs/thumbs/160 Large.jpeg',
    pdf: '/gallery/pdfs/MODERN HOME 160 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 180 м²',
    text: 'Документація просторого модульного проєкту: гнучке планування, ефективний монтаж і преміальні фініші.',
    tags: ['Серія Modular', '180 м²', 'Гнучкий дизайн'],
    thumbnail: '/gallery/pdfs/thumbs/124 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 180 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 220 м²',
    text: 'Великий модульний будинок: преміальні фініші, просторі плани та сучасні технології будівництва.',
    tags: ['Серія Modular', '220 м²', 'Преміум-дизайн'],
    thumbnail: '/gallery/pdfs/thumbs/220 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 220 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 170 м²',
    text: 'Повна документація продуманого модульного проєкту з сучасними зручностями та ефективним плануванням простору.',
    tags: ['Серія Modular', '170 м²', 'Сучасні зручності'],
    thumbnail: '/gallery/pdfs/thumbs/170 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 170 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 165 м²',
    text: 'Кейс середнього розміру: сучасний дизайн, енергоефективність і якісне виконання робіт.',
    tags: ['Серія Modular', '165 м²', 'Енергоефективність'],
    thumbnail: '/gallery/pdfs/thumbs/165 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 165 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 124 м²',
    text: 'Компактний модульний будинок: раціональне використання площі та сучасні принципи планування.',
    tags: ['Серія Modular', '124 м²', 'Компактний дизайн'],
    thumbnail: '/gallery/pdfs/thumbs/180 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 124 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 106 м²',
    text: 'Документація компактного модульного будинку: розумні планувальні рішення та швидкий монтаж.',
    tags: ['Серія Modular', '106 м²', 'Розумне планування'],
    thumbnail: '/gallery/pdfs/thumbs/106 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 106 m2_compressed.pdf',
  },
  {
    title: 'Модульний будинок 99 м²',
    text: 'Компактний модульний проєкт: ефективне зонування та сучасні методи prefab-будівництва.',
    tags: ['Серія Modular', '99 м²', 'Ефективне планування'],
    thumbnail: '/gallery/pdfs/thumbs/99 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 99 m2_compressed.pdf',
  },
];

// Project photos shown in the grid and the full-screen viewer.
const photos: GalleryPhoto[] = [
  {
    id: 21,
    title: 'Сучасний скандинавський фасад',
    category: 'ФАСАДИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 21 Large.jpeg',
    fullSrc: '/gallery/SK_ND 21 Large.jpeg',
    description: 'Фасад модульного будинку в сучасному скандинавському стилі',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 20,
    title: 'Фасад скандинавського будинку',
    category: 'ФАСАДИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 20 Large.jpeg',
    fullSrc: '/gallery/SK_ND 20 Large.jpeg',
    description: 'Зовнішній вигляд модульного будинку в скандинавському стилі',
    details: {
      size: '149 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 19,
    title: 'Північний дизайн фасаду',
    category: 'ФАСАДИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 19 Large.jpeg',
    fullSrc: '/gallery/SK_ND 19 Large.jpeg',
    description: 'Фасад модульного будинку в північному стилі',
    details: {
      size: '130 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 18,
    title: 'Сучасний скандинавський фасад',
    category: 'ФАСАДИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 18 Large.jpeg',
    fullSrc: '/gallery/SK_ND 18 Large.jpeg',
    description: 'Сучасний фасад скандинавського модульного будинку',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 14,
    title: 'Скандинавська житлова зона',
    category: 'ІНТЕР’ЄРИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 14 Large.jpeg',
    fullSrc: '/gallery/SK_ND 14 Large.jpeg',
    description: 'Інтер’єр у скандинавському стилі',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 13,
    title: 'Сучасний північний будинок',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 13 Large.jpeg',
    fullSrc: '/gallery/SK_ND 13 Large.jpeg',
    description: 'Сучасний модульний будинок у північному стилі',
    details: {
      size: '158 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 12,
    title: 'Скандинавський модульний дизайн',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 12 Large.jpeg',
    fullSrc: '/gallery/SK_ND 12 Large.jpeg',
    description: 'Модульний будинок у скандинавському стилі',
    details: {
      size: '130 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 11,
    title: 'Досконалість північного дизайну',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 11 Large.jpeg',
    fullSrc: '/gallery/SK_ND 11 Large.jpeg',
    description: 'Дизайн модульного будинку в північному стилі',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 10,
    title: 'Сучасний скандинавський будинок',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 10 Large.jpeg',
    fullSrc: '/gallery/SK_ND 10 Large.jpeg',
    description: 'Сучасний скандинавський модульний будинок',
    details: {
      size: '149 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 9,
    title: 'Північний модульний будинок',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 9 Large.jpeg',
    fullSrc: '/gallery/SK_ND 9 Large.jpeg',
    description: 'Модульний будинок у північному стилі',
    details: {
      size: '130 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 7,
    title: 'Скандинавська архітектура',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 7 Large.jpeg',
    fullSrc: '/gallery/SK_ND 7 Large.jpeg',
    description: 'Архітектура та дизайн скандинавського модульного будинку',
    details: {
      size: '121 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 6,
    title: 'Сучасний скандинавський будинок — варіант',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 6 Large.jpeg',
    fullSrc: '/gallery/SK_ND 6 Large.jpeg',
    description: 'Сучасний скандинавський модульний будинок',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 5,
    title: 'Будинок у північному стилі',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 5 Large.jpeg',
    fullSrc: '/gallery/SK_ND 5 Large.jpeg',
    description: 'Модульний будинок у північному стилі',
    details: {
      size: '130 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 4,
    title: 'Скандинавське житло',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 4 Large.jpeg',
    fullSrc: '/gallery/SK_ND 4 Large.jpeg',
    description: 'Модульний будинок у скандинавському стилі',
    details: {
      size: '149 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 3,
    title: 'Сучасний модульний будинок',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 3 Large.jpeg',
    fullSrc: '/gallery/SK_ND 3 Large.jpeg',
    description: 'Сучасний модульний будинок',
    details: {
      size: '121 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 2,
    title: 'Північна архітектура',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 2 Large.jpeg',
    fullSrc: '/gallery/SK_ND 2 Large.jpeg',
    description: 'Дизайн модульного будинку в дусі північної архітектури',
    details: {
      size: '139 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  },
  {
    id: 1,
    title: 'Дизайн скандинавського будинку',
    category: 'ЗАВЕРШЕНІ ПРОЄКТИ',
    type: 'image',
    thumbnail: '/gallery/SK_ND 1 Large.jpeg',
    fullSrc: '/gallery/SK_ND 1 Large.jpeg',
    description: 'Сучасний скандинавський модульний будинок',
    details: {
      size: '130 м²',
      completion: '2024',
      type: 'Skandy',
      location: 'Україна'
    }
  }
];

const STATS = [
  { value: '150+', label: 'Завершені об’єкти' },
  { value: '98%', label: 'Задоволеність клієнтів' },
  { value: '4,2', label: 'Середньо днів монтажу' },
];

const GalleryPage: React.FC = () => {
  const [selectedMediaIndex, setSelectedMediaIndex] = useState<number | null>(null);

  return (
    <>
      <SEO
        title="Галерея — Prefab Homes"
        description="Галерея реалізованих модульних проєктів в Україні: фото, відео, кейси. Якість та майстерність Prefab Homes."
        url="/gallery"
        keywords={buildKeywords('галерея модульних будинків Україна, prefab портфоліо, фото модульні Київ')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Галерея"
          title="Кейси та галерея"
          lead="Реальні об’єкти, етапи будівництва та рівень виконання кожного проєкту Prefab Homes. Подивіться наші роботи."
        />

        {/* Case studies */}
        <section className="bg-white">
          <div className="site-container section">
            {/* Featured portfolio */}
            <article className="mb-16 grid items-center gap-8 md:mb-24 lg:grid-cols-2 lg:gap-16">
              <a
                href={FEATURED_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                aria-label="Модульний будинок 188 м², обране портфоліо (PDF, відкривається в новій вкладці)"
              >
                <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                  <img
                    src="/gallery/pdfs/thumbs/188 Large.jpeg"
                    alt="Обкладинка портфоліо"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                  />
                </div>
              </a>
              <div>
                <p className="eyebrow mb-3">Обране портфоліо</p>
                <h2 className="title-section text-gray-900">Модульний будинок 188 м²</h2>
                <p className="mt-4 text-[0.9375rem] text-gray-600">Повне портфоліо, кілька проєктів, документація</p>
                <p className="mt-4 max-w-prose text-gray-700">
                  Зведений огляд портфоліо з різними серіями модульних будинків: кейси, параметри, етапи будівництва та результат по завершенні.
                </p>
                <div className="mt-8">
                  <a href={FEATURED_PDF} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
                    Переглянути кейс
                  </a>
                </div>
              </div>
            </article>

            {/* Individual case studies */}
            <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
              {caseStudies.map((study) => (
                <li key={study.pdf}>
                  <a href={study.pdf} target="_blank" rel="noopener noreferrer" className="group block">
                    <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={study.thumbnail} style={{ objectPosition: focalFor(study.thumbnail) }}
                        alt={`${study.title}, кейс`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-4 border-b border-gray-200 pb-3">
                      <h3 className="text-xl font-light tracking-tight text-gray-900">{study.title}</h3>
                    </div>
                    <p className="tabular mt-3 text-[0.9375rem] text-gray-600">{study.tags.join(', ')}</p>
                    <p className="mt-3 text-gray-700">{study.text}</p>
                    <span className="link-arrow mt-4 text-[0.9375rem]">Переглянути кейс</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Photo grid */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <SectionHeading title="Галерея" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedMediaIndex(index)}
                  className={cn(
                    'group relative aspect-[3/2] overflow-hidden rounded-xl bg-gray-100',
                    index === 0 && 'col-span-2 lg:row-span-2 lg:aspect-auto',
                  )}
                  aria-label={`Відкрити ${photo.type === 'video' ? 'відео' : 'зображення'}: ${photo.title}`}
                >
                  <img
                    src={photo.thumbnail} style={{ objectPosition: focalFor(photo.thumbnail) }}
                    alt={`${photo.title} — ${photo.category}, ${photo.type === 'video' ? 'відео' : 'фото'}`}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {photo.type === 'video' && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-gray-900">
                        <svg className="ml-1 h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Stats */}
            <dl className="mt-16 grid grid-cols-1 border-t border-gray-200 sm:grid-cols-3 md:mt-24">
              {STATS.map((stat, index) => (
                <div key={stat.label} className={cn('border-b border-gray-200 py-6 sm:py-8', index > 0 && 'sm:border-l sm:pl-8')}>
                  <dd className="title-section tabular text-gray-900">{stat.value}</dd>
                  <dt className="mt-2 text-gray-600">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Reviews variant="full" />

        <CtaBand
          title="Повне портфоліо проєктів"
          text="Завантажте збірник кейсів із детальним описом реалізованих об’єктів усіх серій."
          primary={{
            label: 'Повне портфоліо',
            onClick: () => window.open(FULL_PORTFOLIO_PDF, '_blank', 'noopener,noreferrer'),
          }}
        />
      </div>

      {selectedMediaIndex !== null && (
        <Lightbox
          items={photos.map((photo) => ({
            src: photo.fullSrc,
            alt: photo.type === 'video' ? 'Відео з кейсу' : `${photo.title} — збільшене зображення`,
            type: photo.type,
          }))}
          index={selectedMediaIndex}
          onIndexChange={setSelectedMediaIndex}
          onClose={() => setSelectedMediaIndex(null)}
          label="Переглядач медіа"
        />
      )}
    </>
  );
};

export default GalleryPage;
