import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SnowfallBackground } from './components/SnowfallBackground';
import { HomeScreen } from './components/HomeScreen';
import { JoinLobbyScreen } from './components/JoinLobbyScreen';
import { RevealScreen } from './components/RevealScreen';
import { HostScreen } from './components/HostScreen';
import { getSessionStatus } from './services/santaApi';
import { soundEngine } from './utils/sound';
import type { ParticipantStatus } from './utils/gameLogic';

type Screen = 'home' | 'join' | 'reveal' | 'host';

interface ActiveReveal {
  roomCode: string;
  playerName: string;
  pin: string;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  // Shared Lobby state so returning from Reveal keeps the room live
  const [activeRoomCode, setActiveRoomCode] = useState('');
  const [lobbyPlayers, setLobbyPlayers] = useState<ParticipantStatus[] | null>(null);
  const [activeReveal, setActiveReveal] = useState<ActiveReveal | null>(null);

  // If wrong PIN occurs on Reveal Screen, reopen PIN modal on Lobby seamlessly
  const [retryPinState, setRetryPinState] = useState<{
    playerName: string;
    error: string;
  } | null>(null);

  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const refreshLobbySilently = async (code: string) => {
    if (!code) return;
    try {
      const latest = await getSessionStatus(code);
      setLobbyPlayers(latest);
    } catch {
      // Keep optimistic locked state if refresh fails transiently
    }
  };

  const markPlayerRevealedLocally = (playerName: string) => {
    setLobbyPlayers((prev) =>
      prev
        ? prev.map((p) =>
            p.participant_name === playerName ? { ...p, is_revealed: true } : p
          )
        : prev
    );
  };

  return (
    <div className="sweater-knit-bg relative min-h-screen w-full overflow-x-hidden">
      <SnowfallBackground />

      {/* Small Corner Sound Mute Toggle */}
      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        aria-pressed={muted}
        className="btn-chunky fixed right-4 top-5 z-40 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#141414]"
      >
        {muted ? (
          <VolumeX className="h-5 w-5 stroke-[2.75] text-[#F03A47]" />
        ) : (
          <Volume2 className="h-5 w-5 stroke-[2.75] text-[#1B5E4A]" />
        )}
      </button>

      {screen === 'home' && (
        <HomeScreen
          onJoinGame={() => {
            setRetryPinState(null);
            setScreen('join');
          }}
          onCreateRoom={() => {
            setScreen('host');
          }}
        />
      )}

      {screen === 'join' && (
        <JoinLobbyScreen
          roomCode={activeRoomCode}
          players={lobbyPlayers}
          pendingPinPlayer={retryPinState?.playerName ?? null}
          pendingPinError={retryPinState?.error ?? null}
          onClearPendingPin={() => setRetryPinState(null)}
          onBackHome={() => {
            setRetryPinState(null);
            setScreen('home');
          }}
          onRoomLoaded={(code, list) => {
            setActiveRoomCode(code);
            setLobbyPlayers(list);
          }}
          onResetRoom={() => {
            setActiveRoomCode('');
            setLobbyPlayers(null);
            setRetryPinState(null);
          }}
          onSelectPlayerPin={(playerName, pin) => {
            setActiveReveal({ roomCode: activeRoomCode, playerName, pin });
            setScreen('reveal');
          }}
        />
      )}

      {screen === 'reveal' && activeReveal && (
        <RevealScreen
          roomCode={activeReveal.roomCode}
          playerName={activeReveal.playerName}
          pin={activeReveal.pin}
          onBackToLobby={(wasRevealed) => {
            const current = activeReveal;
            setActiveReveal(null);
            if (wasRevealed) {
              markPlayerRevealedLocally(current.playerName);
              void refreshLobbySilently(current.roomCode);
            }
            setScreen('join');
          }}
          onRetryPin={(errorMessage) => {
            const current = activeReveal;
            setActiveReveal(null);
            setRetryPinState({
              playerName: current.playerName,
              error: errorMessage,
            });
            setScreen('join');
          }}
          onLockForever={() => {
            const current = activeReveal;
            setActiveReveal(null);
            markPlayerRevealedLocally(current.playerName);
            void refreshLobbySilently(current.roomCode);
            setScreen('join');
          }}
        />
      )}

      {screen === 'host' && (
        <HostScreen
          onBackHome={() => {
            setScreen('home');
          }}
        />
      )}
    </div>
  );
}
