import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedButton } from '../components/ui/animated-button';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';

const linkGroups = [
  {
    title: 'Popular Pages',
    links: [
      { label: 'Designs', to: '/designs' },
      { label: 'Technology', to: '/technology' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'House Types',
    links: [
      { label: 'Nordy', to: '/skandy-nordy' },
      { label: 'Skandy', to: '/skandy' },
      { label: 'Modern', to: '/modern' },
      { label: 'Modular Home', to: '/modular' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', to: '/blog' },
      { label: 'FAQ', to: '/faq' },
      { label: 'About', to: '/about' },
    ],
  },
];

const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEO
        title="404 - Page Not Found"
        description="The page you're looking for doesn't exist. Return to our homepage to explore our prefab homes."
        noindex={true}
      />
      <div>
        <PageHero
          eyebrow="Error 404"
          title="Page Not Found"
          lead="The page you're looking for doesn't exist or has been moved. Let's get you back on track."
        >
          <AnimatedButton asLink={true} href="/" variant="yellow" size="lg">
            Go to Homepage
          </AnimatedButton>
        </PageHero>

        <section className="bg-white">
          <div className="site-container section">
            <p className="eyebrow mb-8">Or try one of these</p>
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-3">
              {linkGroups.map((group) => (
                <div key={group.title} className="border-t border-gray-900 pt-5">
                  <h2 className="title-card text-gray-900">{group.title}</h2>
                  <ul className="mt-4 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.to}>
                        <Link to={link.to} className="link-arrow font-medium text-gray-700 transition-colors hover:text-gray-900">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default NotFoundPage;
