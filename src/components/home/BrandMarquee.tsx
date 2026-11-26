const MARQUEE_WORDS = ['LIVE', 'WORK', 'RETIRE', 'EXPLORE', 'BELONG'];

export function BrandMarquee() {
  const repeated = [...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS];

  return (
    <section
      aria-label="Life in the Philippines themes"
      className="bg-[#F6F5F0] border-b border-[#101C34]/12 py-8 sm:py-11 overflow-hidden"
    >
      <div className="marquee-track flex items-center">
        {repeated.map((word, index) => {
          const isOutlined = index % 2 === 1;
          return (
            <div
              key={`${word}-${index}`}
              className="flex items-center shrink-0"
            >
              <span
                className={`text-[clamp(2.4rem,5.2vw,4.8rem)] font-medium tracking-[-0.02em] leading-none px-6 sm:px-10 select-none ${
                  isOutlined ? 'text-stroke-navy' : 'text-[#101C34]'
                }`}
              >
                {word}
              </span>
              <span
                aria-hidden="true"
                className="w-8 sm:w-12 h-[1px] bg-[#101C34]/25 shrink-0"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
