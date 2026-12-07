import React from 'react';
import HomeSmoothScroll from '../components/ui/home-smooth-scroll';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';

const HomePage: React.FC = () => {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "PREFAB HOMES UK",
    "url": "https://prefabhomes.uk.com",
    "logo": "https://prefabhomes.uk.com/sharp_logo_high_res.png",
    "description": "High-performance prefab homes engineered for efficiency. Highly energy efficient design, rapid 3-5 day assembly, and sustainable construction.",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+44 1865 900578",
      "contactType": "Customer Service",
      "email": "prefabhomes.uk@gmail.com",
      "areaServed": "GB",
      "availableLanguage": "English"
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "GB"
    },
    "sameAs": [
      "https://www.facebook.com/prefabhomes",
      "https://www.instagram.com/prefabhomes",
      "https://twitter.com/prefabhomes"
    ]
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "PREFAB HOMES UK",
    "url": "https://prefabhomes.uk.com",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://prefabhomes.uk.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <SEO
        title="Prefab Homes | High-Performance, Energy Efficient, Built in Days"
        description="Premium prefab and prefabricated homes in Oxford, UK and nationwide. Highly energy efficient, rapid 3-5 day assembly, sustainable construction. London, Oxfordshire, Thames Valley delivery."
        url="/"
        keywords={buildKeywords('prefab homes Oxford, prefabricated houses London, modular homes UK, energy efficient homes, sustainable construction, 7 day house, turnkey prefab', { includeServices: true })}
        structuredData={[organizationSchema, websiteSchema]}
      />
      <HomeSmoothScroll />
    </>
  );
};

export default HomePage;