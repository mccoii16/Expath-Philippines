import { ArrowUpRight, ExternalLink, Info } from 'lucide-react';

interface SrrvFinancialOverviewProps {
  onConsult: () => void;
}

const DEPOSIT_TIERS = [
  {
    program: 'SRRV Classic (Ages 50 & Above)',
    withPension: 'USD 15,000',
    withoutPension: 'USD 30,000',
    notes:
      'Qualifying lifetime pension: USD 800/mo (single) or USD 1,000/mo (couple). Eligible deposits may be considered for approved investment conversion.',
  },
  {
    program: 'SRRV Classic (Ages 40 to 49)',
    withPension: 'USD 25,000',
    withoutPension: 'USD 50,000',
    notes:
      'Under Expanded SRRV guidelines. Covers principal plus up to two eligible dependents.',
  },
  {
    program: 'SRRV Courtesy & Expanded Courtesy',
    withPension: 'USD 1,500',
    withoutPension: 'USD 1,500*',
    notes:
      'For former Filipino citizens (40+), retired diplomats, recognized IO officers, and qualifying retired military (*certain 40–49 military sub-tracks require USD 1,000/mo pension).',
  },
] as const;

const GOVERNMENT_AND_SERVICE_LEDGER = [
  {
    category: 'Government Processing Fee (One-Time, Non-Refundable)',
    amount: 'USD 1,400 principal · USD 300 per dependent',
    detail:
      'Historical Philippine Retirement Authority (PRA) filing schedule settled directly for official PRA processing and Bureau of Immigration endorsement. Confirmed against active PRA circulars during consultation.',
  },
  {
    category: 'Annual PRA SRRV ID Renewal Fee',
    amount: 'USD 360 / year (base) · Reduced for select Courtesy',
    detail:
      'Covers the principal retiree and up to two eligible dependents under standard Classic tracks, replacing the Bureau of Immigration Annual Report cycle. Additional dependents carry supplemental annual PRA fees.',
  },
  {
    category: 'Additional Eligible Dependents (Beyond 2)',
    amount: '+USD 15,000 deposit per additional dependent',
    detail:
      'The base visa deposit covers the principal applicant plus up to two dependents (legally married spouse and unmarried children under 21).',
  },
  {
    category: 'Ancillary Local Costs (Variable by Applicant)',
    amount: 'Paid directly as applicable',
    detail:
      'Covers bank wire/remittance fees, PRA medical examination, NBI clearance (if staying over 30 days), document apostilles, and optional interim 9A tourist visa extensions while your SRRV is pending.',
  },
  {
    category: 'Expath Philippines Agency Fee (SRRV)',
    amount: '$0 Agency Fees',
    highlight: true,
    detail:
      'As an official PRA Accredited Marketer, Expath Philippines does not charge clients a separate agency processing fee for SRRV applications, renewals, or cancellations. Official government fees, bank deposits, medical/clearance fees, and separate BI transactions (such as interim 9A extensions) remain the applicant’s direct responsibility.',
  },
] as const;

export function SrrvFinancialOverview({
  onConsult,
}: SrrvFinancialOverviewProps) {
  return (
    <section
      id="costs"
      aria-labelledby="srrv-costs-heading"
      className="scroll-mt-32 bg-[#F6F5F0] text-[#111111] py-20 sm:py-28 lg:py-36 border-t border-[#101C34]/10"
    >
      <div className="editorial-container space-y-16 sm:space-y-20">
        {/* Header Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
              05 / Planning Ahead
            </p>
            <h2
              id="srrv-costs-heading"
              className="text-[clamp(2.35rem,4.4vw,4.35rem)] font-light tracking-[-0.03em] leading-[1.04] text-[#101C34]"
            >
              Know the costs.
              <span className="block font-serif italic font-normal mt-1">
                Plan with confidence.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pb-1 space-y-3">
            <p className="text-[1.04rem] leading-[1.78] text-[#4A5262] max-w-[56ch]">
              Understanding the SRRV starts with separating your{' '}
              <strong className="font-semibold text-[#101C34]">
                refundable bank visa deposit
              </strong>{' '}
              from{' '}
              <strong className="font-semibold text-[#101C34]">
                official government processing fees
              </strong>{' '}
              and{' '}
              <strong className="font-semibold text-[#101C34]">
                consultancy charges
              </strong>
              . Your visa deposit stays in your name — it is never a
              non-refundable government tax or agency fee.
            </p>
          </div>
        </div>

        {/* Part A: Required Refundable Visa Deposit Schedule */}
        <div className="bg-white border border-[#101C34]/12 p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#101C34]/12">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                Part I · Held in Your Name at a PRA-Accredited Bank
              </p>
              <h3 className="text-2xl sm:text-[1.75rem] font-normal tracking-[-0.02em] text-[#101C34]">
                Required SRRV Visa Deposit (Refundable Upon Cancellation)
              </h3>
            </div>
            <p className="text-xs text-[#4A5262] max-w-sm">
              Base deposit covers the principal retiree plus up to two eligible
              dependents.
            </p>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#101C34]/15 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                  <th scope="col" className="py-3.5 pr-6">
                    SRRV Category
                  </th>
                  <th scope="col" className="py-3.5 px-5">
                    With Qualifying Pension
                  </th>
                  <th scope="col" className="py-3.5 px-5">
                    Without Pension
                  </th>
                  <th scope="col" className="py-3.5 pl-5">
                    Key Conditions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101C34]/10 text-sm">
                {DEPOSIT_TIERS.map((tier) => (
                  <tr key={tier.program}>
                    <th
                      scope="row"
                      className="py-5 pr-6 font-semibold text-[#101C34] align-top"
                    >
                      {tier.program}
                    </th>
                    <td className="py-5 px-5 text-lg sm:text-xl font-semibold text-[#101C34] tabular-nums whitespace-nowrap align-top">
                      {tier.withPension}
                    </td>
                    <td className="py-5 px-5 text-lg sm:text-xl font-medium text-[#101C34]/80 tabular-nums whitespace-nowrap align-top">
                      {tier.withoutPension}
                    </td>
                    <td className="py-5 pl-5 text-xs sm:text-[0.86rem] leading-relaxed text-[#4A5262] align-top max-w-sm">
                      {tier.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Part B: Government Fees, Expath Agency Fee, and Timeline Expectations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-8">
            <div className="pb-4 border-b border-[#101C34]/15">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                Part II · Government Charges vs. Consultancy Fees
              </p>
              <h3 className="text-xl sm:text-2xl font-normal tracking-[-0.02em] text-[#101C34] mt-1">
                Fee Schedule &amp; Ongoing Maintenance Overview
              </h3>
            </div>

            <dl className="divide-y divide-[#101C34]/12 border-b border-[#101C34]/15">
              {GOVERNMENT_AND_SERVICE_LEDGER.map((row) => (
                <div
                  key={row.category}
                  className={`py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 ${
                    'highlight' in row && row.highlight
                      ? 'bg-[#101C34] text-white px-6 sm:px-7 -mx-2 sm:mx-0 my-3'
                      : ''
                  }`}
                >
                  <div className="sm:col-span-5 space-y-1">
                    <dt
                      className={`text-sm font-semibold ${
                        'highlight' in row && row.highlight
                          ? 'text-white'
                          : 'text-[#101C34]'
                      }`}
                    >
                      {row.category}
                    </dt>
                    <p
                      className={`text-base sm:text-lg font-semibold tabular-nums ${
                        'highlight' in row && row.highlight
                          ? 'text-[#F5C400]'
                          : 'text-[#101C34]'
                      }`}
                    >
                      {row.amount}
                    </p>
                  </div>
                  <dd
                    className={`sm:col-span-7 text-sm leading-[1.7] ${
                      'highlight' in row && row.highlight
                        ? 'text-white/80'
                        : 'text-[#4A5262]'
                    }`}
                  >
                    {row.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right 4 Columns: Processing Duration & Official Source Attribution */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#101C34]/12 p-7 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                Processing Time Considerations
              </p>
              <h3 className="text-xl font-medium text-[#101C34] leading-snug">
                Several weeks to a couple of months after complete filing
              </h3>
              <p className="text-sm leading-[1.7] text-[#4A5262]">
                Actual turnaround depends on apostille readiness from your home
                country, inward bank remittance clearance, and active PRA and
                Bureau of Immigration queue volumes. Government agencies
                exercise sole adjudication authority, so timelines and approvals
                cannot be guaranteed.
              </p>
              <button
                type="button"
                onClick={onConsult}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101C34] editorial-link pt-1 cursor-pointer"
              >
                <span>Request a personalized cost &amp; timeline check</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="border border-[#101C34]/15 bg-[#EFECE4]/70 p-6 space-y-3">
              <div className="flex items-start gap-2.5">
                <Info
                  size={16}
                  className="text-[#101C34] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#101C34]">
                  Authoritative Reference &amp; Verification
                </p>
              </div>
              <p className="text-xs leading-[1.68] text-[#4A5262]">
                SRRV deposit tiers, age criteria, PRA fees, and implementing
                circulars are set exclusively by the{' '}
                <strong className="font-medium text-[#101C34]">
                  Philippine Retirement Authority (PRA)
                </strong>{' '}
                and the{' '}
                <strong className="font-medium text-[#101C34]">
                  Bureau of Immigration (BI)
                </strong>{' '}
                and may change without prior notice. Expath verifies active
                official schedules at consultation.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5262]">
                <a
                  href="https://pra.gov.ph/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#101C34] hover:underline underline-offset-4"
                >
                  <span>Official PRA Portal (pra.gov.ph)</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                <span>Reviewed Nov 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
