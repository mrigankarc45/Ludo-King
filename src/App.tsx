import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FriendsSetupModal } from './components/FriendsSetupModal';
import { GameScreen } from './components/GameScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { RemoteControllerView } from './components/RemoteControllerView';
import { generateRoomCode } from './types/control';
import { PlayerConfig, ScreenState } from './types/ludo';
import { soundEngine } from './utils/sound';

const DEFAULT_CONFIGS: PlayerConfig[] = [
  { color: 'blue', name: 'Player 1', active: true },
  { color: 'red', name: 'Player 2', active: true },
  { color: 'green', name: 'Player 3', active: true },
  { color: 'yellow', name: 'Player 4', active: true },
];

export default function App() {
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const isControllerMode = urlParams.get('controller') === '1';

  const [roomId] = useState<string>(() => {
    const fromUrl = urlParams.get('room')?.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (fromUrl && fromUrl.length >= 3) {
      try {
        sessionStorage.setItem('lk_room_id', fromUrl);
      } catch {
        // Ignore
      }
      return fromUrl.slice(0, 12);
    }
    try {
      const saved = sessionStorage.getItem('lk_room_id');
      if (saved && saved.length >= 3) return saved;
    } catch {
      // Ignore
    }
    const generated = generateRoomCode();
    try {
      sessionStorage.setItem('lk_room_id', generated);
    } catch {
      // Ignore
    }
    return generated;
  });

  const [screen, setScreen] = useState<ScreenState>('LOBBY');
  const [playerConfigs, setPlayerConfigs] = useState<PlayerConfig[]>(() => {
    try {
      const saved = localStorage.getItem('lk_player_configs');
      if (saved) {
        const parsed = JSON.parse(saved) as PlayerConfig[];
        if (Array.isArray(parsed) && parsed.length === 4) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_CONFIGS;
  });

  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  }, []);

  const handleDummyAction = useCallback(
    (label: string) => {
      soundEngine.playDummyTap();
      showToast(`${label} is disabled in offline mode — tap Play with Friends`);
    },
    [showToast]
  );

  const handleOpenPlayWithFriends = useCallback(() => {
    soundEngine.playClick();
    setScreen('SETUP');
  }, []);

  const handleStartGame = useCallback((configs: PlayerConfig[]) => {
    soundEngine.playUnlock();
    setPlayerConfigs(configs);
    try {
      localStorage.setItem('lk_player_configs', JSON.stringify(configs));
    } catch {
      // Ignore storage failures
    }
    setScreen('PLAYING');
  }, []);

  // Allow pressing Enter/Space on the Lobby screen to launch Play with Friends setup
  useEffect(() => {
    if (isControllerMode || screen !== 'LOBBY') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpenPlayWithFriends();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleOpenPlayWithFriends, isControllerMode, screen]);

  // Dedicated separate control panel route (?controller=1&room=XXXX)
  if (isControllerMode) {
    return (
      <div className="h-[100dvh] w-full bg-[#060b16] flex justify-center overflow-hidden">
        <div className="w-full max-w-[460px] h-full overflow-y-auto shadow-[0_0_50px_rgba(0,0,0,0.65)]">
          <RemoteControllerView initialRoomId={roomId} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full bg-[#031636] flex items-center justify-center overflow-hidden">
      <div className="relative w-full max-w-[450px] h-full overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.7)] sm:border-x sm:border-[#1c4b94]/50">
        {(screen === 'LOBBY' || screen === 'SETUP') && (
          <LobbyScreen
            onOpenPlayWithFriends={handleOpenPlayWithFriends}
            onDummyAction={handleDummyAction}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        )}

        {screen === 'SETUP' && (
          <FriendsSetupModal
            initialConfigs={playerConfigs}
            onClose={() => {
              soundEngine.playClick();
              setScreen('LOBBY');
            }}
            onStartGame={handleStartGame}
          />
        )}

        {screen === 'PLAYING' && (
          <GameScreen
            configs={playerConfigs}
            roomId={roomId}
            onBackToLobby={() => {
              soundEngine.playClick();
              setScreen('LOBBY');
            }}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        )}

        {/* Non-blocking subtle notice for dummy lobby buttons */}
        {toast && (
          <div
            role="status"
            className="animate-lk-toast-in pointer-events-none fixed left-1/2 bottom-20 z-50 px-4 py-2 rounded-xl bg-[#06183a]/95 border border-[#f7c948]/80 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.55)] max-w-[90vw] text-center"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
