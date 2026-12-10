import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Dices,
  Plus,
  Trash2,
  Shuffle,
  Copy,
  Check,
  Users,
  Lock,
  Clock,
  RefreshCw,
  Loader2,
  AlertCircle,
  ListPlus,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import {
  buildPlayerInviteText,
  calculateLobbyProgress,
  generateRandomRoomCode,
  getBadgeColor,
  getPlayerInitials,
  mergeUniqueNames,
  normalizeRoomCode,
  parseBulkNames,
  validateParticipantList,
  validateRoomCode,
  type ParticipantPin,
  type ParticipantStatus,
} from '../utils/gameLogic';
import {
  createSecretSantaSession,
  getSessionStatus,
} from '../services/santaApi';
import { soundEngine } from '../utils/sound';

type HostTab = 'new' | 'live';

interface HostScreenProps {
  onBackHome: () => void;
}

export function HostScreen({ onBackHome }: HostScreenProps) {
  const [activeTab, setActiveTab] = useState<HostTab>('new');

  // New Room builder state
  const [roomCode, setRoomCode] = useState('');
  const [singleName, setSingleName] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [players, setPlayers] = useState<string[]>([]);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createNote, setCreateNote] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Blind PIN Sheet state (zero spoilers — strictly name + access_pin)
  const [createdSession, setCreatedSession] = useState<{
    code: string;
    pins: ParticipantPin[];
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live Lobby Monitor state (zero spoilers — strictly name + is_revealed)
  const [monitorCode, setMonitorCode] = useState('');
  const [monitorList, setMonitorList] = useState<ParticipantStatus[] | null>(null);
  const [monitorLoadedCode, setMonitorLoadedCode] = useState('');
  const [isCheckingLobby, setIsCheckingLobby] = useState(false);
  const [monitorError, setMonitorError] = useState<string | null>(null);

  const handleRandomCode = () => {
    soundEngine.playTap();
    setRoomCode(generateRandomRoomCode());
    setCreateError(null);
  };

  const handleAddSinglePlayer = () => {
    const incoming = parseBulkNames(singleName);
    if (incoming.length === 0) return;
    const merged = mergeUniqueNames(players, incoming);
    soundEngine.playTap();
    setPlayers(merged.names);
    setSingleName('');
    setCreateError(null);
    if (merged.duplicateCount > 0) {
      setCreateNote(
        merged.addedCount > 0
          ? `Added ${merged.addedCount} player(s) and skipped ${merged.duplicateCount} duplicate.`
          : 'That name is already on the list.'
      );
    } else {
      setCreateNote(null);
    }
  };

  const handlePastePlayers = () => {
    const incoming = parseBulkNames(pasteText);
    if (incoming.length === 0) {
      setCreateNote('Paste names separated by new lines or commas.');
      return;
    }
    const merged = mergeUniqueNames(players, incoming);
    soundEngine.playTap();
    setPlayers(merged.names);
    setPasteText('');
    setShowPasteBox(false);
    setCreateError(null);
    setCreateNote(
      merged.duplicateCount > 0
        ? `Added ${merged.addedCount} player(s) (${merged.duplicateCount} duplicate skipped).`
        : `Added ${merged.addedCount} player(s) to the list.`
    );
  };

  const handleRemovePlayer = (nameToRemove: string) => {
    soundEngine.playTap();
    setPlayers((prev) => prev.filter((name) => name !== nameToRemove));
    setCreateNote(null);
  };

  const handleCreateSession = async (event: FormEvent) => {
    event.preventDefault();
    const codeErr = validateRoomCode(roomCode);
    if (codeErr) {
      soundEngine.playError();
      setCreateError(codeErr);
      return;
    }
    const listErr = validateParticipantList(players);
    if (listErr) {
      soundEngine.playError();
      setCreateError(listErr);
      return;
    }

    const normalized = normalizeRoomCode(roomCode);
    setIsCreating(true);
    setCreateError(null);
    setCreateNote(null);
    soundEngine.playTap();

    try {
      const pins = await createSecretSantaSession(normalized, players);
      soundEngine.playRevealJingle();
      setCreatedSession({ code: normalized, pins });
      setMonitorCode(normalized);
    } catch (err) {
      soundEngine.playError();
      setCreateError(
        err instanceof Error ? err.message : 'Could not create Secret Santa room.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    soundEngine.playTap();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  const loadLiveLobby = async (codeToLoad: string) => {
    const codeErr = validateRoomCode(codeToLoad);
    if (codeErr) {
      soundEngine.playError();
      setMonitorError(codeErr);
      return;
    }

    const normalized = normalizeRoomCode(codeToLoad);
    setIsCheckingLobby(true);
    setMonitorError(null);
    soundEngine.playTap();

    try {
      const status = await getSessionStatus(normalized);
      setMonitorLoadedCode(normalized);
      setMonitorList(status);
    } catch (err) {
      soundEngine.playError();
      setMonitorList(null);
      setMonitorError(
        err instanceof Error ? err.message : 'Could not load Live Lobby status.'
      );
    } finally {
      setIsCheckingLobby(false);
    }
  };

  const handleCheckLobbySubmit = async (event: FormEvent) => {
    event.preventDefault();
    await loadLiveLobby(monitorCode);
  };

  const monitorProgress = monitorList ? calculateLobbyProgress(monitorList) : null;

  return (
    <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[760px] flex-col px-4 sm:px-6 pt-5 pb-12">
      {/* Top Bar */}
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

        <div className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-white drop-shadow-[0_2px_0_#141414]">
          <EyeOff className="h-4 w-4 stroke-[2.75]" />
          <span>Blind Host</span>
        </div>
      </div>

      {/* Two Clean Chunky Tabs: "New Room" and "Live Lobby" */}
      <div
        role="tablist"
        aria-label="Host controls"
        className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border-[3px] border-[#141414] bg-[#1B5E4A] p-1.5 shadow-[4px_4px_0_#141414]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'new'}
          onClick={() => {
            soundEngine.playTap();
            setActiveTab('new');
          }}
          className={`flex min-h-[46px] items-center justify-center rounded-xl px-4 py-2 font-display text-lg font-bold transition-all whitespace-nowrap ${
            activeTab === 'new'
              ? 'border-[3px] border-[#141414] bg-[#F4C542] text-[#141414] shadow-[2px_2px_0_#141414]'
              : 'text-white/90 hover:text-white'
          }`}
        >
          New Room
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'live'}
          onClick={() => {
            soundEngine.playTap();
            setActiveTab('live');
          }}
          className={`flex min-h-[46px] items-center justify-center rounded-xl px-4 py-2 font-display text-lg font-bold transition-all whitespace-nowrap ${
            activeTab === 'live'
              ? 'border-[3px] border-[#141414] bg-[#8BB5FF] text-[#141414] shadow-[2px_2px_0_#141414]'
              : 'text-white/90 hover:text-white'
          }`}
        >
          Live Lobby
        </button>
      </div>

      {/* TAB 1: NEW ROOM */}
      {activeTab === 'new' && (
        <motion.div
          key="host-tab-new"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-5"
        >
          {!createdSession ? (
            <form
              onSubmit={handleCreateSession}
              className="rounded-[28px] bg-white p-5 sm:p-7 card-ink-lg space-y-6"
            >
              {/* Room Code Field + Random Button */}
              <div>
                <label
                  htmlFor="host-room-code"
                  className="mb-1.5 block text-sm font-extrabold text-[#141414]"
                >
                  Room Code
                </label>
                <div className="flex items-stretch gap-2.5">
                  <input
                    id="host-room-code"
                    type="text"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="e.g. JOLLY-42"
                    value={roomCode}
                    onChange={(e) => {
                      setRoomCode(e.target.value.toUpperCase());
                      if (createError) setCreateError(null);
                    }}
                    className="min-w-0 flex-1 rounded-2xl border-[3px] border-[#141414] bg-[#FCE3CC]/45 px-4 py-3 font-display text-xl font-bold tracking-wider text-[#141414] placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-[#141414]/40 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#8BB5FF]"
                  />
                  <button
                    type="button"
                    onClick={handleRandomCode}
                    className="btn-chunky inline-flex items-center gap-2 rounded-2xl bg-[#8C52FF] px-4 py-3 text-sm sm:text-base font-extrabold text-white whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-5 w-5 stroke-[2.6]" />
                    <span>Random</span>
                  </button>
                </div>
              </div>

              {/* Flexible Player List Builder */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="add-player-input"
                    className="text-sm font-extrabold text-[#141414]"
                  >
                    Party Roster
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playTap();
                        setShowPasteBox((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1B5E4A] underline decoration-2 underline-offset-2 hover:text-[#141414]"
                    >
                      <ListPlus className="h-4 w-4 stroke-[2.6]" />
                      <span>{showPasteBox ? 'Hide Paste Box' : 'Paste List'}</span>
                    </button>
                    <span
                      data-testid="player-count-label"
                      className="inline-flex items-center gap-1.5 font-display text-base font-bold tabular-nums text-[#141414]"
                    >
                      <Users className="h-4 w-4 stroke-[2.6] text-[#F03A47]" />
                      <span>
                        {players.length}{' '}
                        {players.length === 1 ? 'Player' : 'Players'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Single Name Quick-Add Row */}
                <div className="flex items-stretch gap-2.5">
                  <input
                    id="add-player-input"
                    type="text"
                    placeholder="Add a player name..."
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSinglePlayer();
                      }
                    }}
                    className="min-w-0 flex-1 rounded-2xl border-[3px] border-[#141414] bg-[#F8F8F6] px-4 py-3 text-base font-bold text-[#141414] placeholder:text-[#141414]/40 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#8BB5FF]"
                  />
                  <button
                    type="button"
                    onClick={handleAddSinglePlayer}
                    className="btn-chunky inline-flex items-center gap-1.5 rounded-2xl bg-[#8BB5FF] px-4 py-3 text-base font-extrabold text-[#141414] whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-5 w-5 stroke-[2.8]" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Optional Bulk Paste Area for Large Groups */}
                <AnimatePresence>
                  {showPasteBox && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-2xl border-[2.5px] border-[#141414] bg-[#FCE3CC]/50 p-3.5">
                        <label
                          htmlFor="bulk-paste-players"
                          className="mb-1.5 block text-xs font-extrabold text-[#141414]"
                        >
                          Paste any number of names (one per line or separated by commas)
                        </label>
                        <textarea
                          id="bulk-paste-players"
                          rows={4}
                          value={pasteText}
                          onChange={(e) => setPasteText(e.target.value)}
                          placeholder={'Maya\nLiam\nNoah\nSofia\nEthan'}
                          className="w-full rounded-xl border-[2.5px] border-[#141414] bg-white p-3 text-sm font-bold text-[#141414] placeholder:text-[#141414]/35 focus:outline-none focus:ring-4 focus:ring-[#8BB5FF]"
                        />
                        <div className="mt-2.5 flex justify-end">
                          <button
                            type="button"
                            onClick={handlePastePlayers}
                            className="btn-chunky inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A2F] px-4 py-2 text-sm font-extrabold text-white"
                          >
                            <Plus className="h-4 w-4 stroke-[2.8]" />
                            <span>Add Pasted Names</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {createNote && (
                  <p className="mt-2 text-xs font-extrabold text-[#1B5E4A]">
                    {createNote}
                  </p>
                )}

                {/* Flexible Roster Display */}
                {players.length === 0 ? (
                  <div className="mt-3.5 rounded-2xl border-[2.5px] border-dashed border-[#141414]/35 bg-[#F8F8F6] px-4 py-6 text-center">
                    <p className="text-sm font-extrabold text-[#141414]/65">
                      No players added yet. Add at least 3 people to shuffle!
                    </p>
                  </div>
                ) : (
                  <ul
                    aria-label="Added players"
                    className="mt-3.5 grid max-h-[280px] grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto pr-1"
                  >
                    {players.map((name, idx) => {
                      const badge = getBadgeColor(name, idx);
                      return (
                        <li
                          key={name}
                          className="flex items-center justify-between gap-2 rounded-xl border-[2.5px] border-[#141414] bg-[#F8F8F6] px-3 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#141414] font-display text-xs font-bold"
                              style={{ backgroundColor: badge.bg, color: badge.text }}
                            >
                              {getPlayerInitials(name)}
                            </span>
                            <span className="truncate text-sm font-extrabold text-[#141414]">
                              {name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePlayer(name)}
                            aria-label={`Remove ${name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#141414]/60 hover:bg-[#FFE4E6] hover:text-[#F03A47] transition-colors"
                          >
                            <Trash2 className="h-4 w-4 stroke-[2.5]" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {createError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border-[2.5px] border-[#141414] bg-[#FFE4E6] px-4 py-3 text-sm font-extrabold text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.6]" />
                  <span>{createError}</span>
                </div>
              )}

              {/* Big Chunky "Shuffle & Start" Submit CTA */}
              <button
                type="submit"
                disabled={isCreating}
                className="btn-chunky flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F03A47] px-6 py-3.5 font-display text-2xl font-bold text-white"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin stroke-[2.75]" />
                    <span>Shuffling Hats...</span>
                  </>
                ) : (
                  <>
                    <Shuffle className="h-6 w-6 stroke-[2.75]" />
                    <span>Shuffle &amp; Start</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Blind Host Post-Creation PIN Sheet (Zero Spoilers) */
            <section className="rounded-[28px] bg-white p-5 sm:p-7 card-ink-lg space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#141414]/10 pb-5">
                <div>
                  <span className="text-xs font-black tracking-wider text-[#1B5E4A] uppercase">
                    Room Ready · Zero Spoilers
                  </span>
                  <h2
                    data-testid="created-room-code"
                    className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-[#141414]"
                  >
                    {createdSession.code}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText('room-code', createdSession.code)
                    }
                    className="btn-chunky inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#F4C542] px-3.5 text-sm font-extrabold text-[#141414]"
                  >
                    {copiedKey === 'room-code' ? (
                      <>
                        <Check className="h-4 w-4 stroke-[2.8]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 stroke-[2.6]" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('live');
                      void loadLiveLobby(createdSession.code);
                    }}
                    className="btn-chunky inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#8BB5FF] px-3.5 text-sm font-extrabold text-[#141414]"
                  >
                    <span>Watch Live Lobby</span>
                  </button>
                </div>
              </div>

              <p className="text-sm font-bold text-[#141414]/75">
                Send each person their personal 4-digit PIN below. Pairings stay completely hidden—even from you!
              </p>

              {/* Player PIN Rows with One-Tap Copy */}
              <ul aria-label="Player personal PINs" className="space-y-2.5">
                {createdSession.pins.map((entry, idx) => {
                  const badge = getBadgeColor(entry.participant_name, idx);
                  const copyId = `pin-${entry.participant_name}`;
                  const isCopied = copiedKey === copyId;

                  return (
                    <li
                      key={entry.participant_name}
                      className="flex items-center justify-between gap-3 rounded-2xl border-[3px] border-[#141414] bg-[#FCE3CC]/45 px-3.5 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#141414] font-display text-sm font-bold"
                          style={{ backgroundColor: badge.bg, color: badge.text }}
                        >
                          {getPlayerInitials(entry.participant_name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-lg font-bold text-[#141414]">
                            {entry.participant_name}
                          </p>
                          <p className="text-xs font-extrabold text-[#141414]/65">
                            PIN:{' '}
                            <span className="font-display text-base tracking-widest tabular-nums text-[#141414]">
                              {entry.access_pin}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            copyId,
                            buildPlayerInviteText(
                              createdSession.code,
                              entry.participant_name,
                              entry.access_pin
                            )
                          )
                        }
                        aria-label={`Copy PIN invite for ${entry.participant_name}`}
                        className={`btn-chunky inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-extrabold whitespace-nowrap shrink-0 ${
                          isCopied
                            ? 'bg-[#4D9A7F] text-white'
                            : 'bg-white text-[#141414]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-4 w-4 stroke-[2.8]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 stroke-[2.6]" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setCreatedSession(null);
                    setRoomCode('');
                    setPlayers([]);
                  }}
                  className="btn-chunky inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#141414]"
                >
                  <RotateCcw className="h-4 w-4 stroke-[2.6]" />
                  <span>Create Another Room</span>
                </button>
              </div>
            </section>
          )}
        </motion.div>
      )}

      {/* TAB 2: LIVE LOBBY MONITOR (ZERO SPOILERS) */}
      {activeTab === 'live' && (
        <motion.div
          key="host-tab-live"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-5 space-y-5"
        >
          <form
            onSubmit={handleCheckLobbySubmit}
            className="rounded-[24px] bg-white p-5 card-ink"
          >
            <label
              htmlFor="monitor-room-code"
              className="mb-1.5 block text-sm font-extrabold text-[#141414]"
            >
              Check Any Room Code
            </label>
            <div className="flex items-stretch gap-2.5">
              <input
                id="monitor-room-code"
                type="text"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                placeholder="e.g. JOLLY-42"
                value={monitorCode}
                onChange={(e) => {
                  setMonitorCode(e.target.value.toUpperCase());
                  if (monitorError) setMonitorError(null);
                }}
                className="min-w-0 flex-1 rounded-2xl border-[3px] border-[#141414] bg-[#FCE3CC]/45 px-4 py-3 font-display text-xl font-bold tracking-wider text-[#141414] placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-[#141414]/40 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#8BB5FF]"
              />
              <button
                type="submit"
                disabled={isCheckingLobby}
                className="btn-chunky inline-flex items-center gap-2 rounded-2xl bg-[#FF7A2F] px-5 py-3 text-base font-extrabold text-white whitespace-nowrap shrink-0"
              >
                {isCheckingLobby ? (
                  <Loader2 className="h-5 w-5 animate-spin stroke-[2.75]" />
                ) : (
                  <RefreshCw className="h-5 w-5 stroke-[2.75]" />
                )}
                <span>{monitorList ? 'Refresh' : 'Check'}</span>
              </button>
            </div>

            {monitorError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border-2 border-[#141414] bg-[#FFE4E6] px-3.5 py-2.5 text-sm font-extrabold text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.6]" />
                <span>{monitorError}</span>
              </div>
            )}
          </form>

          {monitorList && monitorProgress && (
            <section className="rounded-[28px] bg-white p-5 sm:p-6 card-ink-lg">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs font-black tracking-wider text-[#141414]/55 uppercase">
                    Live Status · Zero Spoilers
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#141414]">
                    {monitorLoadedCode}
                  </h2>
                </div>
                <span className="font-display text-xl font-bold tabular-nums text-[#141414]">
                  {monitorProgress.revealedCount} / {monitorProgress.totalCount} Revealed
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={monitorProgress.revealedCount}
                aria-valuemin={0}
                aria-valuemax={monitorProgress.totalCount}
                className="mt-3 h-5 w-full overflow-hidden rounded-full border-[3px] border-[#141414] bg-[#E8F3EE]"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${monitorProgress.percentage}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="h-full bg-[#F4C542]"
                />
              </div>

              <ul
                aria-label="Live lobby reveal progress"
                className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {monitorList.map((person, idx) => {
                  const badge = getBadgeColor(person.participant_name, idx);
                  return (
                    <li
                      key={person.participant_name}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-[3px] border-[#141414] px-3.5 py-3 ${
                        person.is_revealed ? 'bg-[#E6EFEA]' : 'bg-white'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#141414] font-display text-xs font-bold ${
                            person.is_revealed ? 'grayscale opacity-75' : ''
                          }`}
                          style={{ backgroundColor: badge.bg, color: badge.text }}
                        >
                          {getPlayerInitials(person.participant_name)}
                        </span>
                        <span className="truncate font-display text-base font-bold text-[#141414]">
                          {person.participant_name}
                        </span>
                      </div>

                      {person.is_revealed ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#141414] bg-[#F4C542] px-2.5 py-1 text-xs font-black text-[#141414] uppercase shrink-0">
                          <Lock className="h-3 w-3 stroke-[2.8]" />
                          <span>Done</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#141414] bg-[#FCE3CC] px-2.5 py-1 text-xs font-black text-[#141414] uppercase shrink-0">
                          <Clock className="h-3 w-3 stroke-[2.6]" />
                          <span>Waiting</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </motion.div>
      )}
    </main>
  );
}
