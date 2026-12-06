import React, { useEffect, useState } from 'react';
import { focalFor } from '../data/focal';
import { useParams, Link } from 'react-router-dom';
import { houseData, getHouseBySlug } from '../data/houses';
import { AnimatedButton } from '../components/ui/animated-button';
import { useRequestModal } from '../contexts/RequestModalContext';
import SEO from '../components/SEO';
import SectionHeading from '../components/SectionHeading';
import Lightbox from '../components/detail/Lightbox';
import { SpecGroup, SpecRow, Marker, MarkedList } from '../components/detail/Spec';
import HouseCard from '../components/series/HouseCard';
import { buildKeywords } from '../data/seo-keywords';
import { cn } from '../lib/utils';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'floorplan', label: 'Floor Plan' },
  { id: 'customization', label: 'Customization' },
];

const ADD_ONS = [
  {
    title: 'Sanitary Ware & Bathroom Equipment',
    text: 'WC, shower, taps, boiler, cabinets and all bathroom fixtures',
  },
  {
    title: 'Heating & Ventilation Systems',
    text: 'ASHP, radiators, underfloor heating, MVHR or any HVAC equipment',
  },
  {
    title: 'Fire Safety Systems',
    text: 'Smoke detectors, heat detectors, fire alarm panels and emergency lighting',
  },
  {
    title: 'Foundations',
    text: 'Supply and installation of screw-pile foundations or any concrete foundation system',
  },
  {
    title: 'Mechanical Lifting Equipment',
    text: 'Crane hire, telehandlers, fall-arrest systems and scaffolding',
  },
  {
    title: 'Planning Permission & Regulatory Fees',
    text: 'Submission, architectural fees, engineering approvals and associated documentation',
  },
  {
    title: 'External Utilities & Site Works',
    text: 'Groundworks, external drainage, mains connection for water, electricity or sewage',
  },
];

// Shown when a house has no "what's included" list of its own.
const DEFAULT_INCLUDED = [
  'Complete structural shell with premium insulation',
  'Triple-glazed windows and exterior doors',
  'Mechanical ventilation with heat recovery',
  'Premium fitted kitchen with appliances',
  'Complete bathroom suites',
  'Engineered hardwood flooring throughout',
  'Smart home automation system',
  'Professional installation and commissioning',
];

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
            <h1 className="title-page mb-4 text-gray-900">House Not Found</h1>
            <p className="lead mb-8 text-gray-600">The house you're looking for doesn't exist.</p>
            <Link to="/gallery" className="btn btn-primary">
              Back to Gallery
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

  const specifications = {
    dimensions: {
      'Total Area': `${house.squareFeet} ft² (${house.squareMeters} m²)`,
      'Living Area': `${Math.round(house.squareFeet * 0.85)} ft²`,
      'Bedrooms': house.type === 'BUNGALOWS' ? '3' : '4',
      'Bathrooms': house.type === 'BUNGALOWS' ? '2' : '3',
      'Garage': 'Double garage included',
    },
    construction: {
      'Wall System': 'Insulated timber frame',
      'Insulation': 'Triple-layer thermal barrier',
      'Windows': 'Triple-glazed, argon-filled',
      'Roof': 'Metal standing seam',
      'Foundation': 'Concrete slab or basement',
    },
    energy: {
      'Heating System': 'Heat pump with underfloor heating',
      'Ventilation': 'Mechanical ventilation with heat recovery',
      'Solar Ready': 'Pre-wired for solar panels',
      'Annual Energy Cost': '£400-600',
    },
    features: {
      'Smart Home': 'Integrated automation system',
      'Kitchen': 'Premium fitted kitchen included',
      'Flooring': 'Engineered hardwood throughout',
      'Warranty': '10-year structural warranty',
    },
  };

  const area = (value?: { feet: number; meters: number }) => (value ? `${value.feet} ft² (${value.meters} m²)` : undefined);

  // Structured data for Product schema
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": house.name,
    "description": house.description,
    "image": `https://prefabhomes.uk.com${house.imageUrl}`,
    "brand": {
      "@type": "Brand",
      "name": "Prefab Homes"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://prefabhomes.uk.com/house/${house.slug}`,
      "priceCurrency": "GBP",
      "price": house.price,
      "availability": house.inStock ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      "seller": {
        "@type": "Organization",
        "name": "Prefab Homes"
      }
    },
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Square Feet",
        "value": `${house.squareFeet} ft²`
      },
      {
        "@type": "PropertyValue",
        "name": "Square Meters",
        "value": `${house.squareMeters} m²`
      },
      {
        "@type": "PropertyValue",
        "name": "Category",
        "value": house.category
      },
      {
        "@type": "PropertyValue",
        "name": "Type",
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
        "name": "Home",
        "item": "https://prefabhomes.uk.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Gallery",
        "item": "https://prefabhomes.uk.com/gallery"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": house.name,
        "item": `https://prefabhomes.uk.com/house/${house.slug}`
      }
    ]
  };

  const hasStructuredSpecs = Boolean(house.dimensions || house.construction || house.energyEnvironment || house.features);
  const relatedHouses = houseData.filter((h) => h.category === house.category && h.slug !== house.slug).slice(0, 3);

  return (
    <>
      <SEO
        title={`${house.name} - ${house.category} Prefab Home`}
        description={`${house.name} - ${house.description}. ${house.squareFeet} ft², £${house.price.toLocaleString()}. Prefab home UK, Oxford, London, Oxfordshire.`}
        url={`/house/${house.slug}`}
        image={house.imageUrl}
        type="product"
        keywords={buildKeywords(`${house.name}, ${house.category} prefab home UK, prefabricated house Oxford London, ${house.squareFeet} sq ft, £${house.price}, modular house`)}
        structuredData={[productSchema, breadcrumbSchema]}
      />
      <div className="bg-white">
        <section className="pb-20 pt-28 md:pb-24 md:pt-36">
          <div className="site-container">
            {/* Gallery and summary */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
              {/* Images */}
              <div className="min-w-0">
                <div role="tabpanel" aria-label={`Main image view ${activeImageIndex + 1}`}>
                  <button
                    type="button"
                    onClick={() => openLightbox(activeImageIndex)}
                    className="group relative block w-full overflow-hidden rounded-xl bg-gray-100"
                    aria-label={`Open image ${activeImageIndex + 1} of ${houseImages.length} full screen`}
                  >
                    <img
                      src={houseImages[activeImageIndex]} style={{ objectPosition: focalFor(houseImages[activeImageIndex]) }}
                      alt={`${house.name} - Main view ${activeImageIndex + 1} of ${houseImages.length}`}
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
                      aria-label="House image gallery"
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
                          aria-label={`View image ${index + 1} of ${houseImages.length} for ${house.name}`}
                          tabIndex={activeImageIndex === index ? 0 : -1}
                        >
                          <img
                            src={image} style={{ objectPosition: focalFor(image) }}
                            alt={`${house.name} view ${index + 1}`}
                            className={cn('h-full w-full', isDrawing(index) ? 'bg-white object-contain' : 'object-cover')}
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>

                    {/* Previous / next */}
                    <div className="hidden shrink-0 items-center gap-3 sm:flex">
                      <button type="button" onClick={goToPrevGalleryImage} aria-label="Previous image" className={ARROW_BTN}>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <span className="tabular min-w-[3.5rem] text-center text-sm text-gray-600">
                        {activeImageIndex + 1} / {houseImages.length}
                      </span>
                      <button type="button" onClick={goToNextGalleryImage} aria-label="Next image" className={ARROW_BTN}>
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
                    <button type="button" onClick={goToPrevGalleryImage} aria-label="Previous image" className={ARROW_BTN}>
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <span className="tabular min-w-[3.5rem] text-center text-sm text-gray-600">
                      {activeImageIndex + 1} / {houseImages.length}
                    </span>
                    <button type="button" onClick={goToNextGalleryImage} aria-label="Next image" className={ARROW_BTN}>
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
                      <dt className="text-sm text-gray-600">Total Living Area</dt>
                      <dd className="tabular mt-1 text-2xl font-semibold tracking-tight text-gray-900">
                        {house.livingArea ? `${house.livingArea.feet} ft²` : `${house.squareFeet} ft²`}
                      </dd>
                    </div>
                    <div className="border-l border-gray-200 py-5 pl-5">
                      <dt className="text-sm text-gray-600">Price</dt>
                      <dd className="tabular mt-1 text-2xl font-semibold tracking-tight text-gray-900">£{house.price.toLocaleString()}</dd>
                    </div>
                  </dl>

                  {/* Key features */}
                  {house.keyFeatures && house.keyFeatures.length > 0 && (
                    <div>
                      <h2 className="title-card mb-1 text-gray-900">Key Features</h2>
                      <MarkedList items={house.keyFeatures} divided />
                    </div>
                  )}

                  <AnimatedButton variant="yellowOnWhite" size="lg" className="w-full" onClick={() => requestQuote()}>
                    Request Quote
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
                  aria-label={`${house.name} details`}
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
                      <h3 className="title-card mb-5 text-xl text-gray-900">About {house.name}</h3>
                      {house.about ? (
                        <div className="space-y-4 text-gray-700">
                          {house.about.split('\n').filter((paragraph) => paragraph.trim()).map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4 text-gray-700">
                          <p>
                            The {house.name} represents the pinnacle of modern prefab home design, combining
                            exceptional energy efficiency with contemporary aesthetics. This {house.type.toLowerCase()}{' '}
                            design maximizes living space while maintaining the highest standards of construction quality.
                          </p>
                          <p>
                            Built to Passive House standards, this home delivers unparalleled energy performance,
                            reducing heating costs by up to 90% compared to conventional homes. The integrated
                            smart home system provides complete control over lighting, climate, and security.
                          </p>
                          <p>
                            With factory precision construction and on-site assembly in just 3-5 days, you can
                            move into your dream home faster than ever before, without compromising on quality or performance.
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="title-card mb-5 text-xl text-gray-900">What's Included</h3>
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
                            <h3 className="title-card text-xl text-gray-900">What's Not Included</h3>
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
                      <SpecGroup title="Dimensions">
                        <dl>
                          <SpecRow label="Total Area" value={area(house.dimensions.totalArea)} />
                          <SpecRow label="Living Area" value={area(house.dimensions.livingArea)} />
                          <SpecRow label="Covered Terrace" value={area(house.dimensions.coveredTerrace)} />
                          <SpecRow label="Bedrooms" value={house.dimensions.bedrooms} />
                          <SpecRow label="Bathrooms" value={house.dimensions.bathrooms ? String(house.dimensions.bathrooms) : undefined} />
                          <SpecRow label="Overall Size" value={house.dimensions.overallSize} />
                          <SpecRow label="Walk-in Wardrobes" value={house.dimensions.walkInWardrobes} />
                        </dl>
                      </SpecGroup>
                    )}
                    {house.construction && (
                      <SpecGroup title="Construction">
                        <dl>
                          <SpecRow label="Wall System" value={house.construction.wallSystem} />
                          <SpecRow label="Insulation" value={house.construction.insulation} />
                          <SpecRow label="Windows" value={house.construction.windows} />
                          <SpecRow label="Roof" value={house.construction.roof} />
                          <SpecRow label="Foundation" value={house.construction.foundation} />
                        </dl>
                      </SpecGroup>
                    )}
                    {house.energyEnvironment && house.energyEnvironment.length > 0 && (
                      <SpecGroup title="Energy & Environment">
                        <MarkedList items={house.energyEnvironment} divided />
                      </SpecGroup>
                    )}
                    {house.features && house.features.length > 0 && (
                      <SpecGroup title="Features">
                        <MarkedList items={house.features} divided />
                      </SpecGroup>
                    )}
                    {/* Generic specification for houses without their own data */}
                    {!hasStructuredSpecs &&
                      Object.entries(specifications).map(([category, specs]) => (
                        <SpecGroup key={category} title={category === 'energy' ? 'Energy & Environment' : category.charAt(0).toUpperCase() + category.slice(1)}>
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
                              {house.floorPlans && house.floorPlans.length > 1 ? `Version ${index + 1}` : 'Floor Plan'}
                            </figcaption>
                            <button
                              type="button"
                              onClick={() => openLightbox(photoCount + index)}
                              className="block w-full overflow-hidden rounded-xl border border-gray-200 bg-white p-3 sm:p-6"
                              aria-label={`Open ${house.name} floor plan ${index + 1} full screen`}
                            >
                              <img src={floorPlan} alt={`${house.name} Floor Plan ${index + 1}`} className="block h-auto w-full object-contain" loading="lazy" />
                            </button>
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-gray-200 p-8 sm:p-12">
                        <h3 className="title-card mb-3 text-xl text-gray-900">Floor Plan Coming Soon</h3>
                        <p className="mb-6 max-w-prose text-gray-700">
                          Detailed architectural drawings and 3D floor plans are being prepared for this model.
                        </p>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => openRequestModal({ requestType: 'floor_plan', sourceSlug: house.slug, context: 'Floor Plan' })}
                        >
                          Request Floor Plan
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'customization' && (
                  <div>
                    <h3 className="title-card mb-6 text-xl text-gray-900">Available Add-Ons</h3>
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
                            Request Quote
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-10">
                      <AnimatedButton asLink={true} href="/contact" variant="yellowOnWhite">
                        Schedule Consultation
                      </AnimatedButton>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Related houses */}
            {relatedHouses.length > 0 && (
              <div className="mt-20 border-t border-gray-200 pt-16 md:mt-24 md:pt-20">
                <SectionHeading title="Similar Designs" />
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
            alt: `${house.name} - Full screen view ${index + 1} of ${houseImages.length}`,
          }))}
          index={lightboxImageIndex}
          onIndexChange={setLightboxImageIndex}
          onClose={() => setLightboxOpen(false)}
          loop
          label={`${house.name} images`}
        />
      )}
    </>
  );
};

export default HouseDetailPage;
