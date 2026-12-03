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
    title: 'Modern Home 160 m²',
    text: 'Comprehensive case study documenting a modern prefab home project featuring contemporary design, energy-efficient SIP construction, and spacious living areas.',
    tags: ['Modern Series', '160 m²', 'SIP Construction'],
    thumbnail: '/gallery/pdfs/thumbs/160 Large.jpeg',
    pdf: '/gallery/pdfs/MODERN HOME 160 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 180 m²',
    text: 'Detailed documentation of a spacious modular prefab home project, showcasing flexible design, efficient construction methods, and premium finishes.',
    tags: ['Modular Series', '180 m²', 'Flexible Design'],
    thumbnail: '/gallery/pdfs/thumbs/124 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 180 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 220 m²',
    text: 'Extensive case study of a large modular prefab home featuring premium finishes, spacious layouts, and advanced construction techniques.',
    tags: ['Modular Series', '220 m²', 'Premium Design'],
    thumbnail: '/gallery/pdfs/thumbs/220 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 220 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 170 m²',
    text: 'Comprehensive documentation of a well-designed modular prefab home project with modern amenities and efficient space planning.',
    tags: ['Modular Series', '170 m²', 'Modern Amenities'],
    thumbnail: '/gallery/pdfs/thumbs/170 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 170 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 165 m²',
    text: 'Detailed case study of a mid-size modular prefab home featuring contemporary design, energy efficiency, and quality craftsmanship.',
    tags: ['Modular Series', '165 m²', 'Energy Efficient'],
    thumbnail: '/gallery/pdfs/thumbs/165 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 165 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 124 m²',
    text: 'Case study documenting a compact modular prefab home project with efficient space utilization and modern design principles.',
    tags: ['Modular Series', '124 m²', 'Compact Design'],
    thumbnail: '/gallery/pdfs/thumbs/180 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 124 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 106 m²',
    text: 'Comprehensive documentation of a compact modular prefab home featuring smart design solutions and efficient construction.',
    tags: ['Modular Series', '106 m²', 'Smart Design'],
    thumbnail: '/gallery/pdfs/thumbs/106 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 106 m2_compressed.pdf',
  },
  {
    title: 'Modular Home 99 m²',
    text: 'Case study of a compact modular prefab home project demonstrating efficient space planning and modern prefab construction methods.',
    tags: ['Modular Series', '99 m²', 'Efficient Planning'],
    thumbnail: '/gallery/pdfs/thumbs/99 Large.jpeg',
    pdf: '/gallery/pdfs/MODULAR HOME 99 m2_compressed.pdf',
  },
];

// Project photos shown in the grid and the full-screen viewer.
const photos: GalleryPhoto[] = [
  {
    id: 21,
    title: 'Modern Nordic Exterior',
    category: 'EXTERIORS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 21 Large.jpeg',
    fullSrc: '/gallery/SK_ND 21 Large.jpeg',
    description: 'Modern Nordic prefab home exterior',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 20,
    title: 'Scandinavian Home Exterior',
    category: 'EXTERIORS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 20 Large.jpeg',
    fullSrc: '/gallery/SK_ND 20 Large.jpeg',
    description: 'Scandinavian prefab home exterior',
    details: {
      size: '1,600 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 19,
    title: 'Nordic Exterior Design',
    category: 'EXTERIORS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 19 Large.jpeg',
    fullSrc: '/gallery/SK_ND 19 Large.jpeg',
    description: 'Nordic prefab home exterior',
    details: {
      size: '1,400 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 18,
    title: 'Modern Scandinavian Exterior',
    category: 'EXTERIORS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 18 Large.jpeg',
    fullSrc: '/gallery/SK_ND 18 Large.jpeg',
    description: 'Modern Scandinavian prefab home exterior',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 14,
    title: 'Scandinavian Living Space',
    category: 'INTERIORS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 14 Large.jpeg',
    fullSrc: '/gallery/SK_ND 14 Large.jpeg',
    description: 'Scandinavian interior design',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 13,
    title: 'Modern Nordic Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 13 Large.jpeg',
    fullSrc: '/gallery/SK_ND 13 Large.jpeg',
    description: 'Modern Nordic prefab home',
    details: {
      size: '1,700 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 12,
    title: 'Scandinavian Prefab Design',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 12 Large.jpeg',
    fullSrc: '/gallery/SK_ND 12 Large.jpeg',
    description: 'Scandinavian prefab home',
    details: {
      size: '1,400 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 11,
    title: 'Nordic Design Excellence',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 11 Large.jpeg',
    fullSrc: '/gallery/SK_ND 11 Large.jpeg',
    description: 'Nordic prefab home design',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 10,
    title: 'Scandinavian Modern Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 10 Large.jpeg',
    fullSrc: '/gallery/SK_ND 10 Large.jpeg',
    description: 'Modern Scandinavian prefab home',
    details: {
      size: '1,600 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 9,
    title: 'Nordic Prefab Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 9 Large.jpeg',
    fullSrc: '/gallery/SK_ND 9 Large.jpeg',
    description: 'Nordic prefab home',
    details: {
      size: '1,400 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 7,
    title: 'Scandinavian Architecture',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 7 Large.jpeg',
    fullSrc: '/gallery/SK_ND 7 Large.jpeg',
    description: 'Scandinavian prefab home design',
    details: {
      size: '1,300 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 6,
    title: 'Modern Scandinavian Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 6 Large.jpeg',
    fullSrc: '/gallery/SK_ND 6 Large.jpeg',
    description: 'Modern Scandinavian prefab home',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 5,
    title: 'Nordic Design Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 5 Large.jpeg',
    fullSrc: '/gallery/SK_ND 5 Large.jpeg',
    description: 'Nordic prefab home',
    details: {
      size: '1,400 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 4,
    title: 'Scandinavian Living',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 4 Large.jpeg',
    fullSrc: '/gallery/SK_ND 4 Large.jpeg',
    description: 'Scandinavian prefab home',
    details: {
      size: '1,600 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 3,
    title: 'Modern Prefab Home',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 3 Large.jpeg',
    fullSrc: '/gallery/SK_ND 3 Large.jpeg',
    description: 'Contemporary prefab home',
    details: {
      size: '1,300 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 2,
    title: 'Nordic Architecture',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 2 Large.jpeg',
    fullSrc: '/gallery/SK_ND 2 Large.jpeg',
    description: 'Nordic-inspired prefab home design',
    details: {
      size: '1,500 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  },
  {
    id: 1,
    title: 'Scandinavian Home Design',
    category: 'COMPLETED PROJECTS',
    type: 'image',
    thumbnail: '/gallery/SK_ND 1 Large.jpeg',
    fullSrc: '/gallery/SK_ND 1 Large.jpeg',
    description: 'Modern Scandinavian prefab home',
    details: {
      size: '1,400 sq ft',
      completion: '2024',
      type: 'Skandy',
      location: 'UK'
    }
  }
];

const STATS = [
  { value: '150+', label: 'Completed Projects' },
  { value: '98%', label: 'Client Satisfaction' },
  { value: '4.2', label: 'Avg. Assembly Days' },
];

const GalleryPage: React.FC = () => {
  const [selectedMediaIndex, setSelectedMediaIndex] = useState<number | null>(null);

  return (
    <>
      <SEO
        title="Gallery - Prefab Homes"
        description="Gallery of completed prefab home projects across UK. Case studies, photos, videos. Oxford, London, Oxfordshire prefab homes. Quality and craftsmanship."
        url="/gallery"
        keywords={buildKeywords('prefab home gallery UK, prefabricated house case studies Oxford London, modular home photos, completed prefab projects, prefab home portfolio')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Gallery"
          title="Case Studies & Gallery"
          lead="Explore real projects, construction processes, and the quality craftsmanship that goes into every Prefab Home. See our work in action."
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
                aria-label="Modular Home 188m² featured portfolio (PDF, opens in a new tab)"
              >
                <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                  <img
                    src="/gallery/pdfs/thumbs/188 Large.jpeg"
                    alt="Featured Portfolio Sample"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                  />
                </div>
              </a>
              <div>
                <p className="eyebrow mb-3">Featured Portfolio</p>
                <h2 className="title-section text-gray-900">Modular Home 188m²</h2>
                <p className="mt-4 text-[0.9375rem] text-gray-600">Complete Portfolio, Multiple Projects, Detailed Documentation</p>
                <p className="mt-4 max-w-prose text-gray-700">
                  A comprehensive showcase of our diverse portfolio featuring multiple prefab home projects. This sample collection includes detailed case studies, design specifications, construction processes, and final results across different home series and sizes.
                </p>
                <div className="mt-8">
                  <a href={FEATURED_PDF} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
                    View Case Study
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
                        alt={`${study.title} Case Study`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-4 border-b border-gray-200 pb-3">
                      <h3 className="text-xl font-light tracking-tight text-gray-900">{study.title}</h3>
                    </div>
                    <p className="tabular mt-3 text-[0.9375rem] text-gray-600">{study.tags.join(', ')}</p>
                    <p className="mt-3 text-gray-700">{study.text}</p>
                    <span className="link-arrow mt-4 text-[0.9375rem]">View Case Study</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Photo grid */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <SectionHeading title="Gallery" />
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
                  aria-label={`View ${photo.type === 'video' ? 'video' : 'full image'} of ${photo.title}`}
                >
                  <img
                    src={photo.thumbnail} style={{ objectPosition: focalFor(photo.thumbnail) }}
                    alt={`${photo.title} - ${photo.category} case study ${photo.type === 'video' ? 'video' : 'photo'}`}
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
          title="View Our Complete Portfolio"
          text="Access our comprehensive collection of case studies, featuring detailed documentation of completed projects across all our home series."
          primary={{
            label: 'View Full Portfolio',
            onClick: () => window.open(FULL_PORTFOLIO_PDF, '_blank', 'noopener,noreferrer'),
          }}
        />
      </div>

      {selectedMediaIndex !== null && (
        <Lightbox
          items={photos.map((photo) => ({
            src: photo.fullSrc,
            alt: photo.type === 'video' ? 'Case study video' : `${photo.title} - enlarged view`,
            type: photo.type,
          }))}
          index={selectedMediaIndex}
          onIndexChange={setSelectedMediaIndex}
          onClose={() => setSelectedMediaIndex(null)}
          label="Media viewer"
        />
      )}
    </>
  );
};

export default GalleryPage;
