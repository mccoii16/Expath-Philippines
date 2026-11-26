import { OFFICIAL_ASSETS } from '../data/brand';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'header' | 'mobile' | 'footer' | 'compact';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  header: 'h-8 sm:h-9 lg:h-10 w-auto',
  mobile: 'h-8 w-auto',
  footer: 'h-11 sm:h-12 w-auto',
  compact: 'h-8 sm:h-9 w-auto',
};

export function BrandLogo({
  variant = 'dark',
  size = 'header',
  className = '',
}: BrandLogoProps) {
  const src =
    variant === 'light'
      ? OFFICIAL_ASSETS.logo.whiteSrc
      : OFFICIAL_ASSETS.logo.src;

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src={src}
        alt={OFFICIAL_ASSETS.logo.alt}
        width={OFFICIAL_ASSETS.logo.width}
        height={OFFICIAL_ASSETS.logo.height}
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        className={`${SIZE_CLASSES[size]} block object-contain`}
      />
    </span>
  );
}
