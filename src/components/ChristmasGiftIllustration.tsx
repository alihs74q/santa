import { motion } from 'motion/react';

interface ChristmasGiftIllustrationProps {
  isRevealed: boolean;
  isLoading: boolean;
}

export function ChristmasGiftIllustration({
  isRevealed,
  isLoading,
}: ChristmasGiftIllustrationProps) {
  return (
    <div className="relative flex flex-col items-center justify-end w-full h-full select-none pointer-events-none overflow-visible">
      {/* Plump Illustrated Gift Box popping playfully above the top edge of the peach-cream card */}
      <motion.div
        animate={
          isLoading
            ? { rotate: [-4, 4, -4, 4, 0], scale: [1, 1.04, 0.98, 1.03, 1] }
            : isRevealed
              ? { y: [0, -4, 0] }
              : { y: [0, -5, 0] }
        }
        transition={
          isLoading
            ? { duration: 0.45, repeat: Infinity }
            : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative z-10 -mt-28 sm:-mt-32 w-[238px] sm:w-[266px]"
      >
        <svg
          viewBox="0 0 240 260"
          className="w-full h-auto overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Snow Mound underneath the gift */}
          <path
            d="M12 238 C22 214, 68 206, 120 208 C172 206, 218 214, 228 238 C231 245, 224 252, 214 252 L26 252 C16 252, 9 245, 12 238 Z"
            fill="#FFFFFF"
            stroke="#141414"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M36 240 C66 230, 174 230, 204 240"
            stroke="#8BB5FF"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Sneaky Peeking Santa Eyes cleanly ABOVE the gift bow BEFORE opening */}
          {!isRevealed && (
            <motion.g
              initial={{ opacity: 1, y: 0 }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Floppy Mini Santa Hat peeking above the card top edge */}
              <path
                d="M72 44 C82 10, 120 2, 158 12 C180 18, 194 34, 202 48 C186 48, 174 42, 165 36 L162 48 Z"
                fill="#F03A47"
                stroke="#141414"
                strokeWidth="4.2"
                strokeLinejoin="round"
              />
              <path
                d="M94 28 C108 16, 134 14, 152 18"
                stroke="#FF7B84"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle
                cx="206"
                cy="48"
                r="11.5"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="4"
              />
              <rect
                x="66"
                y="40"
                width="108"
                height="18"
                rx="9"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="4"
              />

              {/* Peeking face strip & wide sneaky eyes cleanly above bow */}
              <rect
                x="78"
                y="57"
                width="84"
                height="34"
                rx="8"
                fill="#FCE3CC"
                stroke="#141414"
                strokeWidth="4"
              />
              <ellipse
                cx="102"
                cy="72"
                rx="12.5"
                ry="10"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="3.5"
              />
              <ellipse
                cx="138"
                cy="72"
                rx="12.5"
                ry="10"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="3.5"
              />
              <circle cx="105" cy="72.5" r="4.8" fill="#141414" />
              <circle cx="141" cy="72.5" r="4.8" fill="#141414" />
              <circle cx="106.8" cy="70.5" r="1.7" fill="#FFFFFF" />
              <circle cx="142.8" cy="70.5" r="1.7" fill="#FFFFFF" />
              {/* Cheeky squinting brow line */}
              <path d="M89 65 Q102 60 115 65" stroke="#141414" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M125 65 Q138 60 151 65" stroke="#141414" strokeWidth="3.2" strokeLinecap="round" />
              {/* Little rosy button nose */}
              <ellipse
                cx="120"
                cy="84"
                rx="7"
                ry="5"
                fill="#F03A47"
                stroke="#141414"
                strokeWidth="3.2"
              />
            </motion.g>
          )}

          {/* Burst Stars & Ribbons popping out AFTER reveal */}
          {isRevealed && (
            <motion.g
              initial={{ scale: 0.2, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 16 }}
            >
              <line x1="120" y1="88" x2="120" y2="42" stroke="#F4C542" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="92" y1="98" x2="62" y2="62" stroke="#F03A47" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="148" y1="98" x2="178" y2="62" stroke="#8BB5FF" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="72" y1="120" x2="36" y2="108" stroke="#8C52FF" strokeWidth="5" strokeLinecap="round" />
              <line x1="168" y1="120" x2="204" y2="108" stroke="#FF7A2F" strokeWidth="5" strokeLinecap="round" />

              {/* Popping Golden Star */}
              <path
                d="M120 44 L126 60 L143 62 L130 73 L134 90 L120 81 L106 90 L110 73 L97 62 L114 60 Z"
                fill="#F4C542"
                stroke="#141414"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <circle cx="56" cy="84" r="6.5" fill="#8BB5FF" stroke="#141414" strokeWidth="3.2" />
              <circle cx="186" cy="82" r="6.5" fill="#F03A47" stroke="#141414" strokeWidth="3.2" />
              <rect
                x="158"
                y="46"
                width="13"
                height="13"
                rx="3"
                transform="rotate(18 158 46)"
                fill="#F4C542"
                stroke="#141414"
                strokeWidth="3.2"
              />
              <rect
                x="66"
                y="44"
                width="12"
                height="12"
                rx="3"
                transform="rotate(-22 66 44)"
                fill="#4D9A7F"
                stroke="#141414"
                strokeWidth="3.2"
              />
            </motion.g>
          )}

          {/* Gift Box Base (Plump & rounded comic silhouette) */}
          <rect
            x="44"
            y="130"
            width="152"
            height="96"
            rx="18"
            fill="#F03A47"
            stroke="#141414"
            strokeWidth="4.5"
          />
          <circle cx="68" cy="156" r="5.2" fill="#FF7B84" />
          <circle cx="68" cy="198" r="5.2" fill="#FF7B84" />
          <circle cx="172" cy="156" r="5.2" fill="#FF7B84" />
          <circle cx="172" cy="198" r="5.2" fill="#FF7B84" />
          <circle cx="86" cy="177" r="4.2" fill="#FF7B84" />
          <circle cx="154" cy="177" r="4.2" fill="#FF7B84" />

          {/* Vertical & Horizontal Mustard Gold Ribbons */}
          <rect
            x="103"
            y="130"
            width="34"
            height="96"
            fill="#F4C542"
            stroke="#141414"
            strokeWidth="4.5"
          />
          <rect
            x="44"
            y="167"
            width="152"
            height="22"
            fill="#F4C542"
            stroke="#141414"
            strokeWidth="4"
          />

          {/* Dark Interior Shadow when opened */}
          {isRevealed && <ellipse cx="120" cy="130" rx="68" ry="11" fill="#141414" />}

          {/* Animated Gift Lid + Big Floppy Bow */}
          <motion.g
            animate={
              isRevealed
                ? { y: -62, x: 26, rotate: 24 }
                : { y: 0, x: 0, rotate: 0 }
            }
            transition={{ type: 'spring', stiffness: 240, damping: 16 }}
            style={{ originX: '120px', originY: '116px' }}
          >
            {/* Left Ribbon Bow Loop */}
            <path
              d="M118 104 C90 82, 64 92, 71 108 C76 118, 101 114, 118 110 Z"
              fill="#F4C542"
              stroke="#141414"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Right Ribbon Bow Loop */}
            <path
              d="M122 104 C150 82, 176 92, 169 108 C164 118, 139 114, 122 110 Z"
              fill="#F4C542"
              stroke="#141414"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle
              cx="120"
              cy="106"
              r="9.5"
              fill="#FF7A2F"
              stroke="#141414"
              strokeWidth="4"
            />

            {/* Plump Lid Box */}
            <rect
              x="34"
              y="106"
              width="172"
              height="32"
              rx="11"
              fill="#F03A47"
              stroke="#141414"
              strokeWidth="4.5"
            />
            <rect
              x="103"
              y="106"
              width="34"
              height="32"
              fill="#F4C542"
              stroke="#141414"
              strokeWidth="4.5"
            />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}
