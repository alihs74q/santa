import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Ticket, Shuffle } from 'lucide-react';
import { PeekingSantaPoster } from './PeekingSantaPoster';
import { soundEngine } from '../utils/sound';

interface HomeScreenProps {
  onJoinGame: () => void;
  onCreateRoom: () => void;
}

export function HomeScreen({ onJoinGame, onCreateRoom }: HomeScreenProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        soundEngine.playTap();
        onJoinGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onJoinGame]);

  return (
    <main className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-5 pt-16 pb-10">
      <div className="flex w-full max-w-[400px] flex-col items-center">
        {/* Centerpiece Illustrated Poster Card with Peeking Santa & Gripping Hands */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="w-full"
        >
          <PeekingSantaPoster />
        </motion.div>

        {/* Two Big Chunky Pressable Party Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 320, damping: 24 }}
          className="mt-8 flex w-full max-w-[340px] flex-col gap-4"
        >
          <button
            type="button"
            data-start="true"
            onClick={() => {
              soundEngine.playTap();
              onJoinGame();
            }}
            className="btn-chunky flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-[#F03A47] px-6 py-3.5 font-display text-2xl font-bold tracking-wide text-white"
          >
            <Ticket className="h-6 w-6 stroke-[2.75]" />
            <span>Join Game</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onCreateRoom();
            }}
            className="btn-chunky flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-[#F4C542] px-6 py-3.5 font-display text-2xl font-bold tracking-wide text-[#141414]"
          >
            <Shuffle className="h-6 w-6 stroke-[2.75]" />
            <span>Create Room</span>
          </button>
        </motion.div>

        <p className="mt-6 text-center text-sm font-extrabold tracking-wide text-white/95 drop-shadow-[0_1.5px_0_rgba(20,20,20,0.45)]">
          Blind host setup · Personal PINs · Zero spoilers
        </p>
      </div>
    </main>
  );
}
