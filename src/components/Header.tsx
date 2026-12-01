import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  Plus,
  Minus,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  VISA_SERVICES,
  getServicesByCategory,
  type VisaService,
} from '../data/services';
import { COMPANY_INFO } from '../data/brand';
import { ALL_SERVICE_IMAGE_URLS } from '../data/serviceImages';
import { BrandLogo } from './BrandLogo';

const DARK_HERO_ROUTES = new Set<string>([
  '/',
  '/services/srrv-retirement-visa',
  '/services/13a-marriage-visa',
  '/services/9g-working-visa',
  '/services/9a-tourist-visa-extension',
  '/services/motion-for-reconsideration',
  '/services/visa-downgrade',
  '/services/ecc',
]);

export function Header() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(
    'residency'
  );
  const [featuredService, setFeaturedService] = useState<VisaService>(
    VISA_SERVICES[0]
  );

  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const isMegaOpenRef = useRef<boolean>(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const hasDarkHero = DARK_HERO_ROUTES.has(location.pathname);
  const isLightModeHeader = scrolled || megaOpen || !hasDarkHero;

  const setMegaState = (next: boolean) => {
    isMegaOpenRef.current = next;
    setMegaOpen(next);
  };

  useEffect(() => {
    const preloaded = ALL_SERVICE_IMAGE_URLS.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaState(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaState(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const openMega = (viaHover = false) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!isMegaOpenRef.current && viaHover) {
      hoverOpenedAtRef.current = Date.now();
    }
    setMegaState(true);
  };

  const handleServicesClick = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const msSinceHoverOpen = Date.now() - hoverOpenedAtRef.current;
    if (isMegaOpenRef.current && msSinceHoverOpen < 500) {
      return;
    }
    setMegaState(!isMegaOpenRef.current);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMegaState(false);
    }, 170);
  };

  const navLinkClass = (active: boolean) =>
    `editorial-link text-[0.875rem] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
      isLightModeHeader
        ? active
          ? 'text-[#101C34]'
          : 'text-[#101C34]/75 hover:text-[#101C34]'
        : active
        ? 'text-white'
        : 'text-white/80 hover:text-white'
    }`;

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={scheduleCloseMega}
        className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,padding,backdrop-filter] duration-300 ease-out ${
          isLightModeHeader
            ? 'bg-[#F6F5F0]/95 backdrop-blur-md border-b border-[#101C34]/10 py-3'
            : 'bg-transparent border-b border-white/10 py-4'
        }`}
      >
        <div className="editorial-container flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Official Expath Philippines Logo */}
          <Link
            to="/"
            aria-label="Expath Philippine Visa Consultancy — Home"
            className="whitespace-nowrap shrink-0"
          >
            <BrandLogo
              variant={isLightModeHeader ? 'dark' : 'light'}
              size="header"
            />
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            <Link
              to="/"
              data-active={location.pathname === '/'}
              className={navLinkClass(location.pathname === '/')}
            >
              Home
            </Link>

            <div
              className="relative"
              onMouseEnter={() => openMega(true)}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="services-mega-menu"
                onClick={handleServicesClick}
                className={`inline-flex items-center gap-1.5 text-[0.875rem] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
                  isLightModeHeader
                    ? location.pathname.startsWith('/services') || megaOpen
                      ? 'text-[#101C34]'
                      : 'text-[#101C34]/75 hover:text-[#101C34]'
                    : location.pathname.startsWith('/services')
                    ? 'text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <Link
              to="/visa-finder"
              data-active={location.pathname === '/visa-finder'}
              className={navLinkClass(location.pathname === '/visa-finder')}
            >
              Visa Finder
            </Link>

            <Link
              to="/about"
              data-active={location.pathname === '/about'}
              className={navLinkClass(location.pathname === '/about')}
            >
              About Us
            </Link>

            <Link
              to="/faq"
              data-active={location.pathname === '/faq'}
              className={navLinkClass(location.pathname === '/faq')}
            >
              FAQs
            </Link>

            <Link
              to="/contact"
              data-active={location.pathname === '/contact'}
              className={navLinkClass(location.pathname === '/contact')}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={COMPANY_INFO.consultationBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden lg:inline-flex items-center gap-2 px-5 py-2.5 text-[0.8125rem] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 rounded-[2px] transition-colors duration-200 ${
                isLightModeHeader
                  ? 'bg-[#101C34] text-white hover:bg-[#1B2B4B]'
                  : 'bg-[#F5C400] text-[#101C34] hover:bg-[#E0B200]'
              }`}
            >
              <span>Book a Consultation</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[2px] border transition-colors cursor-pointer ${
                isLightModeHeader
                  ? 'border-[#101C34]/20 text-[#101C34] hover:bg-[#101C34]/5'
                  : 'border-white/30 text-white hover:bg-white/10'
              }`}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop Animated Mega Menu */}
        <AnimatePresence>
          {megaOpen ? (
            <motion.div
              id="services-mega-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => openMega(false)}
              onMouseLeave={scheduleCloseMega}
              className="hidden lg:block absolute top-full inset-x-0 bg-[#F6F5F0] border-b border-[#101C34]/12 shadow-[0_24px_60px_rgba(16,28,52,0.12)]"
            >
              <div className="editorial-container py-10">
                <div className="grid grid-cols-12 gap-10">
                  {/* Left 8 Columns: 3 Categorized Service Columns */}
                  <div className="col-span-8 grid grid-cols-3 gap-8">
                    {SERVICE_CATEGORIES.map((category, catIdx) => {
                      const items = getServicesByCategory(category.key);
                      return (
                        <motion.div
                          key={category.key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.32,
                            delay: catIdx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="space-y-5"
                        >
                          <div className="pb-3 border-b border-[#101C34]/12">
                            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4A5262]">
                              {category.label}
                            </p>
                          </div>

                          <ul className="space-y-2">
                            {items.map((service) => {
                              const isHighlighted =
                                featuredService.slug === service.slug;
                              return (
                                <li key={service.slug}>
                                  <Link
                                    to={service.path}
                                    onMouseEnter={() =>
                                      setFeaturedService(service)
                                    }
                                    onFocus={() => setFeaturedService(service)}
                                    onClick={() => setMegaState(false)}
                                    className={`group block py-3 px-3 -mx-3 rounded-[2px] transition-colors duration-200 ${
                                      isHighlighted
                                        ? 'bg-[#101C34]/[0.05]'
                                        : 'hover:bg-[#101C34]/[0.04]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[0.95rem] font-semibold text-[#101C34] group-hover:text-[#101C34]">
                                        {service.code.length <= 4 &&
                                        service.code !== 'MR'
                                          ? `${service.code} — ${service.shortTitle.replace(
                                              `${service.code} `,
                                              ''
                                            )}`
                                          : service.shortTitle}
                                      </span>
                                      <ArrowUpRight
                                        size={15}
                                        aria-hidden="true"
                                        className="text-[#101C34]/50 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#101C34]"
                                      />
                                    </div>
                                    <p className="mt-1 text-xs leading-relaxed text-[#4A5262]">
                                      {service.navSubtitle}
                                    </p>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      );
                    })}

                    <div className="col-span-3 pt-4 border-t border-[#101C34]/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <Link
                          to="/services"
                          onClick={() => setMegaState(false)}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link"
                        >
                          <span>View all visa & immigration services</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                        <Link
                          to="/visa-finder"
                          onClick={() => setMegaState(false)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101C34] editorial-link"
                        >
                          <span>Philippine Visa Finder</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </div>
                      <span className="text-xs text-[#4A5262]">
                        {COMPANY_INFO.accreditation} · {COMPANY_INFO.city}
                      </span>
                    </div>
                  </div>

                  {/* Right 4 Columns: Editorial Featured Service Preview Panel */}
                  <div className="col-span-4 border-l border-[#101C34]/10 pl-8 flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101C34]">
                        <AnimatePresence initial={false}>
                          <motion.img
                            key={featuredService.slug}
                            src={featuredService.heroImage}
                            alt={featuredService.heroImageAlt}
                            width={featuredService.heroImageWidth}
                            height={featuredService.heroImageHeight}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            style={{
                              objectPosition: featuredService.heroObjectPosition,
                            }}
                            initial={{
                              opacity: 0,
                              scale: 1.03,
                              clipPath: 'inset(0% 0% 4% 0%)',
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              clipPath: 'inset(0% 0% 0% 0%)',
                            }}
                            exit={{ opacity: 0 }}
                            transition={{
                              duration: 0.48,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </AnimatePresence>
                      </div>

                      <div className="mt-5 min-h-[156px]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={featuredService.slug}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{
                              duration: 0.4,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="space-y-2.5"
                          >
                            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4A5262]">
                              {featuredService.categoryLabel}
                            </p>
                            <h3 className="text-xl font-medium text-[#101C34] leading-snug">
                              {featuredService.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-[#4A5262]">
                              {featuredService.summary}
                            </p>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#101C34]/10 flex items-center justify-between">
                      <Link
                        to={featuredService.path}
                        onClick={() => setMegaState(false)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link"
                      >
                        <span>Explore {featuredService.code} guide</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {/* Subtle backdrop dim when desktop mega menu is open */}
      <AnimatePresence>
        {megaOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMegaState(false)}
            aria-hidden="true"
            className="hidden lg:block fixed inset-0 z-40 bg-[#091224]/45"
          />
        ) : null}
      </AnimatePresence>

      {/* Full-Screen Animated Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] bg-[#101C34] text-white flex flex-col overflow-y-auto"
          >
            <div className="editorial-container py-5 flex items-center justify-between border-b border-white/10">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                aria-label="Expath Philippine Visa Consultancy — Home"
              >
                <BrandLogo variant="light" size="mobile" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 inline-flex items-center justify-center border border-white/25 rounded-[2px] text-white cursor-pointer"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="editorial-container py-8 flex-1 flex flex-col justify-between gap-10">
              <nav aria-label="Mobile menu" className="space-y-6">
                <div className="space-y-3 border-b border-white/12 pb-6">
                  {[
                    { label: 'Home', to: '/' },
                    { label: 'Visa Finder', to: '/visa-finder' },
                    { label: 'Services Overview', to: '/services' },
                    { label: 'About Us', to: '/about' },
                    { label: 'FAQs', to: '/faq' },
                    { label: 'Contact', to: '/contact' },
                  ].map((item, idx) => (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * idx, duration: 0.25 }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-between py-2 text-2xl font-medium tracking-tight text-white hover:text-[#F5C400] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Expandable Visa Categories */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5C400] mb-3">
                    Visa & Immigration Guides
                  </p>
                  {SERVICE_CATEGORIES.map((category) => {
                    const isExpanded = expandedMobileCat === category.key;
                    const items = getServicesByCategory(category.key);
                    return (
                      <div
                        key={category.key}
                        className="border-b border-white/12 pb-2"
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedMobileCat(
                              isExpanded ? null : category.key
                            )
                          }
                          className="w-full py-3 flex items-center justify-between text-left text-base font-medium text-white cursor-pointer"
                        >
                          <span>{category.label}</span>
                          {isExpanded ? (
                            <Minus
                              size={16}
                              className="text-[#F5C400]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Plus size={16} aria-hidden="true" />
                          )}
                        </button>
                        {isExpanded ? (
                          <ul className="pb-3 space-y-2 pl-2">
                            {items.map((service) => (
                              <li key={service.slug}>
                                <Link
                                  to={service.path}
                                  onClick={() => setMobileOpen(false)}
                                  className="block py-2 text-sm text-white/80 hover:text-[#F5C400]"
                                >
                                  <span className="font-semibold text-white">
                                    {service.shortTitle}
                                  </span>
                                  <span className="block text-xs text-white/55 mt-0.5">
                                    {service.navSubtitle}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </nav>

              <div className="space-y-5 pt-4 border-t border-white/12">
                <a
                  href={COMPANY_INFO.consultationBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#F5C400] text-[#101C34] font-semibold py-4 px-6 rounded-[2px]"
                >
                  <span>Book a Consultation</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <div className="text-xs text-white/65 space-y-1">
                  <p>{COMPANY_INFO.phoneDisplay}</p>
                  <p>{COMPANY_INFO.emailPrimary}</p>
                  <p>{COMPANY_INFO.addressLine1}, {COMPANY_INFO.city}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
