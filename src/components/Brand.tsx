import logoUrl from '../assets/neolink-cropped.png';

type BrandProps = {
  compact?: boolean;
  hero?: boolean;
  markOnly?: boolean;
};

export function Brand({ compact = false, hero = false, markOnly = false }: BrandProps) {
  const logoClass = hero
    ? 'h-20 w-20 rounded-full bg-white object-contain'
    : compact
      ? 'h-12 w-12 rounded-full bg-white object-contain'
      : 'h-16 w-16 rounded-full bg-white object-contain md:h-20 md:w-20';
  const textClass = hero
    ? 'text-[46px] font-black leading-none tracking-normal text-white'
    : compact
      ? 'text-2xl font-black tracking-normal text-white'
      : 'text-4xl font-black tracking-normal text-white md:text-6xl';

  return (
    <div className="flex items-center gap-4">
      <img
        alt="NeoLink"
        className={logoClass}
        src={logoUrl}
      />
      {!markOnly && (
        <div>
          <div className={textClass}>
            NeoLink
          </div>
          {!compact && !hero && <div className="mt-1 text-sm font-medium uppercase tracking-[0.28em] text-white/50">smart screen bridge</div>}
        </div>
      )}
    </div>
  );
}
