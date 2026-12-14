import type { OrbState } from '../types';

interface AiOrbProps {
  state?: OrbState;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-12 w-12', core: 'inset-2', halo: '-inset-3' },
  md: { box: 'h-24 w-24', core: 'inset-3', halo: '-inset-6' },
  lg: { box: 'h-40 w-40 sm:h-48 sm:w-48', core: 'inset-5', halo: '-inset-12' },
};

export function AiOrb({ state = 'idle', size = 'lg', className = '' }: AiOrbProps) {
  const dims = SIZE_MAP[size];

  const sphereAnimClass =
    state === 'listening'
      ? 'orb-listening'
      : state === 'thinking'
      ? 'orb-idle'
      : state === 'speaking'
      ? 'orb-listening'
      : 'orb-idle';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${dims.box} ${className}`}
      aria-hidden="true"
    >
      {/* Deep warm ambient outer halo */}
      <div
        className={`pointer-events-none absolute ${dims.halo} rounded-full transition-opacity duration-300`}
        style={{
          background:
            state === 'listening'
              ? 'radial-gradient(circle, rgba(255,154,0,0.44) 0%, rgba(255,94,0,0.18) 42%, transparent 72%)'
              : state === 'thinking'
              ? 'radial-gradient(circle, rgba(255,122,0,0.48) 0%, rgba(217,56,0,0.2) 45%, transparent 74%)'
              : state === 'speaking'
              ? 'radial-gradient(circle, rgba(255,168,38,0.46) 0%, rgba(255,106,0,0.18) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(255,106,0,0.34) 0%, rgba(194,54,0,0.12) 46%, transparent 72%)',
        }}
      />

      {/* Expanding acoustic / waveform rings when listening or speaking */}
      {(state === 'speaking' || state === 'listening') && (
        <>
          <div className="orb-speak-ring pointer-events-none absolute inset-0 rounded-full border border-orange-400/50" />
          <div
            className="orb-speak-ring pointer-events-none absolute inset-0 rounded-full border border-amber-300/35"
            style={{ animationDelay: '0.65s' }}
          />
        </>
      )}

      {/* Rotating plasma energy arc when thinking */}
      {state === 'thinking' && (
        <div
          className="orb-thinking-ring pointer-events-none absolute -inset-1.5 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255,180,64,0.85) 70deg, rgba(255,106,0,0.15) 140deg, transparent 220deg, rgba(255,138,0,0.65) 300deg, transparent 360deg)',
            maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 1px))',
            WebkitMaskImage:
              'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 1px))',
          }}
        />
      )}

      {/* Main luminous glowing orange sphere */}
      <div
        className={`relative h-full w-full overflow-hidden rounded-full border border-orange-300/25 shadow-[0_0_45px_rgba(255,106,0,0.48),inset_0_0_28px_rgba(255,196,102,0.55)] ${sphereAnimClass}`}
        style={{
          background:
            'radial-gradient(circle at 38% 32%, #fff5d6 0%, #ffb347 18%, #ff6a00 48%, #9a2400 78%, #1c0700 100%)',
        }}
      >
        {/* Inner rotating plasma sheen */}
        <div
          className="orb-thinking-ring absolute -inset-4 opacity-55 mix-blend-screen"
          style={{
            animationDuration: state === 'thinking' ? '3.4s' : '14s',
            background:
              'conic-gradient(from 45deg, transparent 0%, rgba(255,214,140,0.45) 22%, transparent 45%, rgba(255,120,0,0.38) 72%, transparent 100%)',
          }}
        />

        {/* Specular glass rim highlight */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.46) 0%, rgba(255,220,168,0.12) 26%, transparent 56%)',
          }}
        />
      </div>

      {/* Subtle floating light particles on medium and large orbs */}
      {size !== 'sm' && (
        <>
          <span
            className="orb-particle pointer-events-none absolute -top-1 right-3 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_#ff9a00]"
            style={{ animationDelay: '0s' }}
          />
          <span
            className="orb-particle pointer-events-none absolute bottom-2 -left-2 h-1 w-1 rounded-full bg-orange-400 shadow-[0_0_8px_#ff6a00]"
            style={{ animationDelay: '1.1s' }}
          />
          <span
            className="orb-particle pointer-events-none absolute top-1/2 -right-3 h-1 w-1 rounded-full bg-amber-200 shadow-[0_0_8px_#ffb347]"
            style={{ animationDelay: '2.1s' }}
          />
        </>
      )}
    </div>
  );
}
