import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EDITIONS } from './data/editions';
import type { EditionId, GameId, TeacherSyncState, Team } from './types';
import { audio } from './utils/audio';
import { createStudioChannel } from './utils/broadcast';
import { EditionSelector } from './components/EditionSelector';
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

const STORAGE_THEME_KEY = 'belen_tv_theme_v1';

function teamsStorageKey(edition: EditionId) {
  return `belen_tv_${edition}_teams_v1`;
}

function completedStorageKey(edition: EditionId) {
  return `belen_tv_${edition}_completed_v1`;
}

function loadSavedTeams(edition: EditionId): Team[] {
  const fallback = EDITIONS[edition].defaultTeams;
  try {
    const raw = localStorage.getItem(teamsStorageKey(edition));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Team[];
    if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
    return fallback;
  } catch {
    return fallback;
  }
}

function loadSavedCompleted(edition: EditionId): GameId[] {
  try {
    const raw = localStorage.getItem(completedStorageKey(edition));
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

function getInitialEditionFromUrl(): EditionId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('edicion');
  if (param === 'clase' || param === 'familia') return param;
  return null;
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(loadSavedTheme);
  const [selectedEdition, setSelectedEdition] = useState<EditionId | null>(getInitialEditionFromUrl);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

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

  const handleSelectEdition = useCallback((ed: EditionId) => {
    audio.click();
    setSelectedEdition(ed);
    const url = new URL(window.location.href);
    url.searchParams.set('edicion', ed);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const handleBackToSelector = useCallback(() => {
    audio.click();
    setSelectedEdition(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('edicion');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const isTeacherMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'profe';

  if (isTeacherMode) {
    return <TeacherCompanionView theme={theme} onToggleTheme={handleToggleTheme} />;
  }

  if (!selectedEdition) {
    return (
      <EditionSelector
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSelectEdition={handleSelectEdition}
      />
    );
  }

  return (
    <MainStudioApp
      key={selectedEdition}
      editionId={selectedEdition}
      theme={theme}
      onToggleTheme={handleToggleTheme}
      onChangeEdition={handleBackToSelector}
    />
  );
};

interface MainStudioAppProps {
  editionId: EditionId;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onChangeEdition: () => void;
}

const MainStudioApp: React.FC<MainStudioAppProps> = ({
  editionId,
  theme,
  onToggleTheme,
  onChangeEdition,
}) => {
  const edition = EDITIONS[editionId];

  const [teams, setTeams] = useState<Team[]>(() => loadSavedTeams(editionId));
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [currentGame, setCurrentGame] = useState<GameId>('home');
  const [gameSessionNonce, setGameSessionNonce] = useState(0);
  const [completedGames, setCompletedGames] = useState<GameId[]>(() =>
    loadSavedCompleted(editionId)
  );
  const [muted, setMuted] = useState<boolean>(() => audio.isMuted());
  const [teamsModalOpen, setTeamsModalOpen] = useState(false);

  const lastTeacherPayloadRef = useRef<TeacherSyncState | null>(null);
  const commandHandlerRef = useRef<((actionId: string) => void) | null>(null);
  const channelRef = useRef<ReturnType<typeof createStudioChannel> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(teamsStorageKey(editionId), JSON.stringify(teams));
    } catch {
      // ignore
    }
  }, [editionId, teams]);

  useEffect(() => {
    try {
      localStorage.setItem(completedStorageKey(editionId), JSON.stringify(completedGames));
    } catch {
      // ignore
    }
  }, [editionId, completedGames]);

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
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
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
    // Increment nonce so entering a game produces a fresh randomized shuffle!
    setGameSessionNonce((n) => n + 1);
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
            ? `${edition.badge} · Escaleta Principal`
            : `${edition.badge} · Gala y Podio Final`,
        roundLabel:
          currentGame === 'home'
            ? 'Esperando elegir prueba en el proyector'
            : 'Entrega de premios y cierre',
        activeTeamName: `${teams[activeTeamIndex]?.emoji ?? ''} ${teams[activeTeamIndex]?.name ?? ''}`,
        prompt:
          currentGame === 'home'
            ? 'Selecciona cualquiera de los 6 concursos para ver aquí las soluciones.'
            : 'Podio final en pantalla. Puedes lanzar el Desempate Exprés si hay empate.',
        secretAnswer:
          currentGame === 'home'
            ? `${edition.title} (${edition.badge})`
            : `Líder actual: ${[...teams].sort((a, b) => b.score - a.score)[0]?.name ?? ''}`,
      });
    }
  }, [currentGame, edition.badge, edition.title, teams, activeTeamIndex, handleSyncTeacher]);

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
    setTeams(edition.defaultTeams);
    setCompletedGames([]);
    setActiveTeamIndex(0);
    setCurrentGame('home');
    setTeamsModalOpen(false);
    audio.click();
  };

  const metaById = (id: Exclude<GameId, 'home' | 'gala'>) =>
    edition.gamesMeta.find((g) => g.id === id)!.title;

  return (
    <div className="studio-bg flex min-h-screen flex-col">
      <StudioHeader
        edition={edition}
        currentGame={currentGame}
        completedGames={completedGames}
        muted={muted}
        theme={theme}
        onSelectGame={handleSelectGame}
        onChangeEdition={onChangeEdition}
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
            edition={edition}
            completedGames={completedGames}
            teamCount={teams.length}
            onSelectGame={handleSelectGame}
            onChangeEdition={onChangeEdition}
            onOpenTeams={() => setTeamsModalOpen(true)}
            onOpenTeacherView={handleOpenTeacherView}
          />
        )}

        {currentGame === 'boom' && (
          <BoomGame
            key={`boom-${editionId}-${gameSessionNonce}`}
            rounds={edition.boomRounds}
            gameTitle={metaById('boom')}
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
            key={`ruleta-${editionId}-${gameSessionNonce}`}
            panels={edition.ruletaPanels}
            gameTitle={metaById('ruleta')}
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
            key={`mil-${editionId}-${gameSessionNonce}`}
            questions={edition.millonarioQuestions}
            gameTitle={metaById('millonario')}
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
            key={`atrapa-${editionId}-${gameSessionNonce}`}
            rounds={edition.atrapaRounds}
            gameTitle={metaById('atrapa')}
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
            key={`letras-${editionId}-${gameSessionNonce}`}
            rounds={edition.letrasRounds}
            gameTitle={metaById('letras')}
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
            key={`rosco-${editionId}-${gameSessionNonce}`}
            roscoSets={edition.roscoSets}
            gameTitle={metaById('rosco')}
            teams={teams}
            onAwardPoints={handleAwardPoints}
            onSelectTeam={setActiveTeamIndex}
            onMarkComplete={() => handleMarkComplete('rosco')}
            onGoToGala={() => handleSelectGame('gala')}
            onSyncTeacher={handleSyncTeacher}
            registerCommandHandler={registerCommandHandler}
          />
        )}

        {currentGame === 'gala' && (
          <GalaFinale
            key={`gala-${editionId}`}
            edition={edition}
            teams={teams}
            onAwardPoints={handleAwardPoints}
            onBackHome={() => handleSelectGame('home')}
          />
        )}
      </main>

      <TeamManagerModal
        open={teamsModalOpen}
        teams={teams}
        teamPresets={edition.teamPresets}
        onClose={() => setTeamsModalOpen(false)}
        onUpdateTeams={setTeams}
        onResetScores={handleResetScores}
        onResetAll={handleResetAll}
      />
    </div>
  );
};

export default App;
