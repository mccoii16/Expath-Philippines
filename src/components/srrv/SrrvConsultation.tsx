import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO, OFFICIAL_ASSETS } from '../../data/brand';
import { ConsultationForm } from '../ConsultationForm';

export function SrrvConsultation() {
  const pra = OFFICIAL_ASSETS.accreditations.pra;

  return (
    <section
      id="consult"
      aria-labelledby="srrv-consult-heading"
      className="scroll-mt-24 bg-[#101C34] text-white py-20 sm:py-28 lg:py-36"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 Columns: Editorial Invitation & Verified Contact Details */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5C400]">
                08 / Your Next Step
              </p>
              <h2
                id="srrv-consult-heading"
                className="text-[clamp(2.45rem,4.5vw,4.4rem)] font-light tracking-[-0.03em] leading-[1.03] text-white"
              >
                Let’s talk about
                <span className="block font-serif italic font-normal text-[#F5C400] mt-1">
                  your retirement.
                </span>
              </h2>
              <p className="text-[1.03rem] leading-[1.78] text-white/75 max-w-[44ch]">
                Share your age bracket, timeline, nationality, and whether your
                spouse or dependents will join you. Your SRRV selection is
                pre-filled below so our Cebu consultants can prepare relevant
                guidance right away.
              </p>
            </div>

            {/* Verified Contact Ledger */}
            <dl className="border-t border-white/15 divide-y divide-white/12 text-sm">
              <div className="py-4 flex items-start gap-3.5">
                <Phone
                  size={16}
                  className="text-[#F5C400] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">
                    Phone / WhatsApp
                  </dt>
                  <dd className="mt-0.5 font-medium text-white">
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="hover:text-[#F5C400] transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Mail
                  size={16}
                  className="text-[#F5C400] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">
                    Email
                  </dt>
                  <dd className="mt-0.5 font-medium text-white">
                    <a
                      href={`mailto:${COMPANY_INFO.emailPrimary}`}
                      className="hover:text-[#F5C400] transition-colors"
                    >
                      {COMPANY_INFO.emailPrimary}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <MapPin
                  size={16}
                  className="text-[#F5C400] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">
                    Cebu Consultancy Office
                  </dt>
                  <dd className="mt-0.5 text-white/85 leading-relaxed">
                    {COMPANY_INFO.addressLine1}, {COMPANY_INFO.addressLine2}
                  </dd>
                  <p className="text-xs text-white/55 mt-1">
                    {COMPANY_INFO.consultationNote}
                  </p>
                </div>
              </div>
            </dl>

            {/* Quiet PRA Trust Anchor */}
            <div className="flex items-center gap-4 pt-2">
              <div className="w-12 h-12 rounded-full bg-white p-1 shrink-0 inline-flex items-center justify-center">
                <picture>
                  <source srcSet={pra.webp} type="image/webp" />
                  <img
                    src={pra.png}
                    alt={pra.alt}
                    width={pra.width}
                    height={pra.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </picture>
              </div>
              <div className="text-xs leading-relaxed text-white/75">
                <p className="font-semibold text-white">
                  {COMPANY_INFO.accreditation} · $0 SRRV Agency Fees
                </p>
                <p className="text-white/60">{COMPANY_INFO.hoursNote}</p>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Existing Working ConsultationForm (Prefilled to SRRV) */}
          <div className="lg:col-span-7 bg-[#091224]/75 border border-white/12 p-7 sm:p-10 lg:p-12">
            <ConsultationForm
              defaultService="srrv-retirement-visa"
              theme="dark"
              idPrefix="svc-srrv-retirement-visa"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
