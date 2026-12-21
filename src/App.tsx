import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_TEAMS } from './data/gamesMeta';
import type { GameId, TeacherSyncState, Team } from './types';
import { audio } from './utils/audio';
import { createStudioChannel } from './utils/broadcast';
import { StudioHeader } from './components/StudioHeader';
import { ScoreboardBar } from './components/ScoreboardBar';
import { TeamManagerModal } from './components/TeamManagerModal';
import { HomeStage } from './components/HomeStage';
import { GalaFinale } from './components/GalaFinale';
import { TeacherCompanionView } from './components/TeacherCompanionView';
import { BoomGame } from './games/BoomGame';
import { RuletaGame } from './games/RuletaGame';
import { MillonarioGame } from './games/MillonarioGame';
import { AtrapaGame } from './games/AtrapaGame';
import { LetrasGame } from './games/LetrasGame';
import { RoscoGame } from './games/RoscoGame';

const STORAGE_TEAMS_KEY = 'belen_tv_teams_v1';
const STORAGE_DONE_KEY = 'belen_tv_completed_v1';
const STORAGE_THEME_KEY = 'belen_tv_theme_v1';

function loadSavedTeams(): Team[] {
  try {
    const raw = localStorage.getItem(STORAGE_TEAMS_KEY);
    if (!raw) return DEFAULT_TEAMS;
    const parsed = JSON.parse(raw) as Team[];
    if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
    return DEFAULT_TEAMS;
  } catch {
    return DEFAULT_TEAMS;
  }
}

function loadSavedCompleted(): GameId[] {
  try {
    const raw = localStorage.getItem(STORAGE_DONE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GameId[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedTheme(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
    return 'light';
  } catch {
    return 'light';
  }
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(loadSavedTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync theme changes across tabs (projector <-> teacher window)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleToggleTheme = useCallback(() => {
    audio.click();
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const isTeacherMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'profe';

  if (isTeacherMode) {
    return <TeacherCompanionView theme={theme} onToggleTheme={handleToggleTheme} />;
  }

  return <MainStudioApp theme={theme} onToggleTheme={handleToggleTheme} />;
};

interface MainStudioAppProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const MainStudioApp: React.FC<MainStudioAppProps> = ({ theme, onToggleTheme }) => {
  const [teams, setTeams] = useState<Team[]>(loadSavedTeams);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [currentGame, setCurrentGame] = useState<GameId>('home');
  const [completedGames, setCompletedGames] = useState<GameId[]>(loadSavedCompleted);
  const [muted, setMuted] = useState<boolean>(() => audio.isMuted());
  const [teamsModalOpen, setTeamsModalOpen] = useState(false);

  const lastTeacherPayloadRef = useRef<TeacherSyncState | null>(null);
  const commandHandlerRef = useRef<((actionId: string) => void) | null>(null);
  const channelRef = useRef<ReturnType<typeof createStudioChannel> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TEAMS_KEY, JSON.stringify(teams));
    } catch {
      // ignore
    }
  }, [teams]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DONE_KEY, JSON.stringify(completedGames));
    } catch {
      // ignore
    }
  }, [completedGames]);

  useEffect(() => {
    if (activeTeamIndex >= teams.length) {
      setActiveTeamIndex(0);
    }
  }, [teams.length, activeTeamIndex]);

  useEffect(() => {
    const ch = createStudioChannel((msg) => {
      if (msg.type === 'TEACHER_PING' && lastTeacherPayloadRef.current) {
        ch.post({ type: 'TEACHER_STATE', state: lastTeacherPayloadRef.current });
      }
      if (msg.type === 'TEACHER_COMMAND') {
        commandHandlerRef.current?.(msg.actionId);
      }
    });
    channelRef.current = ch;
    return () => ch.close();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        const nextMuted = audio.toggleMute();
        setMuted(nextMuted);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleToggleMute = () => {
    const next = audio.toggleMute();
    setMuted(next);
  };

  const handleAwardPoints = useCallback((teamId: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t))
    );
  }, []);

  const handleNextTeam = useCallback(() => {
    setActiveTeamIndex((prev) => (prev + 1) % teams.length);
  }, [teams.length]);

  const handleMarkComplete = useCallback((gameId: GameId) => {
    setCompletedGames((prev) => (prev.includes(gameId) ? prev : [...prev, gameId]));
  }, []);

  const handleSelectGame = useCallback((game: GameId) => {
    audio.click();
    commandHandlerRef.current = null;
    setCurrentGame(game);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSyncTeacher = useCallback(
    (partial: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => {
      const full: TeacherSyncState = {
        ...partial,
        teams,
        updatedAt: Date.now(),
      };
      lastTeacherPayloadRef.current = full;
      channelRef.current?.post({ type: 'TEACHER_STATE', state: full });
    },
    [teams]
  );

  useEffect(() => {
    if (currentGame === 'home' || currentGame === 'gala') {
      handleSyncTeacher({
        gameId: currentGame,
        gameTitle:
          currentGame === 'home'
            ? 'Escaleta Principal · Estudio Belén TV'
            : 'Gala y Podio Final',
        roundLabel:
          currentGame === 'home'
            ? 'Esperando elegir prueba en el proyector'
            : 'Entrega de premios y cierre de clase',
        activeTeamName: `${teams[activeTeamIndex]?.emoji ?? ''} ${teams[activeTeamIndex]?.name ?? ''}`,
        prompt:
          currentGame === 'home'
            ? 'Selecciona cualquiera de los 6 concursos para ver aquí las soluciones.'
            : 'Podio final en pantalla. Puedes lanzar el Desempate Exprés si hay empate.',
        secretAnswer:
          currentGame === 'home'
            ? 'Modo Escaleta'
            : `Líder actual: ${[...teams].sort((a, b) => b.score - a.score)[0]?.name ?? ''}`,
      });
    }
  }, [currentGame, teams, activeTeamIndex, handleSyncTeacher]);

  const registerCommandHandler = useCallback((handler: (actionId: string) => void) => {
    commandHandlerRef.current = handler;
  }, []);

  const handleOpenTeacherView = () => {
    const url = `${window.location.origin}${window.location.pathname}?mode=profe`;
    window.open(url, 'estudio-belen-profe', 'width=820,height=760');
  };

  const handleResetScores = () => {
    setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })));
    audio.click();
  };

  const handleResetAll = () => {
    setTeams(DEFAULT_TEAMS);
    setCompletedGames([]);
    setActiveTeamIndex(0);
    setCurrentGame('home');
    setTeamsModalOpen(false);
    audio.click();
  };

  return (
    <div className="studio-bg flex min-h-screen flex-col">
      <StudioHeader
        currentGame={currentGame}
        completedGames={completedGames}
        muted={muted}
        theme={theme}
        onSelectGame={handleSelectGame}
        onToggleMute={handleToggleMute}
        onToggleTheme={onToggleTheme}
        onOpenTeams={() => setTeamsModalOpen(true)}
        onOpenTeacherView={handleOpenTeacherView}
      />

      {currentGame !== 'gala' && (
        <ScoreboardBar
          teams={teams}
          activeTeamIndex={activeTeamIndex}
          onSelectTeam={(idx) => {
            audio.click();
            setActiveTeamIndex(idx);
          }}
          onNextTeam={() => {
            audio.click();
            handleNextTeam();
          }}
          onAdjustScore={(teamId, delta) => {
            audio.click();
            handleAwardPoints(teamId, delta);
          }}
        />
      )}

      <main className="flex-1 pb-10">
        {currentGame === 'home' && (
          <HomeStage
            completedGames={completedGames}
            teamCount={teams.length}
            onSelectGame={handleSelectGame}
            onOpenTeams={() => setTeamsModalOpen(true)}
            onOpenTeacherView={handleOpenTeacherView}
          />
        )}

        {currentGame === 'boom' && (
          <BoomGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onMarkComplete={() => handleMarkComplete('boom')}
            onGoNextGame={() => handleSelectGame('ruleta')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'ruleta' && (
          <RuletaGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onMarkComplete={() => handleMarkComplete('ruleta')}
            onGoNextGame={() => handleSelectGame('millonario')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'millonario' && (
          <MillonarioGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onMarkComplete={() => handleMarkComplete('millonario')}
            onGoNextGame={() => handleSelectGame('atrapa')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'atrapa' && (
          <AtrapaGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onMarkComplete={() => handleMarkComplete('atrapa')}
            onGoNextGame={() => handleSelectGame('letras')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'letras' && (
          <LetrasGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onMarkComplete={() => handleMarkComplete('letras')}
            onGoNextGame={() => handleSelectGame('rosco')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'rosco' && (
          <RoscoGame
            teams={teams}
            activeTeamIndex={activeTeamIndex}
            onAwardPoints={handleAwardPoints}
            onNextTeam={handleNextTeam}
            onSelectTeam={setActiveTeamIndex}
            onMarkComplete={() => handleMarkComplete('rosco')}
            onGoToGala={() => handleSelectGame('gala')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'gala' && (
          <GalaFinale
            teams={teams}
            onAwardPoints={handleAwardPoints}
            onBackHome={() => handleSelectGame('home')}
          />
        )}
      </main>

      <TeamManagerModal
        open={teamsModalOpen}
        teams={teams}
        onClose={() => setTeamsModalOpen(false)}
        onUpdateTeams={setTeams}
        onResetScores={handleResetScores}
        onResetAll={handleResetAll}
      />
    </div>
  );
};

export default App;
