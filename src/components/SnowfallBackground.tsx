import type { CSSProperties } from 'react';

interface FlakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  variant: 'dot' | 'star';
}

const SNOWFLAKES: FlakeSpec[] = [
  { id: 1, left: '6%', size: 8, duration: '13s', delay: '-2s', drift: '22px', opacity: 0.55, variant: 'dot' },
  { id: 2, left: '14%', size: 14, duration: '16s', delay: '-7s', drift: '-18px', opacity: 0.48, variant: 'star' },
  { id: 3, left: '23%', size: 6, duration: '11s', delay: '-4s', drift: '16px', opacity: 0.5, variant: 'dot' },
  { id: 4, left: '32%', size: 12, duration: '15s', delay: '-10s', drift: '-24px', opacity: 0.42, variant: 'star' },
  { id: 5, left: '41%', size: 7, duration: '12s', delay: '-1s', drift: '20px', opacity: 0.6, variant: 'dot' },
  { id: 6, left: '52%', size: 15, duration: '18s', delay: '-12s', drift: '-14px', opacity: 0.4, variant: 'star' },
  { id: 7, left: '63%', size: 8, duration: '14s', delay: '-6s', drift: '28px', opacity: 0.52, variant: 'dot' },
  { id: 8, left: '72%', size: 13, duration: '17s', delay: '-3s', drift: '-22px', opacity: 0.45, variant: 'star' },
  { id: 9, left: '81%', size: 6, duration: '11.5s', delay: '-9s', drift: '14px', opacity: 0.55, variant: 'dot' },
  { id: 10, left: '89%', size: 14, duration: '15.5s', delay: '-5s', drift: '-20px', opacity: 0.46, variant: 'star' },
  { id: 11, left: '95%', size: 7, duration: '13.5s', delay: '-11s', drift: '-12px', opacity: 0.5, variant: 'dot' },
  { id: 12, left: '28%', size: 9, duration: '19s', delay: '-14s', drift: '26px', opacity: 0.35, variant: 'dot' },
  { id: 13, left: '68%', size: 11, duration: '16.5s', delay: '-8s', drift: '-16px', opacity: 0.4, variant: 'star' },
  { id: 14, left: '47%', size: 7, duration: '12.5s', delay: '-15s', drift: '18px', opacity: 0.48, variant: 'dot' },
];

export function SnowfallBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          '--flake-duration': flake.duration,
          '--flake-delay': flake.delay,
          '--flake-drift': flake.drift,
          '--flake-opacity': flake.opacity,
        } as CSSProperties;

        return (
          <div
            key={flake.id}
            className="snowflake absolute top-0"
            style={style}
          >
            {flake.variant === 'dot' ? (
              <div
                className="rounded-full bg-white"
                style={{ width: flake.size, height: flake.size }}
              />
            ) : (
              <svg
                width={flake.size}
                height={flake.size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="4.9" y1="4.9" x2="19.1" y2="19.1" />
                <line x1="19.1" y1="4.9" x2="4.9" y2="19.1" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
