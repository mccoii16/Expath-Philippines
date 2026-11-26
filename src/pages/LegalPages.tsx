import { COMPANY_INFO } from '../data/brand';

export function PrivacyPolicyPage() {
  return (
    <article className="bg-[#F6F5F0] text-[#111111] pt-32 sm:pt-40 pb-24">
      <div className="editorial-container max-w-4xl space-y-10">
        <header className="space-y-4 pb-8 border-b border-[#101C34]/15">
          <p className="type-label text-[#4A5262]">Legal & Data Protection</p>
          <h1 className="type-section font-normal text-[#101C34]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#4A5262]">
            {COMPANY_INFO.legalName} · Effective 2026
          </p>
        </header>

        <div className="space-y-8 text-[1.02rem] leading-[1.8] text-[#4A5262]">
          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              1. Information We Collect
            </h2>
            <p>
              When you submit a consultation inquiry through this website or
              communicate directly with {COMPANY_INFO.legalName}, we collect the
              contact and immigration context you voluntarily provide — such as
              your full name, email address, phone number, nationality, current
              location, selected visa service, and message details.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              2. How We Use Your Information
            </h2>
            <p>
              We use your personal information strictly to evaluate your
              consultation inquiry, communicate applicable Philippine visa
              procedures, schedule appointments, and — only when formally
              engaged — prepare applications for submission to relevant
              Philippine government agencies such as the Philippine Retirement
              Authority (PRA), Bureau of Immigration (BI), or Department of
              Labor and Employment (DOLE).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              3. Data Privacy & Confidentiality
            </h2>
            <p>
              We treat immigration and identity details with strict
              confidentiality in accordance with the principles of the
              Philippine Data Privacy Act of 2012 (Republic Act No. 10173). We
              do not sell or lease client personal information to third-party
              marketers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              4. Access, Correction & Deletion Requests
            </h2>
            <p>
              You may request access to, correction of, or removal of personal
              information submitted through our consultation channels by
              contacting {COMPANY_INFO.emailPrimary} or calling{' '}
              {COMPANY_INFO.phoneDisplay}.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="bg-[#F6F5F0] text-[#111111] pt-32 sm:pt-40 pb-24">
      <div className="editorial-container max-w-4xl space-y-10">
        <header className="space-y-4 pb-8 border-b border-[#101C34]/15">
          <p className="type-label text-[#4A5262]">Legal Notice</p>
          <h1 className="type-section font-normal text-[#101C34]">
            Terms & Conditions
          </h1>
          <p className="text-sm text-[#4A5262]">
            {COMPANY_INFO.legalName} · Effective 2026
          </p>
        </header>

        <div className="space-y-8 text-[1.02rem] leading-[1.8] text-[#4A5262]">
          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              1. Informational Purpose Only
            </h2>
            <p>
              Content published on this website — including visa guides,
              document checklists, FAQs, and the interactive Visa Discovery
              Assistant — is provided for general informational guidance only
              and does not constitute formal legal advice or a binding
              eligibility determination.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              2. Government Agency Authority
            </h2>
            <p>
              Philippine immigration regulations, visa deposit schedules,
              documentary requirements, official government fees, and processing
              timelines are set exclusively by the Bureau of Immigration (BI),
              Philippine Retirement Authority (PRA), Department of Labor and
              Employment (DOLE), and other competent Philippine authorities, and
              are subject to change without prior notice. Expath cannot
              guarantee government approval of any visa, reconsideration
              petition, or clearance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              3. Consultancy Engagement
            </h2>
            <p>
              Submitting an online consultation form initiates an inquiry and
              does not establish a formal client representation agreement until
              scope, documentary responsibilities, and applicable fees (where
              charged outside $0-agency-fee PRA SRRV processing) are confirmed
              directly with {COMPANY_INFO.legalName}.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-medium text-[#101C34]">
              4. Contact Information
            </h2>
            <p>
              Questions regarding these terms may be directed to{' '}
              {COMPANY_INFO.emailPrimary} or our Cebu office at{' '}
              {COMPANY_INFO.addressFull}.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
