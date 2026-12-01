import { Check } from 'lucide-react';
import type { VisaFinderIconKey } from '../../lib/visaFinderQuestions';
import { VisaFinderIcon } from './VisaFinderIcon';

interface VisaFinderAnswerOptionProps {
  id: string;
  name: string;
  value: string;
  label: string;
  description?: string;
  icon?: VisaFinderIconKey;
  selected: boolean;
  onSelect: (value: string) => void;
}

export function VisaFinderAnswerOption({
  id,
  name,
  value,
  label,
  description,
  icon,
  selected,
  onSelect,
}: VisaFinderAnswerOptionProps) {
  return (
    <label
      htmlFor={id}
      className={`group relative flex items-start gap-4 min-h-[54px] px-4 sm:px-5 py-3.5 sm:py-4 border rounded-[2px] cursor-pointer transition-colors duration-200 focus-within:outline-2 focus-within:outline-[#F5C400] focus-within:outline-offset-2 ${
        selected
          ? 'bg-[#101C34] border-[#101C34] text-white'
          : 'bg-white border-[#101C34]/15 text-[#101C34] hover:border-[#101C34]/45 hover:bg-[#F6F5F0]/60'
      }`}
    >
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
        className="sr-only"
      />

      {/* Non-color-only selection indicator */}
      <span
        aria-hidden="true"
        className={`mt-0.5 w-5 h-5 shrink-0 rounded-[2px] border flex items-center justify-center transition-colors duration-200 ${
          selected
            ? 'bg-[#F5C400] border-[#F5C400] text-[#101C34]'
            : 'border-[#101C34]/30 bg-transparent text-transparent group-hover:border-[#101C34]/60'
        }`}
      >
        <Check size={13} strokeWidth={2.75} />
      </span>

      <span className="flex-1 min-w-0">
        <span className="flex items-start gap-2.5">
          {icon ? (
            <span className="flex items-center h-[21px] sm:h-[22px] shrink-0">
              <VisaFinderIcon
                icon={icon}
                size={16}
                className={selected ? 'text-[#F5C400]' : 'text-[#4A5262]'}
              />
            </span>
          ) : null}
          <span
            className={`text-[0.95rem] sm:text-[0.98rem] font-medium leading-snug ${
              selected ? 'text-white' : 'text-[#101C34]'
            }`}
          >
            {label}
          </span>
        </span>
        {description ? (
          <span
            className={`block mt-1 text-xs sm:text-[0.84rem] leading-relaxed ${
              selected ? 'text-white/75' : 'text-[#4A5262]'
            }`}
          >
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
