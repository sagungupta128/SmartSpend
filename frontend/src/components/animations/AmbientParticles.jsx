import { useTabVisibility } from '../../hooks/useTabVisibility.js';

const PARTICLES = [
  { size: 'h-2 w-2', top: '12%', left: '8%', anim: 'animate-particle-a', opacity: 'opacity-35' },
  { size: 'h-1.5 w-1.5', top: '24%', left: '86%', anim: 'animate-particle-b', opacity: 'opacity-30' },
  { size: 'h-2.5 w-2.5', top: '42%', left: '16%', anim: 'animate-particle-c', opacity: 'opacity-25' },
  { size: 'h-1.5 w-1.5', top: '58%', left: '78%', anim: 'animate-particle-a', opacity: 'opacity-35' },
  { size: 'h-2 w-2', top: '74%', left: '28%', anim: 'animate-particle-b', opacity: 'opacity-25' },
  { size: 'h-1.5 w-1.5', top: '82%', left: '66%', anim: 'animate-particle-c', opacity: 'opacity-30' },
  { size: 'h-3 w-3', top: '18%', left: '54%', anim: 'animate-particle-b', opacity: 'opacity-20' },
  { size: 'h-2 w-2', top: '64%', left: '91%', anim: 'animate-particle-a', opacity: 'opacity-25' },
  { size: 'h-1.5 w-1.5', top: '88%', left: '11%', anim: 'animate-particle-c', opacity: 'opacity-30' },
];

export const AmbientParticles = ({ className = '' }) => {
  const isTabVisible = useTabVisibility();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${
        !isTabVisible ? 'animations-paused' : ''
      } ${className}`}
    >
      {/* Soft ambient glass atmosphere */}
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#E2D9E8]/55 blur-3xl dark:bg-[#397C78]/15" />
      <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#B3A3BC]/30 blur-3xl dark:bg-[#C5A477]/10" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#E2D9E8]/40 blur-3xl dark:bg-[#78AFA3]/10" />

      {/* Drifting subtle glowing particles */}
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{ top: p.top, left: p.left }}
          className={`anim-decorative absolute rounded-full ${p.size} ${p.anim} ${p.opacity} bg-[#76647F] shadow-[0_0_12px_rgba(118,100,127,0.35)] dark:bg-[#C5A477] dark:shadow-[0_0_12px_rgba(197,164,119,0.4)]`}
        />
      ))}
    </div>
  );
};
