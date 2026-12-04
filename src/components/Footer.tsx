import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedButton } from './ui/animated-button';
import { SITE_EMAIL, SITE_EMAIL_MAILTO, SITE_PHONE_DISPLAY, SITE_PHONE_TEL } from '../lib/utils';

const EXPLORE = [
  { label: 'Головна', to: '/' },
  { label: 'Проєкти', to: '/designs' },
  { label: 'Технології', to: '/technology' },
  { label: 'Галерея', to: '/gallery' },
  { label: 'Про нас', to: '/about' },
  { label: 'Блог', to: '/blog' },
];

const HOUSE_TYPES = [
  { label: 'Nordy', to: '/skandy-nordy' },
  { label: 'Skandy', to: '/skandy' },
  { label: 'Modern', to: '/modern' },
  { label: 'Smart', to: '/smart' },
  { label: 'Bungalow', to: '/bungalow' },
  { label: 'Модульні будинки', to: '/modular' },
];

const LEGAL = [
  { label: 'Політика конфіденційності', to: '/privacy-policy' },
  { label: 'Умови користування', to: '/terms-of-service' },
  { label: 'Запитання та відповіді', to: '/faq' },
  { label: 'Адмін', to: '/admin' },
];

const linkClass = 'text-[0.9375rem] text-white/75 transition-colors duration-200 hover:text-white';

const Footer: React.FC = () => {
  return (
    <footer className="on-dark bg-gray-900 text-white" role="contentinfo">
      <div className="site-container">
        <div className="grid gap-12 py-16 md:py-20 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
          {/* Company */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label="Prefab Homes — на головну">
              <img src="/sharp_logo_high_res.png" alt="" className="h-10 w-10 rounded-sm" width={40} height={40} loading="lazy" />
              <span className="text-base font-medium tracking-[0.06em] text-white">PREFAB HOMES</span>
            </Link>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-white/75">
              Модульні та каркасні будинки Prefab Homes: точне виробництво, енергоефективність і швидкий монтаж в Україні.
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Навігація у футері">
            <h2 className="eyebrow mb-5 text-primary">Навігація</h2>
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
          <nav aria-label="Серії будинків">
            <h2 className="eyebrow mb-5 text-primary">Серії будинків</h2>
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
            <h2 className="eyebrow mb-5 text-primary">Контакти</h2>
            <ul className="space-y-3">
              <li>
                <a href={SITE_PHONE_TEL} className="tabular text-lg font-semibold text-white transition-colors duration-200 hover:text-primary">
                  {SITE_PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={SITE_EMAIL_MAILTO} className={linkClass}>
                  {SITE_EMAIL}
                </a>
              </li>
              <li className="tabular pt-1 text-[0.9375rem] leading-relaxed text-white/75">
                Пн–Пт: 8:00–17:00
                <br />
                Сб: 10:00–16:00
              </li>
            </ul>
            <AnimatedButton asLink href="/contact" variant="yellow" className="mt-6 w-full sm:w-auto lg:w-full">
              Записатися на консультацію
            </AnimatedButton>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} Prefab Homes. Усі права захищені.</p>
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
