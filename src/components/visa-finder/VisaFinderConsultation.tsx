import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../../data/brand';
import type { VisaFinderEvaluation } from '../../lib/visaFinderRules';
import { ConsultationForm } from '../ConsultationForm';

interface VisaFinderConsultationProps {
  evaluation: VisaFinderEvaluation | null;
}

export function VisaFinderConsultation({
  evaluation,
}: VisaFinderConsultationProps) {
  return (
    <section
      id="visa-finder-consultation"
      aria-labelledby="vf-consultation-heading"
      className="bg-[#101C34] text-white py-20 sm:py-28 border-t border-white/10 scroll-mt-24"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Reassuring Cebu Consultancy Context */}
          <div className="lg:col-span-5 space-y-6">
            <p className="type-label text-[#F5C400]">
              Individualized Consultation
            </p>
            <h2
              id="vf-consultation-heading"
              className="type-subhead sm:text-[2.6rem] font-normal tracking-[-0.025em] leading-[1.08] text-white"
            >
              Discuss your visa options with our Cebu desk.
            </h2>
            <p className="text-[0.98rem] leading-[1.75] text-white/75 max-w-md">
              {evaluation
                ? 'We have prefilled the service suggested by your preliminary guidance. You may confirm or change it, and optionally attach your Visa Finder responses so our consultants can prepare focused advice.'
                : 'Share your circumstances, current immigration status, and timeline. Our Cebu-based consultancy team reviews every inquiry directly.'}
            </p>

            <div className="pt-4 border-t border-white/12 space-y-3.5 text-sm text-white/80">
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
          </div>

          {/* Right Column: Existing Consultation Form with Optional Visa Finder Context */}
          <div className="lg:col-span-7">
            <ConsultationForm
              defaultService={evaluation?.recommendedConsultationService ?? ''}
              theme="dark"
              idPrefix="vf-consultation"
              visaFinderContext={evaluation ?? undefined}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
