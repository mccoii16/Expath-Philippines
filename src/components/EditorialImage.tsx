import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  objectPosition?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  aspectClassName?: string;
  caption?: string;
}

export function EditorialImage({
  src,
  alt,
  width,
  height,
  objectPosition,
  className = '',
  imgClassName = '',
  priority = false,
  aspectClassName = '',
  caption,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`relative overflow-hidden ${className}`}>
      <div
        className={`relative w-full h-full overflow-hidden bg-[#101C34] ${aspectClassName}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={objectPosition ? { objectPosition } : undefined}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full min-h-[240px] flex flex-col justify-end p-8 bg-gradient-to-br from-[#101C34] via-[#1B2B4B] to-[#091224] text-white/80">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#F5C400] mb-2">
              Expath Philippines
            </span>
            <span className="font-serif text-xl italic text-white/90">
              {alt}
            </span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-xs text-[#4A5262] tracking-wide">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
