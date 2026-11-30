import { useRef, type ReactNode, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

interface MagneticButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  variant?: 'yellow' | 'navy' | 'outline-light' | 'outline-dark';
  showArrow?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<
  NonNullable<MagneticButtonProps['variant']>,
  string
> = {
  yellow:
    'bg-[#F5C400] text-[#101C34] hover:bg-[#E0B200] border border-[#F5C400]',
  navy: 'bg-[#101C34] text-white hover:bg-[#1B2B4B] border border-[#101C34]',
  'outline-light':
    'bg-transparent text-white border border-white/40 hover:border-white hover:bg-white/10',
  'outline-dark':
    'bg-transparent text-[#101C34] border border-[#101C34]/30 hover:border-[#101C34] hover:bg-[#101C34] hover:text-white',
};

export function MagneticButton({
  children,
  to,
  href,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'yellow',
  showArrow = true,
  className = '',
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate3d(${relX * 0.14}px, ${relY * 0.18}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  const baseClass = `group inline-flex items-center justify-center gap-2.5 min-h-[44px] min-w-[44px] max-w-full px-6 py-3.5 text-[0.875rem] font-medium tracking-[0.02em] text-center sm:whitespace-nowrap shrink-0 rounded-[2px] transition-[background-color,color,border-color,transform] duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {showArrow ? (
        <ArrowUpRight
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        to={to}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={baseClass}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    const isExternal = /^https?:\/\//i.test(href);
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={baseClass}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={baseClass}
    >
      {content}
    </button>
  );
}
