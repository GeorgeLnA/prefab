import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatedButton } from './ui/animated-button';
import { houseRanges, modularRange, formatPrice } from '../data/ranges';
import { focalFor } from '../data/focal';

const NAV_LINKS = [
  { label: 'Проєкти', to: '/designs' },
  { label: 'Технології', to: '/technology' },
  { label: 'Галерея', to: '/gallery' },
  { label: 'Блог', to: '/blog' },
  { label: 'Контакти', to: '/contact' },
];

const RANGE_PATHS = ['/skandy-nordy', '/skandy', '/modern', '/modular', '/modern-b', '/smart', '/bungalow', '/lounge'];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative py-2 text-[0.9375rem] font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:bg-primary after:transition-transform after:duration-300 after:ease-out-quint ${
    isActive ? 'text-gray-900 after:scale-x-100' : 'text-gray-600 after:scale-x-0 hover:text-gray-900 hover:after:scale-x-100'
  }`;

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rangesOpen, setRangesOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const closeTimer = useRef<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const allRanges = [...houseRanges, modularRange];
  const onRangePage = RANGE_PATHS.some((path) => location.pathname.startsWith(path));

  // Close menus on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setRangesOpen(false);
  }, [location.pathname]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 120 && y > lastScrollY.current);
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes whichever menu is open
  useEffect(() => {
    if (!rangesOpen && !mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRangesOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rangesOpen, mobileMenuOpen]);

  // A tap or click outside the bar closes the house types panel
  useEffect(() => {
    if (!rangesOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setRangesOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [rangesOpen]);

  const openRanges = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setRangesOpen(true);
  };

  // A short delay so the pointer can travel from the trigger to the panel
  const closeRangesSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setRangesOpen(false), 140);
  };

  const handleLogoClick = (event: React.MouseEvent) => {
    event.preventDefault();
    if (location.pathname !== '/') navigate('/');
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-3 transition-transform duration-300 ease-out-quint ${
          hidden && !rangesOpen ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="site-container">
          <nav
            ref={navRef}
            className="relative rounded-2xl bg-white shadow-lg"
            aria-label="Головне меню"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setRangesOpen(false);
            }}
          >
            <div className="flex h-16 items-center justify-between gap-6 pl-4 pr-3 sm:pl-5">
              {/* Logo */}
              <Link
                to="/"
                onClick={handleLogoClick}
                className="flex shrink-0 items-center gap-3"
                aria-label="Prefab Homes — на головну"
              >
                <img src="/sharp_logo_high_res.png" alt="" className="h-9 w-9 rounded-sm" width={36} height={36} />
                <span className="flex flex-col leading-none">
                  <span className="text-[0.9375rem] font-medium tracking-[0.06em] text-gray-900">PREFAB HOMES</span>
                  <span className="mt-1 hidden text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-gray-500 sm:block lg:hidden xl:block">
                    Інженерія та ефективність
                  </span>
                </span>
              </Link>

              {/* Desktop navigation */}
              <ul className="hidden items-center gap-6 lg:flex xl:gap-9">
                <li onMouseEnter={openRanges} onMouseLeave={closeRangesSoon}>
                  <button
                    type="button"
                    onClick={openRanges}
                    aria-expanded={rangesOpen}
                    aria-controls="house-types-menu"
                    className={`${navLinkClass({ isActive: onRangePage || rangesOpen })} inline-flex items-center gap-1.5 whitespace-nowrap`}
                  >
                    Типи будинків
                    <svg
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${rangesOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </li>
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <NavLink to={link.to} className={navLinkClass}>
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2">
                <AnimatedButton asLink href="/contact" variant="primary" size="sm" className="hidden sm:inline-flex">
                  <span className="hidden xl:inline">Записатися на консультацію</span>
                  <span className="xl:hidden">Консультація</span>
                </AnimatedButton>

                {/* Mobile menu button */}
                <button
                  type="button"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100 lg:hidden"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Відкрити меню"
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-menu"
                >
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                    <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* House types panel */}
            <div
              id="house-types-menu"
              onMouseEnter={openRanges}
              onMouseLeave={closeRangesSoon}
              className={`absolute inset-x-0 top-full hidden pt-2 transition-all duration-200 ease-out-quint lg:block ${
                rangesOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
              }`}
            >
              <div className="rounded-2xl bg-white p-5 shadow-2xl">
                <ul className="grid grid-cols-4 gap-5">
                  {allRanges.map((range) => (
                    <li key={range.name}>
                      <Link to={range.path} className="group block" tabIndex={rangesOpen ? 0 : -1}>
                        <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                          <img
                            src={range.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.04]"
                            style={{ objectPosition: focalFor(range.image) }}
                          />
                        </div>
                        <div className="mt-3 flex items-baseline justify-between gap-3">
                          <span className="text-base font-semibold text-gray-900">{range.name}</span>
                          {range.from !== null && (
                            <span className="tabular text-sm text-gray-500">Від {formatPrice(range.from)}</span>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
                  <p className="text-sm text-gray-600">
                    Не знаєте, яка серія підійде?{' '}
                    <Link
                      to="/contact"
                      className="underline decoration-gray-400 underline-offset-4 transition-colors hover:text-gray-900 hover:decoration-gray-900"
                      tabIndex={rangesOpen ? 0 : -1}
                    >
                      Допоможемо обрати
                    </Link>
                  </p>
                  <Link to="/designs" className="link-arrow text-sm" tabIndex={rangesOpen ? 0 : -1}>
                    Усі проєкти
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[100] transition-[visibility] duration-0 lg:hidden ${
          mobileMenuOpen ? 'pointer-events-auto visible delay-0' : 'pointer-events-none invisible delay-300'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Меню"
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className={`absolute inset-0 bg-gray-950/50 transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white transition-transform duration-300 ease-out-quint ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-[4.75rem] shrink-0 items-center justify-between border-b border-gray-200 px-5">
            <span className="text-[0.9375rem] font-medium tracking-[0.06em] text-gray-900">PREFAB HOMES</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100"
              aria-label="Закрити меню"
              tabIndex={mobileMenuOpen ? 0 : -1}
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
            <p className="eyebrow mb-3">Типи будинків</p>
            <ul className="grid grid-cols-2 gap-3">
              {allRanges.map((range) => (
                <li key={range.name}>
                  <Link to={range.path} className="block" tabIndex={mobileMenuOpen ? 0 : -1}>
                    <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={range.image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                        style={{ objectPosition: focalFor(range.image) }}
                      />
                    </div>
                    <span className="mt-2 block text-base font-semibold text-gray-900">{range.name}</span>
                    {range.from !== null && <span className="tabular block text-sm text-gray-500">Від {formatPrice(range.from)}</span>}
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="mt-8 border-t border-gray-200">
              {[{ label: 'Головна', to: '/' }, ...NAV_LINKS, { label: 'Про нас', to: '/about' }, { label: 'Запитання та відповіді', to: '/faq' }].map((link) => (
                <li key={link.to} className="border-b border-gray-200">
                  <Link
                    to={link.to}
                    className="flex items-center justify-between py-4 text-lg font-medium text-gray-900"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                  >
                    {link.label}
                    <span aria-hidden="true" className="text-gray-400">
                      &rarr;
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="shrink-0 border-t border-gray-200 p-5">
            <AnimatedButton asLink href="/contact" variant="primary" size="lg" className="w-full">
              Записатися на консультацію
            </AnimatedButton>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
