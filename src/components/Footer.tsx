import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/brand';
import { SERVICE_CATEGORIES, getServicesByCategory } from '../data/services';
import { FooterAccreditations } from './AccreditationsSection';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#091224] text-white pt-20 sm:pt-28 pb-12 border-t border-white/10">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-white/12">
          {/* Column 1: Official Brand Logo, Accreditations & Verified Cebu Office */}
          <div className="lg:col-span-4 space-y-6">
            <Link
              to="/"
              aria-label="Expath Philippine Visa Consultancy — Home"
              className="inline-block"
            >
              <BrandLogo variant="light" size="footer" />
            </Link>
            <p className="text-[0.95rem] leading-relaxed text-white/75 max-w-sm">
              {COMPANY_INFO.accreditationDetail}
            </p>
            <div className="space-y-3 text-sm text-white/75 pt-1">
              <p className="flex items-start gap-3">
                <MapPin
                  size={16}
                  className="text-[#F5C400] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{COMPANY_INFO.addressFull}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone
                  size={16}
                  className="text-[#F5C400] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="hover:text-white editorial-link"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail
                  size={16}
                  className="text-[#F5C400] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${COMPANY_INFO.emailPrimary}`}
                  className="hover:text-white editorial-link"
                >
                  {COMPANY_INFO.emailPrimary}
                </a>
              </p>
            </div>

            <FooterAccreditations />
          </div>

          {/* Columns 2-4: Categorized Visa Services */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {SERVICE_CATEGORIES.map((category) => (
              <div key={category.key} className="space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F5C400]">
                  {category.label}
                </p>
                <ul className="space-y-3">
                  {getServicesByCategory(category.key).map((service) => (
                    <li key={service.slug}>
                      <Link
                        to={service.path}
                        className="text-sm text-white/75 hover:text-white editorial-link"
                      >
                        {service.shortTitle}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Column 5: Company Links & Back to Top */}
          <div className="lg:col-span-2 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F5C400]">
                Consultancy
              </p>
              <ul className="space-y-3 text-sm text-white/75">
                <li>
                  <Link to="/about" className="hover:text-white editorial-link">
                    About Expath
                  </Link>
                </li>
                <li>
                  <Link
                    to="/visa-finder"
                    className="hover:text-white editorial-link"
                  >
                    Visa Finder
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services"
                    className="hover:text-white editorial-link"
                  >
                    All Services
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white editorial-link">
                    FAQs
                  </Link>
                </li>
                <li>
                  <a
                    href={COMPANY_INFO.consultationBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white editorial-link"
                  >
                    Book Consultation
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.expathph.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white editorial-link"
                  >
                    <span>expathph.com</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-white/70 hover:text-[#F5C400] transition-colors cursor-pointer"
              >
                <span>Back to top</span>
                <ArrowUp size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Legal & Attribution Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
          <p className="max-w-2xl leading-relaxed">
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights
            reserved. Independent private consultancy; visa approvals remain
            subject to Philippine government agencies.
          </p>
          <div className="flex items-center gap-6 shrink-0">
            <Link
              to="/privacy-policy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
