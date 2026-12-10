import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export function PeekingSantaPoster() {
  const [pupilOffset, setPupilOffset] = useState({ x: 3.5, y: 0.5 });

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      setPupilOffset({
        x: Math.max(-5, Math.min(5, nx * 5)),
        y: Math.max(-3, Math.min(3, ny * 3)),
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      className="relative mx-auto w-full max-w-[340px] sm:max-w-[376px] pt-[84px] sm:pt-[94px] select-none"
    >
      {/* Sneaky Santa Hat & Peeking Eyes perched over the top edge of the poster */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-20 w-[264px] sm:w-[290px]"
      >
        <svg
          viewBox="0 0 280 124"
          className="w-full h-auto overflow-visible drop-shadow-[0_3px_0_#141414]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Floppy Red Santa Hat body */}
          <path
            d="M72 64 C78 24, 118 8, 168 14 C205 18, 224 38, 236 58 C222 61, 206 54, 198 46 C188 55, 188 64, 194 68 Z"
            fill="#F03A47"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Subtle highlight curve on hat */}
          <path
            d="M96 42 C110 24, 140 20, 164 24"
            stroke="#FF7B84"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Fluffy White Pom-Pom drooping right */}
          <circle
            cx="244"
            cy="60"
            r="16"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4.5"
          />
          {/* Fluffy Scalloped White Hat Trim */}
          <path
            d="M64 66 C64 56, 78 52, 92 55 C106 49, 126 48, 140 53 C156 48, 178 50, 190 56 C204 54, 214 60, 212 70 C210 78, 196 81, 184 78 C164 81, 118 81, 92 78 C76 80, 64 76, 64 66 Z"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Peeking Forehead / Face Band right above poster edge */}
          <path
            d="M84 78 L194 78 L194 114 L84 114 Z"
            fill="#FCE3CC"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Left & Right Sneaky Wide Cartoon Eyes */}
          <ellipse
            cx="116"
            cy="97"
            rx="16.5"
            ry="13.5"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <ellipse
            cx="162"
            cy="97"
            rx="16.5"
            ry="13.5"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />

          {/* Pupils tracking pointer subtly */}
          <circle
            cx={116 + pupilOffset.x}
            cy={98 + pupilOffset.y}
            r="6.2"
            fill="#141414"
          />
          <circle
            cx={118 + pupilOffset.x}
            cy={95.5 + pupilOffset.y}
            r="2"
            fill="#FFFFFF"
          />

          <circle
            cx={162 + pupilOffset.x}
            cy={98 + pupilOffset.y}
            r="6.2"
            fill="#141414"
          />
          <circle
            cx={164 + pupilOffset.x}
            cy={95.5 + pupilOffset.y}
            r="2"
            fill="#FFFFFF"
          />

          {/* Cheeky lowered squinting eyelids */}
          <path
            d="M99 89 Q116 83 133 89"
            stroke="#141414"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M145 89 Q162 83 179 89"
            stroke="#141414"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Rosy button nose peeking right on the rim */}
          <ellipse
            cx="139"
            cy="110"
            rx="9"
            ry="6.5"
            fill="#F03A47"
            stroke="#141414"
            strokeWidth="3.8"
          />
        </svg>
      </div>

      {/* Left Gripping Cartoon Hand wrapping over the poster frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-4 sm:-left-5 top-[154px] sm:top-[168px] z-30 w-11 sm:w-12"
      >
        <svg viewBox="0 0 56 84" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Red Cuff */}
          <rect
            x="2"
            y="18"
            width="16"
            height="48"
            rx="8"
            fill="#F03A47"
            stroke="#141414"
            strokeWidth="4"
          />
          {/* White Glove Fingers curling over the left border */}
          <rect
            x="14"
            y="12"
            width="34"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="16"
            y="27"
            width="36"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="15"
            y="42"
            width="35"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="12"
            y="57"
            width="31"
            height="15"
            rx="7.5"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
        </svg>
      </div>

      {/* Right Gripping Cartoon Hand wrapping over the poster frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 sm:-right-5 top-[154px] sm:top-[168px] z-30 w-11 sm:w-12 -scale-x-100"
      >
        <svg viewBox="0 0 56 84" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect
            x="2"
            y="18"
            width="16"
            height="48"
            rx="8"
            fill="#F03A47"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="14"
            y="12"
            width="34"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="16"
            y="27"
            width="36"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="15"
            y="42"
            width="35"
            height="16"
            rx="8"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
          <rect
            x="12"
            y="57"
            width="31"
            height="15"
            rx="7.5"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4"
          />
        </svg>
      </div>

      {/* Crisp White Poster Card Frame with Thick Ink Outline & Hard Shadow */}
      <div className="relative z-10 rounded-[30px] bg-white p-3 sm:p-3.5 border-[4px] border-[#141414] shadow-[7px_7px_0_#141414]">
        <div className="relative overflow-hidden rounded-[20px] bg-[#1B5E4A] border-[3.5px] border-[#141414] px-5 pt-7 pb-6 text-center">
          {/* Subtle Retro Halftone / Sunburst Graphic Accents */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 220"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            preserveAspectRatio="xMidYMid slice"
          >
            <g fill="#F4C542">
              <circle cx="32" cy="30" r="4" />
              <circle cx="288" cy="34" r="4" />
              <circle cx="44" cy="184" r="3.5" />
              <circle cx="276" cy="176" r="4" />
              <path d="M276 74 L280 84 L290 88 L280 92 L276 102 L272 92 L262 88 L272 84 Z" />
              <path d="M40 94 L43 102 L51 105 L43 108 L40 116 L37 108 L29 105 L37 102 Z" />
            </g>
            <g stroke="#8BB5FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65">
              <line x1="252" y1="22" x2="252" y2="34" />
              <line x1="246" y1="28" x2="258" y2="28" />
              <line x1="66" y1="36" x2="66" y2="48" />
              <line x1="60" y1="42" x2="72" y2="42" />
            </g>
          </svg>

          {/* Cheeky Retro Typography Lockup */}
          <h1 className="relative z-10 flex flex-col items-center justify-center leading-none">
            <span
              className="font-script text-[2.95rem] sm:text-[3.35rem] text-[#F4C542] -rotate-6 -mb-3 sm:-mb-4 tracking-wide"
              style={{
                WebkitTextStroke: '2px #141414',
                paintOrder: 'stroke fill',
                textShadow: '3px 4px 0 #141414',
              }}
            >
              Secret
            </span>
            <span
              className="font-display font-bold text-[3.85rem] sm:text-[4.45rem] tracking-wider text-white uppercase"
              style={{
                WebkitTextStroke: '3.5px #141414',
                paintOrder: 'stroke fill',
                textShadow: '4px 5px 0 #141414',
              }}
            >
              SANTA
            </span>
          </h1>

          {/* Retro Jingle Bells & Holly Vector Accent */}
          <div aria-hidden="true" className="relative z-10 mt-3 flex items-center justify-center gap-3">
            <span className="h-[3px] w-10 rounded-full bg-[#8BB5FF]/70" />
            <svg width="56" height="32" viewBox="0 0 64 36" fill="none">
              {/* Holly Leaves */}
              <path
                d="M32 10 C22 2, 10 6, 8 15 C16 14, 23 17, 32 14 Z"
                fill="#4D9A7F"
                stroke="#141414"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M32 10 C42 2, 54 6, 56 15 C48 14, 41 17, 32 14 Z"
                fill="#4D9A7F"
                stroke="#141414"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Twin Golden Jingle Bells */}
              <circle
                cx="22"
                cy="23"
                r="10"
                fill="#F4C542"
                stroke="#141414"
                strokeWidth="3"
              />
              <line x1="15" y1="25" x2="29" y2="21" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="22" cy="23" r="2.2" fill="#141414" />

              <circle
                cx="42"
                cy="23"
                r="10"
                fill="#F4C542"
                stroke="#141414"
                strokeWidth="3"
              />
              <line x1="35" y1="21" x2="49" y2="25" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="42" cy="23" r="2.2" fill="#141414" />

              {/* Coral Holly Berry Center */}
              <circle
                cx="32"
                cy="12"
                r="4.5"
                fill="#F03A47"
                stroke="#141414"
                strokeWidth="2.5"
              />
            </svg>
            <span className="h-[3px] w-10 rounded-full bg-[#8BB5FF]/70" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
