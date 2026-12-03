import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { AnimatedButton } from '../components/ui/animated-button';
import PageHero from '../components/PageHero';

const nextSteps = [
  { title: 'Initial Consultation', text: "We'll discuss your vision, requirements, and timeline" },
  { title: 'Design & Quote', text: 'Custom design proposal with detailed pricing' },
  { title: 'Project Start', text: 'Begin manufacturing and site preparation' },
];

const ThanksPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Thank You"
        description="Thank you for getting in touch with Prefab Homes. We've received your message and will get back to you soon."
        url="/thanks"
        keywords={buildKeywords('thank you prefab homes, enquiry received', { includeServices: true })}
      />
      <div>
        <PageHero
          eyebrow="Thank you"
          title={<>We&apos;ve Received Your Message</>}
          lead="Our team will get back to you within 24 hours. In the meantime, feel free to explore our designs or contact us if you have any urgent questions."
        >
          <AnimatedButton asLink={true} href="/designs" variant="yellow" size="lg">
            Explore Our Designs
          </AnimatedButton>
        </PageHero>

        <section className="bg-white">
          <div className="site-container section">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div>
                <p className="eyebrow mb-3">What happens next</p>
                <h2 className="title-section text-gray-900">Thanks for your interest in Prefab Homes</h2>
                <p className="mt-4 text-gray-600">We&apos;ll be in touch soon.</p>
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
                  Need to add something?{' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                  >
                    Contact us again
                  </Link>{' '}
                  or go{' '}
                  <Link
                    to="/"
                    className="font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                  >
                    back to home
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
