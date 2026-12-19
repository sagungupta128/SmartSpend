import { useTabVisibility } from '../../hooks/useTabVisibility.js';

const CoinDisc = ({ symbol = '₹', sizeClass = 'h-14 w-14 text-lg', className = '' }) => (
  <div
    className={`relative flex items-center justify-center rounded-full border border-white/60 bg-gradient-to-br from-[#F3E9F7] via-[#D8CCE2] to-[#9E8BA9] shadow-[0_14px_28px_rgba(51,43,57,0.16),inset_0_2px_4px_rgba(255,255,255,0.75)] dark:border-[#E5CFA9]/50 dark:from-[#E5C99F] dark:via-[#C5A477] dark:to-[#7D6340] dark:shadow-[0_16px_30px_rgba(0,0,0,0.4),inset_0_2px_4px_rgba(255,248,232,0.55)] ${sizeClass} ${className}`}
  >
    <div className="flex h-[74%] w-[74%] items-center justify-center rounded-full border border-[#76647F]/30 bg-white/25 font-bold text-[#604D6A] dark:border-[#101B20]/25 dark:bg-[#101B20]/10 dark:text-[#1C2B30]">
      {symbol}
    </div>
  </div>
);

export const FloatingCoins = ({ variant = 'hero' }) => {
  const isTabVisible = useTabVisibility();

  const coins =
    variant === 'auth'
      ? [
          { symbol: '₹', pos: 'top-10 left-8', anim: 'animate-coin-a', size: 'h-12 w-12 text-base' },
          { symbol: '$', pos: 'bottom-12 right-10', anim: 'animate-coin-b', size: 'h-14 w-14 text-lg' },
          { symbol: '€', pos: 'top-1/2 right-8', anim: 'animate-coin-a', size: 'h-10 w-10 text-sm' },
        ]
      : [
          { symbol: '₹', pos: 'top-6 left-4 sm:left-10', anim: 'animate-coin-a', size: 'h-14 w-14 text-lg' },
          { symbol: '$', pos: 'top-14 right-6 sm:right-14', anim: 'animate-coin-b', size: 'h-16 w-16 text-xl' },
          { symbol: '€', pos: 'bottom-10 left-10 sm:left-20', anim: 'animate-coin-b', size: 'h-11 w-11 text-sm' },
          { symbol: '£', pos: 'bottom-6 right-8 sm:right-24', anim: 'animate-coin-a', size: 'h-12 w-12 text-base' },
        ];

  return (
    <div
      aria-hidden="true"
      style={{ perspective: '900px' }}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        !isTabVisible ? 'animations-paused' : ''
      }`}
    >
      {coins.map((c, idx) => (
        <div key={idx} className={`anim-decorative absolute ${c.pos} ${c.anim}`}>
          <CoinDisc symbol={c.symbol} sizeClass={c.size} />
        </div>
      ))}
    </div>
  );
};
