import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Gift,
  Lock,
  Loader2,
  KeyRound,
  AlertCircle,
  Check,
} from 'lucide-react';
import { revealSecretSanta } from '../services/santaApi';
import { soundEngine } from '../utils/sound';
import { ChristmasGiftIllustration } from './ChristmasGiftIllustration';

interface RevealScreenProps {
  roomCode: string;
  playerName: string;
  pin: string;
  onBackToLobby: (wasRevealed: boolean) => void;
  onRetryPin: (errorMessage: string) => void;
  onLockForever: () => void;
}

export function RevealScreen({
  roomCode,
  playerName,
  pin,
  onBackToLobby,
  onRetryPin,
  onLockForever,
}: RevealScreenProps) {
  const [revealedMatch, setRevealedMatch] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  // Ensure sensitive match is wiped on unmount
  useEffect(() => {
    return () => {
      setRevealedMatch(null);
    };
  }, []);

  const triggerFestiveConfetti = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const colors = ['#F03A47', '#F4C542', '#8BB5FF', '#FFFFFF', '#FF7A2F', '#8C52FF'];
    confetti({
      particleCount: 85,
      spread: 78,
      origin: { y: 0.56 },
      colors,
      ticks: 200,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 55,
        origin: { x: 0.12, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 55,
        origin: { x: 0.88, y: 0.65 },
        colors,
      });
    }, 170);
  };

  const handleOpenGift = async () => {
    if (isLoading || revealedMatch !== null) return;
    setError(null);
    setIsLoading(true);
    soundEngine.playTap();

    try {
      const assignedName = await revealSecretSanta(roomCode, playerName, pin);
      setRevealedMatch(assignedName);
      soundEngine.playRevealJingle();
      triggerFestiveConfetti();
    } catch (err) {
      soundEngine.playError();
      setShakeCount((c) => c + 1);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not open this gift. Check your PIN and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLockForever = () => {
    soundEngine.playLock();
    // Immediately wipe secret name from screen state before returning to lobby
    setRevealedMatch(null);
    onLockForever();
  };

  const isRevealed = revealedMatch !== null;

  return (
    <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[540px] flex-col px-4 sm:px-6 pt-5 pb-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 pr-14">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            const alreadyOpened = revealedMatch !== null;
            setRevealedMatch(null);
            onBackToLobby(alreadyOpened);
          }}
          className="btn-chunky inline-flex h-11 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-extrabold text-[#141414] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.75]" />
          <span>Lobby</span>
        </button>

        <span className="font-display text-base font-bold tracking-wider text-white drop-shadow-[0_2px_0_#141414]">
          {roomCode}
        </span>
      </div>

      {/* Centerpiece: Fanned 3-Card Deck */}
      <div className="flex flex-1 flex-col items-center justify-center pt-14 sm:pt-16 pb-4">
        <div className="relative mx-auto flex w-full max-w-[292px] sm:max-w-[348px] items-center justify-center">
          {/* Left Tilted Frosted Background Card (-11deg) */}
          <motion.div
            aria-hidden="true"
            initial={{ rotate: 0, opacity: 0 }}
            animate={{ rotate: -11, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20, delay: 0.05 }}
            className="pointer-events-none absolute inset-0 rounded-[30px] border-[3px] border-[#141414]/65 bg-white/30 backdrop-blur-sm shadow-[0_12px_28px_rgba(20,20,20,0.16)] origin-bottom"
          />

          {/* Right Tilted Frosted Background Card (+11deg) */}
          <motion.div
            aria-hidden="true"
            initial={{ rotate: 0, opacity: 0 }}
            animate={{ rotate: 11, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20, delay: 0.08 }}
            className="pointer-events-none absolute inset-0 rounded-[30px] border-[3px] border-[#141414]/65 bg-white/30 backdrop-blur-sm shadow-[0_12px_28px_rgba(20,20,20,0.16)] origin-bottom"
          />

          {/* Front Hero Card: Warm Peach-Cream (#FCE3CC), 30px corners */}
          <motion.div
            key={shakeCount}
            initial={shakeCount > 0 ? { x: -10 } : { scale: 0.92, y: 20, opacity: 0 }}
            animate={
              shakeCount > 0
                ? { x: [0, -10, 10, -7, 7, 0] }
                : { scale: 1, y: 0, opacity: 1 }
            }
            transition={
              shakeCount > 0
                ? { duration: 0.36 }
                : { type: 'spring', stiffness: 300, damping: 22 }
            }
            className="relative z-10 w-full"
          >
            <button
              type="button"
              onClick={handleOpenGift}
              disabled={isLoading || isRevealed}
              aria-label={
                isRevealed
                  ? `Your Secret Santa is ${revealedMatch}`
                  : `Tap to open Secret Santa gift for ${playerName}`
              }
              data-testid="reveal-hero-card"
              className={`group relative flex h-[404px] sm:h-[444px] w-full flex-col justify-between overflow-visible rounded-[30px] border-[3.5px] border-[#141414] bg-[#FCE3CC] px-5 pt-4 pb-6 sm:px-6 text-left shadow-[0_18px_36px_rgba(20,20,20,0.22),5px_5px_0_#141414] transition-transform ${
                !isRevealed && !isLoading
                  ? 'cursor-pointer hover:-translate-y-1 active:translate-y-0.5'
                  : 'cursor-default'
              }`}
            >
              {/* Top 65%: Plump Illustrated Christmas Gift on Snow popping slightly above top edge */}
              <div className="relative flex h-[64%] w-full items-end justify-center overflow-visible">
                <ChristmasGiftIllustration
                  isRevealed={isRevealed}
                  isLoading={isLoading}
                />
              </div>

              {/* Bottom 35%: Left Name/Match + Right 44px Circular White Icon Button */}
              <div className="relative z-10 flex h-[34%] w-full items-end justify-between gap-3 pt-2">
                <div className="min-w-0 flex-1">
                  <AnimatePresence mode="wait">
                    {!isRevealed ? (
                      <motion.div
                        key="pre-reveal-text"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.18 }}
                      >
                        <p className="truncate font-display text-3xl sm:text-[2.1rem] font-bold leading-tight text-[#141414]">
                          {playerName}
                        </p>
                        <p className="mt-1 text-base font-extrabold text-[#141414]/70">
                          {isLoading ? 'Unwrapping gift...' : 'Tap to open'}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="post-reveal-text"
                        initial={{ opacity: 0, scale: 0.72, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                      >
                        <p
                          data-testid="revealed-match-name"
                          className="break-words font-display text-4xl sm:text-[2.85rem] font-bold leading-[1.02] text-[#141414]"
                        >
                          {revealedMatch}
                        </p>
                        <p className="mt-1.5 text-sm font-black tracking-wide text-[#F03A47] uppercase">
                          Your Secret Santa
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Crisp White 44px Circular Icon Button */}
                <span
                  aria-hidden="true"
                  className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[3px] border-[#141414] bg-white text-[#141414] shadow-[2px_2px_0_#141414] transition-transform ${
                    !isRevealed && !isLoading
                      ? 'group-hover:scale-105 group-active:translate-x-[2px] group-active:translate-y-[2px] group-active:shadow-none'
                      : ''
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin stroke-[2.75]" />
                  ) : isRevealed ? (
                    <Check className="h-5 w-5 stroke-[3] text-[#1B5E4A]" />
                  ) : (
                    <Gift className="h-5 w-5 stroke-[2.6] text-[#F03A47]" />
                  )}
                </span>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Inline Error State (e.g. Wrong PIN) with Quick Re-enter PIN Action */}
        <AnimatePresence>
          {error && !isRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="mt-7 w-full max-w-[356px] rounded-2xl border-[3px] border-[#141414] bg-[#FFE4E6] p-4 shadow-[4px_4px_0_#141414]"
            >
              <div className="flex items-start gap-2.5 text-sm font-extrabold text-[#991B1B]">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.6]" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onRetryPin(error);
                }}
                className="btn-chunky mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F4C542] px-4 py-2.5 text-sm font-extrabold text-[#141414]"
              >
                <KeyRound className="h-4 w-4 stroke-[2.75]" />
                <span>Re-enter PIN</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Big Chunky "Got It - Lock Forever" Button After Reveal */}
        <AnimatePresence>
          {isRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22, delay: 0.12 }}
              className="mt-8 w-full max-w-[356px]"
            >
              <button
                type="button"
                onClick={handleLockForever}
                className="btn-chunky flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F03A47] px-6 py-3.5 font-display text-xl sm:text-2xl font-bold text-white"
              >
                <Lock className="h-5 w-5 stroke-[2.8]" />
                <span>Got It - Lock Forever</span>
              </button>
              <p className="mt-2.5 text-center text-xs font-extrabold text-white/95 drop-shadow-[0_1px_0_rgba(20,20,20,0.45)]">
                Memorize your match! Tapping above wipes the screen and locks your spot.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
