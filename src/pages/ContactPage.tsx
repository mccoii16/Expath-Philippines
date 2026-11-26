import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO, OFFICIAL_ASSETS } from '../data/brand';
import { BrandLogo } from '../components/BrandLogo';
import { ConsultationForm } from '../components/ConsultationForm';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') ?? '';

  return (
    <div className="bg-[#F6F5F0] text-[#111111]">
      <header className="pt-32 sm:pt-40 pb-14 sm:pb-20 border-b border-[#101C34]/12">
        <div className="editorial-container">
          <div className="max-w-3xl space-y-5">
            <p className="type-label text-[#4A5262]">Contact &amp; Consultation</p>
            <h1 className="type-section sm:text-[clamp(2.8rem,5.3vw,5.3rem)] font-normal text-[#101C34]">
              Start with a{' '}
              <em className="font-serif italic font-normal text-[#101C34]/80">
                clear conversation.
              </em>
            </h1>
            <p className="text-lg leading-relaxed text-[#4A5262]">
              Reach Expath Philippine Visa Consultancy in Cebu City or online
              from anywhere in the world. Share your immigration goals and our
              team will outline your practical next steps.
            </p>
          </div>
        </div>
      </header>

      <section className="py-16 sm:py-24">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left 5 columns: Official Brand Mark & Verified Contact Channels */}
            <div className="lg:col-span-5 space-y-10">
              <div className="bg-[#101C34] text-white p-8 sm:p-10 space-y-7">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/12">
                  <Link
                    to="/"
                    aria-label="Expath Philippine Visa Consultancy — Home"
                  >
                    <BrandLogo variant="light" size="compact" />
                  </Link>
                  <p className="type-label text-[#F5C400]">Direct Desk · Cebu</p>
                </div>

                <div className="space-y-6 text-sm">
                  <div className="flex items-start gap-4">
                    <MapPin
                      size={18}
                      className="text-[#F5C400] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">Office Address</p>
                      <p className="mt-1 text-white/75 leading-relaxed">
                        {COMPANY_INFO.addressLine1}
                        <br />
                        {COMPANY_INFO.addressLine2}
                        <br />
                        Philippines
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Phone
                      size={18}
                      className="text-[#F5C400] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">Phone / Mobile</p>
                      <a
                        href={COMPANY_INFO.phoneHref}
                        className="mt-1 inline-block text-white/85 hover:text-[#F5C400] editorial-link"
                      >
                        {COMPANY_INFO.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Mail
                      size={18}
                      className="text-[#F5C400] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">Email</p>
                      <div className="mt-1">
                        <a
                          href={`mailto:${COMPANY_INFO.emailPrimary}`}
                          className="text-white/85 hover:text-[#F5C400] editorial-link w-fit inline-block"
                        >
                          {COMPANY_INFO.emailPrimary}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock
                      size={18}
                      className="text-[#F5C400] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">
                        Consultations &amp; Hours
                      </p>
                      <p className="mt-1 text-white/75 leading-relaxed">
                        {COMPANY_INFO.hoursNote}
                      </p>
                      <p className="mt-2 text-white/65 leading-relaxed">
                        {COMPANY_INFO.consultationNote}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#101C34]/15 pt-6 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#101C34]">
                  Accreditations &amp; Transparency
                </p>
                <div className="flex items-center gap-6">
                  {[
                    OFFICIAL_ASSETS.accreditations.pra,
                    OFFICIAL_ASSETS.accreditations.bi,
                  ].map((agency) => (
                    <div
                      key={agency.shortName}
                      className="flex items-center gap-3"
                    >
                      <div className="w-14 h-14 shrink-0 flex items-center justify-center">
                        <picture>
                          <source srcSet={agency.webp} type="image/webp" />
                          <img
                            src={agency.png}
                            alt={agency.alt}
                            width={agency.width}
                            height={agency.height}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain"
                          />
                        </picture>
                      </div>
                      <span className="text-xs font-medium text-[#101C34] leading-snug max-w-[140px]">
                        {agency.relationship}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-[#4A5262]">
                  {COMPANY_INFO.agencyDisclaimer}
                </p>
              </div>
            </div>

            {/* Right 7 columns: Consultation Inquiry Form */}
            <div className="lg:col-span-7 bg-white border border-[#101C34]/12 p-7 sm:p-11">
              <div className="mb-8 pb-6 border-b border-[#101C34]/10">
                <h2 className="text-2xl font-medium text-[#101C34]">
                  Request a Visa Consultation
                </h2>
                <p className="mt-2 text-sm text-[#4A5262]">
                  Fields marked with * are required so our team can respond
                  accurately.
                </p>
              </div>
              <ConsultationForm
                defaultService={initialService}
                theme="light"
                idPrefix="contact-page"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
