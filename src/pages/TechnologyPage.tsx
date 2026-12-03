import React from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';
import CtaBand from '../components/CtaBand';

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
        title="Technology & Innovation"
        description="Prefab home technology: energy efficient design, CNC manufacturing, SIP construction, smart home integration. UK prefab builder. Oxford, London, nationwide."
        url="/technology"
        keywords={buildKeywords('prefab home technology UK, SIP construction, energy efficient prefab, CNC manufactured homes, smart prefab homes Oxford London, sustainable materials')}
      />
      <div>
        <PageHero
          eyebrow="Technology"
          title="Built for Performance"
          lead="Advanced systems and precision engineering that deliver exceptional quality, efficiency, and comfort."
        />

        {/* Main Content */}
        <section className="bg-white">
          <div className="site-container section">
            {/* Energy Efficiency */}
            <Topic
              eyebrow="Energy efficiency"
              title="Highly Energy Efficient Performance"
              intro="Our homes achieve the highest energy ratings through superior insulation, triple-glazed windows, and integrated renewable energy systems. Annual heating costs are typically under £600."
            >
              <Figures
                items={[
                  { value: '90%', label: 'Energy Savings' },
                  { value: 'Solar Ready', label: 'Pre-wired Integration' },
                ]}
              />
            </Topic>

            {/* Manufacturing */}
            <Topic
              eyebrow="Manufacturing"
              title="Precision Engineering"
              intro="Every component is manufactured in our controlled factory environment using advanced CNC machinery and automated systems. This ensures consistent quality, reduced waste, and faster assembly."
            >
              <MarkedList
                items={[
                  'CNC precision cutting for perfect fit and structural integrity',
                  'Automated assembly systems for consistent quality',
                  'Quality control at every stage of production',
                  'Reduced construction waste by up to 50%',
                ]}
              />
            </Topic>

            {/* Smart Systems */}
            <Topic
              eyebrow="Smart systems"
              title="Integrated Technology"
              intro="Every home includes pre-wired infrastructure for smart home automation, allowing complete control of lighting, climate, security, and energy management through your phone or voice assistant."
            >
              <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card text-gray-900">Home Automation</h3>
                  <p className="mt-2 text-gray-700">
                    Control lighting, climate, and appliances from anywhere. Compatible with Alexa, Google Home, and Apple HomeKit.
                  </p>
                </div>
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card text-gray-900">Security & Monitoring</h3>
                  <p className="mt-2 text-gray-700">
                    Integrated smart locks, cameras, and sensors provide comprehensive security and peace of mind.
                  </p>
                </div>
              </div>
            </Topic>

            {/* Materials */}
            <Topic
              eyebrow="Materials"
              title="Sustainable Construction"
              intro="We use responsibly sourced materials and eco-friendly construction methods. Our homes are built to last with minimal environmental impact."
            >
              <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card mb-4 text-gray-900">Structural Components</h3>
                  <MarkedList
                    items={[
                      'Engineered timber frames',
                      'Structural insulated panels (SIPs)',
                      'Recycled steel components',
                      'Low-carbon concrete alternatives',
                    ]}
                  />
                </div>
                <div className="border-t border-gray-900 pt-5">
                  <h3 className="title-card mb-4 text-gray-900">Finishes & Insulation</h3>
                  <MarkedList
                    items={[
                      'Natural and recycled insulation materials',
                      'Sustainable timber cladding',
                      'Low-VOC paints and finishes',
                      'Energy-efficient triple-glazed windows',
                    ]}
                  />
                </div>
              </div>
            </Topic>

            {/* Assembly */}
            <Topic
              eyebrow="Assembly"
              title="Rapid Installation"
              intro="Our modular design enables on-site assembly in just 3-5 days. This minimizes disruption, reduces construction time by up to 70%, and ensures consistent quality regardless of weather conditions."
            >
              <Figures
                items={[
                  { value: '6–8', label: 'Weeks Manufacturing' },
                  { value: '3–5', label: 'Days On-Site Assembly' },
                  { value: '10–12', label: 'Weeks Total Timeline' },
                ]}
              />
            </Topic>
          </div>
        </section>

        <CtaBand
          title="Experience the Difference"
          text="See how our technology and engineering create homes that are more efficient, faster to build, and built to last."
          primary={{ label: 'Schedule Consultation', href: '/contact' }}
          secondary={{ label: 'View Designs', href: '/designs' }}
        />
      </div>
    </>
  );
};

export default TechnologyPage;
