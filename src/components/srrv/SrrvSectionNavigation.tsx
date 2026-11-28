import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SRRV_SECTION_NAV } from '../../data/srrvEditorial';

interface SrrvSectionNavigationProps {
  activeSectionId: string;
  isVisible: boolean;
  topOffset: number;
  onSelectSection: (sectionId: string) => void;
  onConsult: () => void;
}

export function SrrvSectionNavigation({
  activeSectionId,
  isVisible,
  topOffset,
  onSelectSection,
  onConsult,
}: SrrvSectionNavigationProps) {
  const navListRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeBtn = buttonRefs.current[activeSectionId];
    if (activeBtn && navListRef.current && window.innerWidth < 1024) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeSectionId]);

  return (
    <div
      aria-hidden={!isVisible}
      style={{ top: `${topOffset}px` }}
      className={`fixed inset-x-0 z-40 transition-[opacity,transform] duration-250 ease-out ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
    >
      <nav
        aria-label="SRRV guide sections"
        className="bg-[#F6F5F0]/95 backdrop-blur-md border-b border-[#101C34]/12"
      >
        <div className="editorial-container flex items-center justify-between gap-4">
          <div
            ref={navListRef}
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar -mx-2 px-2"
            style={{ scrollbarWidth: 'none' }}
          >
            {SRRV_SECTION_NAV.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    buttonRefs.current[item.id] = el;
                  }}
                  type="button"
                  tabIndex={isVisible ? 0 : -1}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-3 text-xs sm:text-[0.8125rem] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[44px] inline-flex items-center ${
                    isActive
                      ? 'text-[#101C34] font-semibold'
                      : 'text-[#4A5262] hover:text-[#101C34]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="srrv-section-nav-indicator"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-[#F5C400]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            tabIndex={isVisible ? 0 : -1}
            onClick={onConsult}
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.02em] text-[#101C34] hover:text-[#101C34]/75 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-2"
          >
            <span>Speak With Expath</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </div>
  );
}
