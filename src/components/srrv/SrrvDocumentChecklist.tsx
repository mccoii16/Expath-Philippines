import { useMemo, useState } from 'react';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { SRRV_DOCUMENT_GROUPS } from '../../data/srrvEditorial';
import { calculateChecklistProgress } from '../../lib/srrvPathway';

const ELIGIBILITY_BASICS = [
  {
    label: 'Minimum age & nationality',
    text: 'Principal applicants must be at least 40 years old and citizens of countries with diplomatic relations with the Philippines (excluding DFA/BI-restricted jurisdictions), or former Filipino citizens.',
  },
  {
    label: 'Clean background & health',
    text: 'No derogatory criminal record in your home country or recent country of residence, plus medical fitness certified via the standard PRA medical form.',
  },
  {
    label: 'Qualifying bank deposit',
    text: 'Capacity to remit the applicable USD visa deposit into a PRA-accredited Philippine depository bank from abroad (or per PRA-compliant local transfer rules).',
  },
  {
    label: 'Apostille & authentication',
    text: 'Foreign public documents — police clearances, pension letters, marriage and birth certificates — generally require Apostille certification or Philippine Embassy authentication.',
  },
] as const;

export function SrrvDocumentChecklist() {
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(['principal'])
  );
  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => new Set());

  const allGroupIds = useMemo(
    () => SRRV_DOCUMENT_GROUPS.map((g) => g.id),
    []
  );
  const allItemIds = useMemo(
    () => SRRV_DOCUMENT_GROUPS.flatMap((g) => g.items.map((item) => item.id)),
    []
  );

  const allExpanded = openGroups.size === allGroupIds.length;
  const progress = useMemo(
    () => calculateChecklistProgress(checkedItems, allItemIds),
    [checkedItems, allItemIds]
  );

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setOpenGroups(new Set(['principal']));
    } else {
      setOpenGroups(new Set(allGroupIds));
    }
  };

  const toggleItemChecked = (itemId: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedItems(new Set());
  };

  return (
    <section
      id="requirements"
      aria-labelledby="srrv-requirements-heading"
      className="scroll-mt-32 bg-[#EFECE4] text-[#111111] py-20 sm:py-28 lg:py-36"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 Columns: General Eligibility & Preparation Guidance */}
          <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-36">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
                03 / Preparing for Your Move
              </p>
              <h2
                id="srrv-requirements-heading"
                className="text-[clamp(2.35rem,4.2vw,4.15rem)] font-light tracking-[-0.03em] leading-[1.05] text-[#101C34]"
              >
                Everything starts
                <span className="block font-serif italic font-normal mt-1">
                  with preparation.
                </span>
              </h2>
              <p className="text-[1.03rem] leading-[1.75] text-[#4A5262] max-w-[46ch]">
                Most SRRV delays stem from un-apostilled home-country records or
                mismatched civil registry names. Reviewing eligibility and
                documents early keeps your transition calm and predictable.
              </p>
            </div>

            {/* General Eligibility Essentials */}
            <dl className="border-t border-[#101C34]/15 divide-y divide-[#101C34]/12">
              {ELIGIBILITY_BASICS.map((item) => (
                <div key={item.label} className="py-4 space-y-1">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#101C34]">
                    {item.label}
                  </dt>
                  <dd className="text-sm leading-[1.68] text-[#4A5262]">
                    {item.text}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Temporary Personal Preparation Progress */}
            <div className="pt-5 border-t border-[#101C34]/15 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#101C34]">
                  Personal Preparation Tracker
                </p>
                <span className="text-xs font-semibold tabular-nums text-[#101C34]">
                  {progress.completed} / {progress.total} reviewed
                </span>
              </div>
              <div className="h-[3px] w-full bg-[#101C34]/12 overflow-hidden">
                <div
                  className="h-full bg-[#101C34] transition-[width] duration-300 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-4 text-xs text-[#4A5262]">
                <p>
                  Temporary browser checklist only — nothing is uploaded or stored.
                </p>
                {progress.completed > 0 ? (
                  <button
                    type="button"
                    onClick={resetChecklist}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#101C34] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Grouped Expandable Document Checklist */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#101C34]/15">
              <div>
                <h3 className="text-xl sm:text-2xl font-medium tracking-[-0.015em] text-[#101C34]">
                  Document checklist by applicant profile
                </h3>
                <p className="text-sm text-[#4A5262] mt-1">
                  Check off items as you gather them for your own reference.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleExpandAll}
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#101C34] border border-[#101C34]/25 hover:border-[#101C34] px-4 py-2.5 rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px]"
              >
                {allExpanded ? 'Collapse Secondary' : 'Expand All'}
              </button>
            </div>

            <div className="divide-y divide-[#101C34]/15 border-b border-[#101C34]/15">
              {SRRV_DOCUMENT_GROUPS.map((group, idx) => {
                const isOpen = openGroups.has(group.id);
                const groupCheckedCount = group.items.filter((i) =>
                  checkedItems.has(i.id)
                ).length;

                return (
                  <div key={group.id} className="py-2">
                    <h4 className="m-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`srrv-doc-group-${group.id}`}
                        onClick={() => toggleGroup(group.id)}
                        className="w-full py-5 flex items-start justify-between gap-6 text-left cursor-pointer group"
                      >
                        <div className="space-y-1 pr-2">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="text-xs font-semibold tabular-nums tracking-[0.14em] text-[#4A5262]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-lg sm:text-[1.28rem] font-medium text-[#101C34] group-hover:text-[#101C34]/80 transition-colors">
                              {group.title}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#4A5262] pl-0 sm:pl-7">
                            {group.subtitle}
                            {groupCheckedCount > 0
                              ? ` · ${groupCheckedCount} of ${group.items.length} checked`
                              : ` · ${group.items.length} ${
                                  group.items.length === 1 ? 'item' : 'items'
                                }`}
                          </p>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`mt-1 w-9 h-9 shrink-0 inline-flex items-center justify-center border rounded-[2px] transition-colors duration-200 ${
                            isOpen
                              ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                              : 'border-[#101C34]/20 text-[#101C34] group-hover:border-[#101C34]'
                          }`}
                        >
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                    </h4>

                    {/* Semantic HTML always rendered for crawlability; smooth CSS grid reveal */}
                    <div
                      id={`srrv-doc-group-${group.id}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-6 pt-1 sm:pl-7 space-y-5">
                          {group.conditionalNote ? (
                            <p className="text-xs leading-relaxed text-[#4A5262] bg-white/75 border border-[#101C34]/10 px-4 py-3">
                              {group.conditionalNote}
                            </p>
                          ) : null}

                          <ul className="space-y-3.5">
                            {group.items.map((item) => {
                              const checked = checkedItems.has(item.id);
                              return (
                                <li
                                  key={item.id}
                                  className="pb-3.5 border-b border-[#101C34]/8 last:border-b-0 last:pb-0"
                                >
                                  <label className="flex items-start gap-3.5 cursor-pointer select-none group/item">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleItemChecked(item.id)}
                                      className="sr-only"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className={`mt-0.5 w-5 h-5 shrink-0 inline-flex items-center justify-center border rounded-[2px] transition-colors ${
                                        checked
                                          ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                                          : 'bg-white border-[#101C34]/30 text-transparent group-hover/item:border-[#101C34]'
                                      }`}
                                    >
                                      <Check size={13} strokeWidth={2.5} />
                                    </span>
                                    <span className="space-y-1">
                                      <span
                                        className={`block text-[0.98rem] leading-[1.55] transition-colors ${
                                          checked
                                            ? 'text-[#4A5262] line-through'
                                            : 'text-[#101C34] font-medium'
                                        }`}
                                      >
                                        {item.label}
                                      </span>
                                      {item.detail ? (
                                        <span className="block text-xs sm:text-[0.84rem] leading-[1.6] text-[#4A5262]">
                                          {item.detail}
                                        </span>
                                      ) : null}
                                    </span>
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
