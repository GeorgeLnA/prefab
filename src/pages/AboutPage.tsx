import React from 'react';
import { focalFor } from '../data/focal';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { houseRanges, modularRange, formatGBP } from '../data/ranges';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import { AnimatedButton } from '../components/ui/animated-button';

const principles = [
  {
    title: 'Precision in the factory',
    text: 'Every component is made in a controlled factory environment using CNC machinery, with quality control at every stage of production.',
  },
  {
    title: 'Built for low energy use',
    text: 'SIP construction, high levels of insulation and triple-glazed windows keep heat in. Homes are pre-wired for solar panels.',
  },
  {
    title: 'Assembled in days',
    text: 'Components arrive ready to fit, so on-site assembly typically takes 3-5 days and causes little disruption.',
  },
  {
    title: 'Supported after handover',
    text: 'Each home comes with a 10-year structural warranty and after-sales support from our team.',
  },
];

const steps = [
  {
    title: 'Initial consultation',
    text: 'We discuss your vision, requirements and timeline.',
  },
  {
    title: 'Design and quote',
    text: 'You receive a design proposal with detailed pricing. Our architects and designers can adapt an existing model or create a custom design.',
  },
  {
    title: 'Manufacturing',
    text: 'Your home is manufactured in the factory, typically over 6-8 weeks, while the site is prepared.',
  },
  {
    title: 'On-site assembly',
    text: 'The home is assembled on your site, typically in 3-5 days.',
  },
];

const figures = [
  { value: '150+', label: 'Homes Delivered' },
  { value: '10', label: 'Years Experience' },
  { value: '98%', label: 'Client Satisfaction' },
];

const ranges = [...houseRanges, modularRange];

const AboutPage: React.FC = () => {
  return (
    <>
      <SEO
        title="About Prefab Homes"
        description="About Prefab Homes UK: innovative prefab technology, sustainable construction, Oxford and nationwide. Building the future of housing with exceptional quality."
        url="/about"
        keywords={buildKeywords('about prefab homes UK, prefabricated house builder Oxford London, sustainable construction, innovative prefab technology, Prefab Homes company')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="About Prefab Homes"
          title="Building the Future of Housing"
          lead="We design and build high-performance prefab homes. Each one is made with precision in the factory, assembled on your site in days, and built to use very little energy."
        />

        {/* What we do */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">What we do</p>
                <h2 className="title-section text-gray-900">Homes engineered for efficiency</h2>
              </div>
              <div className="max-w-prose space-y-5 text-gray-700">
                <p className="lead text-gray-900">
                  Prefab Homes designs, manufactures and assembles prefabricated homes for clients in Oxford,
                  London and across the UK.
                </p>
                <p>
                  Every home starts in a controlled factory environment, where components are cut with CNC
                  machinery and checked at each stage of production. We build with structural insulated panels
                  (SIPs) and engineered timber frames, finished with triple-glazed windows and sustainable timber
                  cladding.
                </p>
                <p>
                  Because the parts arrive on site ready to fit, assembly takes days. The work is less exposed to
                  the weather, creates less waste, and the finished home is highly energy efficient and comfortable
                  all year round.
                </p>
              </div>
            </div>

            <div className="mt-14 aspect-[16/9] overflow-hidden rounded-xl bg-gray-100 md:mt-20 md:aspect-[21/9]">
              <img
                src="/NORDY/NORDY 35_1.2F 4K.jpg" style={{ objectPosition: focalFor('/NORDY/NORDY 35_1.2F 4K.jpg') }}
                alt="Nordy 35 prefab home exterior"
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
                <p className="eyebrow mb-3">How we build</p>
                <h2 className="title-section text-gray-900">What every home has in common</h2>
              </div>
              <dl className="border-b border-gray-200">
                {principles.map((item) => (
                  <div key={item.title} className="border-t border-gray-200 py-6 md:py-7">
                    <dt className="title-card text-gray-900">{item.title}</dt>
                    <dd className="mt-1.5 max-w-prose text-gray-600">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Ranges */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container section">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-14">
              <SectionHeading
                eyebrow="Our homes"
                title="Four ranges to choose from"
                lead="Choose a ready-designed model or use the modular system to plan your own."
                className="!mb-0"
              />
              <Link to="/designs" className="link-arrow">
                Browse all designs
              </Link>
            </div>
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {ranges.map((range) => (
                <li key={range.name} className="min-w-0">
                  <Link to={range.path} className="group block">
                    <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={range.image} style={{ objectPosition: focalFor(range.image) }}
                        alt={`${range.name} prefab home exterior view`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-gray-300 pb-4">
                      <h3 className="text-2xl font-light tracking-tight text-gray-900">{range.name}</h3>
                      {range.from !== null && (
                        <span className="tabular whitespace-nowrap text-[0.9375rem] font-semibold text-gray-900">
                          From {formatGBP(range.from)}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-gray-600">{range.description}</p>
                    <span className="link-arrow mt-4 text-[0.9375rem]">View models</span>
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
              eyebrow="How it works"
              title="From first call to finished home"
              lead="The total timeline from order to move-in is usually 10-12 weeks, depending on site preparation and customization."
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
                Schedule Consultation
              </AnimatedButton>
              <Link to="/designs" className="btn btn-outline-light">
                View Designs
              </Link>
            </div>
          </div>
        </section>

        {/* Figures */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <h2 className="title-section text-gray-900">Our Impact</h2>
                <p className="lead mt-4 text-gray-600">
                  Numbers that reflect our commitment to quality and innovation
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
