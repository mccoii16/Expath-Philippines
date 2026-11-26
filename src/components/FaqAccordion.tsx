import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';

export interface AccordionEntry {
  id?: string;
  question: string;
  answer: string;
  relatedPath?: string;
  relatedLabel?: string;
}

interface FaqAccordionProps {
  items: AccordionEntry[];
  theme?: 'light' | 'dark';
  defaultOpenIndex?: number | null;
}

export function FaqAccordion({
  items,
  theme = 'light',
  defaultOpenIndex = 0,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  const isDark = theme === 'dark';
  const borderColor = isDark ? 'border-white/15' : 'border-[#101C34]/12';
  const questionColor = isDark ? 'text-white' : 'text-[#101C34]';
  const answerColor = isDark ? 'text-white/75' : 'text-[#4A5262]';
  const indexColor = isDark ? 'text-[#F5C400]' : 'text-[#4A5262]';

  return (
    <div className={`border-t ${borderColor}`}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${item.id ?? idx}`;
        const triggerId = `faq-trigger-${item.id ?? idx}`;

        return (
          <div key={item.id ?? item.question} className={`border-b ${borderColor}`}>
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-6 sm:py-7 flex items-start justify-between gap-6 text-left group cursor-pointer"
              >
                <span className="flex items-baseline gap-5 sm:gap-8">
                  <span
                    className={`text-xs font-medium tracking-[0.14em] tabular-nums shrink-0 ${indexColor}`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-lg sm:text-[1.25rem] font-medium leading-snug tracking-[-0.01em] transition-colors duration-200 group-hover:opacity-80 ${questionColor}`}
                  >
                    {item.question}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-1 w-8 h-8 flex items-center justify-center shrink-0 transition-transform duration-300 ease-out ${
                    isOpen ? 'rotate-45 text-[#F5C400]' : questionColor
                  }`}
                >
                  <Plus size={18} strokeWidth={1.6} />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`grid transition-[grid-template-rows,opacity] duration-350 ease-out ${
                isOpen
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="pb-7 pl-0 sm:pl-14 pr-2 sm:pr-12 w-full">
                  <p
                    className={`text-[0.98rem] sm:text-[1.05rem] leading-[1.72] ${answerColor}`}
                  >
                    {item.answer}
                  </p>
                  {item.relatedPath && item.relatedLabel ? (
                    <Link
                      to={item.relatedPath}
                      className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium editorial-link ${
                        isDark ? 'text-[#F5C400]' : 'text-[#101C34]'
                      }`}
                    >
                      <span>{item.relatedLabel}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
