import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  DoorOpen,
  Lock,
  RefreshCw,
  ArrowRightLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  calculateLobbyProgress,
  getBadgeColor,
  getPlayerInitials,
  normalizeRoomCode,
  validateRoomCode,
  type ParticipantStatus,
} from '../utils/gameLogic';
import { getSessionStatus } from '../services/santaApi';
import { soundEngine } from '../utils/sound';
import { PinModal } from './PinModal';

interface JoinLobbyScreenProps {
  roomCode: string;
  players: ParticipantStatus[] | null;
  pendingPinPlayer?: string | null;
  pendingPinError?: string | null;
  onClearPendingPin?: () => void;
  onBackHome: () => void;
  onRoomLoaded: (code: string, list: ParticipantStatus[]) => void;
  onResetRoom: () => void;
  onSelectPlayerPin: (playerName: string, pin: string) => void;
}

export function JoinLobbyScreen({
  roomCode,
  players,
  pendingPinPlayer = null,
  pendingPinError = null,
  onClearPendingPin,
  onBackHome,
  onRoomLoaded,
  onResetRoom,
  onSelectPlayerPin,
}: JoinLobbyScreenProps) {
  const [codeInput, setCodeInput] = useState(roomCode);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<{
    name: string;
    index: number;
  } | null>(() => {
    if (pendingPinPlayer && players) {
      const idx = players.findIndex((p) => p.participant_name === pendingPinPlayer);
      return { name: pendingPinPlayer, index: idx >= 0 ? idx : 0 };
    }
    return null;
  });

  const handleJoinSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validateRoomCode(codeInput);
    if (validationError) {
      soundEngine.playError();
      setError(validationError);
      return;
    }

    const normalized = normalizeRoomCode(codeInput);
    setError(null);
    setIsLoading(true);
    soundEngine.playTap();

    try {
      const statusList = await getSessionStatus(normalized);
      onRoomLoaded(normalized, statusList);
    } catch (err) {
      soundEngine.playError();
      setError(err instanceof Error ? err.message : 'Could not join this room.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefreshLobby = async () => {
    if (!roomCode || isRefreshing) return;
    setIsRefreshing(true);
    setError(null);
    soundEngine.playTap();

    try {
      const statusList = await getSessionStatus(roomCode);
      onRoomLoaded(roomCode, statusList);
    } catch (err) {
      soundEngine.playError();
      setError(err instanceof Error ? err.message : 'Could not refresh lobby.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const progress = players ? calculateLobbyProgress(players) : null;

  return (
    <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[960px] flex-col px-4 sm:px-6 pt-5 pb-12">
      {/* Top Bar: Back Button + Screen Context (leaving right room for fixed Mute button) */}
      <div className="flex items-center justify-between gap-3 pr-14">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackHome();
          }}
          className="btn-chunky inline-flex h-11 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-extrabold text-[#141414] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.75]" />
          <span>Home</span>
        </button>

        {players && roomCode && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshLobby}
              disabled={isRefreshing}
              aria-label="Refresh lobby status"
              className="btn-chunky inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#8BB5FF] px-3.5 text-sm font-extrabold text-[#141414] whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-4 w-4 stroke-[2.75] ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setCodeInput('');
                setError(null);
                onResetRoom();
              }}
              className="btn-chunky inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#F4C542] px-3.5 text-sm font-extrabold text-[#141414] whitespace-nowrap shrink-0"
            >
              <ArrowRightLeft className="h-4 w-4 stroke-[2.75]" />
              <span className="hidden sm:inline">Switch Room</span>
            </button>
          </div>
        )}
      </div>

      {/* Step 2A: Room Code Entry Card */}
      {!players ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="w-full max-w-[420px] rounded-[28px] bg-white p-6 sm:p-7 card-ink-lg"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#141414] bg-[#F4C542] shadow-[3px_3px_0_#141414]">
                <DoorOpen className="h-6 w-6 stroke-[2.6] text-[#141414]" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141414] leading-tight">
                  Join a Room
                </h1>
                <p className="text-sm font-bold text-[#141414]/65">
                  Ask your host for the party Room Code
                </p>
              </div>
            </div>

            <form onSubmit={handleJoinSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="join-room-code"
                  className="mb-1.5 block text-sm font-extrabold text-[#141414]"
                >
                  Room Code
                </label>
                <input
                  id="join-room-code"
                  type="text"
                  autoFocus
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="e.g. JOLLY-42"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    if (error) setError(null);
                  }}
                  className="w-full rounded-2xl border-[3px] border-[#141414] bg-[#FCE3CC]/45 px-4 py-3.5 font-display text-xl font-bold tracking-widest text-[#141414] placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-[#141414]/40 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#8BB5FF]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border-[2.5px] border-[#141414] bg-[#FFE4E6] px-3.5 py-3 text-sm font-bold text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.6]" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-chunky flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F03A47] px-5 py-3 font-display text-xl font-bold text-white"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin stroke-[2.75]" />
                    <span>Checking Room...</span>
                  </>
                ) : (
                  <span>Enter Lobby</span>
                )}
              </button>
            </form>
          </motion.section>
        </div>
      ) : (
        /* Step 2B: Live Flexible Class / Group Lobby */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-5 flex flex-1 flex-col"
        >
          {/* Room Header & Live Progress Bar Card */}
          <section className="rounded-[24px] bg-white p-4 sm:p-5 card-ink">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="text-xs font-black tracking-wider text-[#141414]/55 uppercase">
                  Room
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#141414]">
                  {roomCode}
                </h1>
              </div>

              {progress && (
                <div className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold tabular-nums text-[#141414]">
                  {progress.allRevealed && (
                    <CheckCircle2 className="h-5 w-5 text-[#1B5E4A] stroke-[2.75]" />
                  )}
                  <span data-testid="lobby-progress-text">
                    {progress.revealedCount} / {progress.totalCount} Revealed
                  </span>
                </div>
              )}
            </div>

            {/* Chunky Ink-Bordered Progress Track */}
            {progress && (
              <div
                role="progressbar"
                aria-valuenow={progress.revealedCount}
                aria-valuemin={0}
                aria-valuemax={progress.totalCount}
                aria-label="Players revealed progress"
                className="mt-3 h-5 w-full overflow-hidden rounded-full border-[3px] border-[#141414] bg-[#E8F3EE]"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percentage}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="h-full bg-[#F4C542] border-r-[2px] border-[#141414]"
                  style={{
                    minWidth: progress.revealedCount > 0 ? '14px' : '0px',
                    borderRightWidth:
                      progress.percentage > 0 && progress.percentage < 100 ? 3 : 0,
                  }}
                />
              </div>
            )}

            <p className="mt-2.5 text-sm font-bold text-[#141414]/70">
              {progress?.allRevealed
                ? 'Everyone has unwrapped and locked their Secret Santa!'
                : 'Tap your name below and enter your 4-digit PIN to see your match.'}
            </p>
          </section>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border-[3px] border-[#141414] bg-[#FFE4E6] px-4 py-3 text-sm font-bold text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.6]" />
              <span>{error}</span>
            </div>
          )}

          {/* Flexible Responsive Player Grid (Works for any group size) */}
          <section
            aria-label="Lobby players"
            className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4"
          >
            {players.map((player, index) => {
              const badge = getBadgeColor(player.participant_name, index);
              const isDone = player.is_revealed;

              return (
                <motion.button
                  key={player.participant_name}
                  type="button"
                  disabled={isDone}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.025, 0.25) }}
                  onClick={() => {
                    if (isDone) return;
                    soundEngine.playTap();
                    setSelectedPlayer({ name: player.participant_name, index });
                  }}
                  aria-label={
                    isDone
                      ? `${player.participant_name}, already revealed and locked`
                      : `Open gift for ${player.participant_name}`
                  }
                  className={`relative flex min-h-[132px] flex-col items-center justify-center rounded-[22px] p-4 text-center transition-transform ${
                    isDone
                      ? 'border-[3px] border-[#141414]/45 bg-[#E6EFEA]/85 opacity-75 cursor-not-allowed'
                      : 'btn-chunky bg-white cursor-pointer'
                  }`}
                >
                  {/* Colorful Initial Badge */}
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-[#141414] font-display text-lg font-bold ${
                      isDone ? 'grayscale opacity-70' : 'shadow-[2px_2px_0_#141414]'
                    }`}
                    style={{ backgroundColor: badge.bg, color: badge.text }}
                  >
                    {getPlayerInitials(player.participant_name)}
                  </div>

                  {/* Player Name */}
                  <span className="mt-2.5 w-full truncate font-display text-lg font-bold text-[#141414]">
                    {player.participant_name}
                  </span>

                  {/* Status Stamp vs Ready Hint */}
                  {isDone ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-lg border-2 border-[#141414] bg-[#F4C542] px-2.5 py-0.5 text-xs font-black tracking-wide text-[#141414] uppercase -rotate-3">
                      <Lock className="h-3 w-3 stroke-[2.8]" />
                      <span>Done</span>
                    </span>
                  ) : (
                    <span className="mt-1 text-xs font-extrabold text-[#1B5E4A]">
                      Tap to open
                    </span>
                  )}
                </motion.button>
              );
            })}
          </section>
        </motion.div>
      )}

      {/* Bouncy PIN Modal */}
      <PinModal
        playerName={selectedPlayer?.name ?? null}
        playerIndex={selectedPlayer?.index ?? 0}
        initialError={
          selectedPlayer?.name === pendingPinPlayer ? pendingPinError : null
        }
        onClose={() => {
          setSelectedPlayer(null);
          onClearPendingPin?.();
        }}
        onSubmitPin={(pin) => {
          if (!selectedPlayer) return;
          const chosenName = selectedPlayer.name;
          setSelectedPlayer(null);
          onClearPendingPin?.();
          onSelectPlayerPin(chosenName, pin);
        }}
      />
    </main>
  );
}
