import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { KeyRound, X, ArrowRight } from 'lucide-react';
import {
  getBadgeColor,
  getPlayerInitials,
  isValidPin,
  sanitizePin,
} from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';

interface PinModalProps {
  playerName: string | null;
  playerIndex: number;
  initialError?: string | null;
  onClose: () => void;
  onSubmitPin: (pin: string) => void;
}

export function PinModal({
  playerName,
  playerIndex,
  initialError,
  onClose,
  onSubmitPin,
}: PinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (playerName) {
      setPin('');
      setError(initialError ?? null);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 90);
      return () => window.clearTimeout(timer);
    }
  }, [playerName, initialError]);

  useEffect(() => {
    if (!playerName) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        soundEngine.playTap();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerName, onClose]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValidPin(pin)) {
      soundEngine.playError();
      setError('Enter all 4 digits of your personal PIN.');
      inputRef.current?.focus();
      return;
    }
    soundEngine.playTap();
    onSubmitPin(pin);
  };

  const badge = playerName ? getBadgeColor(playerName, playerIndex) : null;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {playerName && badge && (
        <motion.div
          key="pin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/65 px-4 py-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playTap();
              onClose();
            }
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pin-modal-title"
            initial={{ scale: 0.84, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.88, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="relative w-full max-w-[360px] rounded-[28px] bg-white p-6 card-ink-lg"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onClose();
              }}
              aria-label="Close PIN prompt"
              className="btn-chunky absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE3CC] text-[#141414]"
            >
              <X className="h-5 w-5 stroke-[2.75]" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-[#141414] shadow-[3px_3px_0_#141414] font-display text-2xl font-bold"
                style={{ backgroundColor: badge.bg, color: badge.text }}
              >
                {getPlayerInitials(playerName)}
              </div>

              <h2
                id="pin-modal-title"
                className="mt-3 font-display text-2xl font-bold text-[#141414] leading-tight"
              >
                {playerName}
              </h2>
              <p className="mt-1 text-sm font-bold text-[#141414]/70">
                Enter your secret 4-digit PIN to unwrap your gift
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5">
              <label htmlFor="personal-pin-input" className="sr-only">
                4-digit personal PIN
              </label>

              {/* Visual 4-digit PIN boxes backed by a real accessible numeric input */}
              <div
                className="relative cursor-text"
                onClick={() => inputRef.current?.focus()}
              >
                <input
                  ref={inputRef}
                  id="personal-pin-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => {
                    const cleaned = sanitizePin(e.target.value);
                    setPin(cleaned);
                    if (error) setError(null);
                  }}
                  aria-label="4-digit personal PIN"
                  className="peer absolute inset-0 h-full w-full opacity-0 cursor-text"
                />
                <div className="grid grid-cols-4 gap-3">
                  {[0, 1, 2, 3].map((slot) => {
                    const digit = pin[slot] ?? '';
                    const isActive =
                      pin.length === slot || (pin.length === 4 && slot === 3);
                    return (
                      <div
                        key={slot}
                        aria-hidden="true"
                        className={`flex h-16 items-center justify-center rounded-2xl border-[3px] border-[#141414] font-display text-3xl font-bold tabular-nums transition-transform ${
                          digit
                            ? 'bg-[#FCE3CC] text-[#141414] shadow-[3px_3px_0_#141414]'
                            : 'bg-[#F8F8F6] text-[#141414]/25'
                        } ${
                          isActive
                            ? 'peer-focus-visible:ring-4 peer-focus-visible:ring-[#8BB5FF] peer-focus:border-[#F03A47] -translate-y-0.5'
                            : ''
                        }`}
                      >
                        {digit || '•'}
                      </div>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-[#141414] bg-[#FFE4E6] px-3 py-2 text-center text-xs font-extrabold text-[#B91C1C]"
                >
                  {error}
                </p>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    onClose();
                  }}
                  className="btn-chunky flex-1 rounded-2xl bg-white px-4 py-3 text-base font-extrabold text-[#141414] whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-chunky flex-[1.4] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F03A47] px-4 py-3 text-base font-extrabold text-white whitespace-nowrap"
                >
                  <KeyRound className="h-4 w-4 stroke-[2.75]" />
                  <span>Unlock Gift</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.75]" />
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
