import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedButton } from './ui/animated-button';

const EXPLORE = [
  { label: 'Home', to: '/' },
  { label: 'Designs', to: '/designs' },
  { label: 'Technology', to: '/technology' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About Us', to: '/about' },
  { label: 'Blog', to: '/blog' },
];

const HOUSE_TYPES = [
  { label: 'Nordy', to: '/skandy-nordy' },
  { label: 'Skandy', to: '/skandy' },
  { label: 'Modern', to: '/modern' },
  { label: 'Smart', to: '/smart' },
  { label: 'Bungalow', to: '/bungalow' },
  { label: 'Modular Home', to: '/modular' },
];

const LEGAL = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms of Service', to: '/terms-of-service' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Admin', to: '/admin' },
];

const linkClass = 'text-[0.9375rem] text-white/75 transition-colors duration-200 hover:text-white';

const Footer: React.FC = () => {
  return (
    <footer className="on-dark bg-gray-900 text-white" role="contentinfo">
      <div className="site-container">
        <div className="grid gap-12 py-16 md:py-20 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
          {/* Company */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label="Prefab Homes, go to homepage">
              <img src="/sharp_logo_high_res.png" alt="" className="h-10 w-10 rounded-sm" width={40} height={40} loading="lazy" />
              <span className="text-base font-medium tracking-[0.06em] text-white">PREFAB HOMES</span>
            </Link>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-white/75">
              High-performance prefab homes with precision craftsmanship. Engineered for efficiency, built in days.
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Footer: explore">
            <h2 className="eyebrow mb-5 text-primary">Explore</h2>
            <ul className="space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* House types */}
          <nav aria-label="Footer: house types">
            <h2 className="eyebrow mb-5 text-primary">House Types</h2>
            <ul className="space-y-3">
              {HOUSE_TYPES.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="eyebrow mb-5 text-primary">Contact</h2>
            <ul className="space-y-3">
              <li>
                <a href="tel:+447495788669" className="tabular text-lg font-semibold text-white transition-colors duration-200 hover:text-primary">
                  +44 7495788669
                </a>
              </li>
              <li>
                <a href="mailto:prefabhomes.uk@gmail.com" className={linkClass}>
                  prefabhomes.uk@gmail.com
                </a>
              </li>
              <li className="tabular pt-1 text-[0.9375rem] leading-relaxed text-white/75">
                Mon-Fri: 8:00-17:00
                <br />
                Sat: 10:00-16:00
              </li>
            </ul>
            <AnimatedButton asLink href="/contact" variant="yellow" className="mt-6 w-full sm:w-auto lg:w-full">
              Schedule Consultation
            </AnimatedButton>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>&copy; {new Date().getFullYear()} Prefab Homes Ltd. All rights reserved.</p>
            <p className="text-xs text-white/50">
              Registered in England and Wales, company number 14406392. Registered office: 5 Williams Road,
              Upper Heyford, Bicester OX25 5AX.
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors duration-200 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
