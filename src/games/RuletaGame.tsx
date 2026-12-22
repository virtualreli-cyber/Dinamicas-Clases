import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle2,
  Disc3,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { RuletaPanel, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleArray } from '../utils/shuffle';
import { LearningPill } from '../components/LearningPill';

interface RuletaGameProps {
  panels: RuletaPanel[];
  gameTitle: string;
  teams: Team[];
  activeTeamIndex: number;
  onAwardPoints: (teamId: string, points: number) => void;
  onNextTeam: () => void;
  onMarkComplete: () => void;
  onGoNextGame: () => void;
  onSyncTeacher: (state: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => void;
  registerCommandHandler: (handler: (actionId: string) => void) => void;
}

interface WheelWedge {
  label: string;
  short: string;
  type: 'points' | 'boost' | 'angel' | 'quiebra' | 'lose';
  value: number;
  color: string;
  textColor: string;
}

const MAX_PANEL_POT = 400; // Tope máximo por panel para mantener siempre la emoción y competencia
const MIN_SOLVE_AWARD = 120;
const SOLVE_BONUS = 60;
const VOWEL_COST = 20;

const WEDGES: WheelWedge[] = [
  { label: '+20 pts/letra', short: '20', type: 'points', value: 20, color: '#2563EB', textColor: '#FFFFFF' },
  { label: '+40 pts/letra', short: '40', type: 'points', value: 40, color: '#10B981', textColor: '#052E16' },
  { label: '¡HERODES! Quiebra', short: 'QUIEBRA', type: 'quiebra', value: 0, color: '#1E293B', textColor: '#F43F5E' },
  { label: '+30 pts/letra', short: '30', type: 'points', value: 30, color: '#F59E0B', textColor: '#1E1B4B' },
  { label: '+50% BOTE (máx +80)', short: '+50%', type: 'boost', value: 30, color: '#9333EA', textColor: '#FFFFFF' },
  { label: '+20 pts/letra', short: '20', type: 'points', value: 20, color: '#0EA5E9', textColor: '#082F49' },
  { label: 'PIERDE TURNO', short: 'PIERDE', type: 'lose', value: 0, color: '#E11D48', textColor: '#FFFFFF' },
  { label: '+60 pts/letra', short: '60', type: 'points', value: 60, color: '#EAB308', textColor: '#1E1B4B' },
  { label: 'COMODÍN ÁNGEL (+30)', short: 'ÁNGEL', type: 'angel', value: 30, color: '#EC4899', textColor: '#FFFFFF' },
  { label: '+30 pts/letra', short: '30', type: 'points', value: 30, color: '#14B8A6', textColor: '#042F2E' },
  { label: '+80 ESTRELLA ⭐', short: '80 ⭐', type: 'points', value: 80, color: '#FACC15', textColor: '#0F172A' },
  { label: '+50 pts/letra', short: '50', type: 'points', value: 50, color: '#6366F1', textColor: '#FFFFFF' },
];

const CONSONANTS = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'L', 'M', 'N', 'Ñ', 'P', 'Q', 'R', 'S', 'T', 'V', 'X', 'Y', 'Z'];
const VOWELS = ['A', 'E', 'I', 'O', 'U'];

function normalizeChar(ch: string): string {
  const upper = ch.toUpperCase();
  if (upper === 'Ñ') return 'Ñ';
  return upper.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export const RuletaGame: React.FC<RuletaGameProps> = ({
  panels: sourcePanels,
  gameTitle,
  teams,
  activeTeamIndex,
  onAwardPoints,
  onNextTeam,
  onMarkComplete,
  onGoNextGame,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  const [shuffledPanels, setShuffledPanels] = useState<RuletaPanel[]>(() =>
    shuffleArray(sourcePanels)
  );
  const [panelIdx, setPanelIdx] = useState(0);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [currentWedge, setCurrentWedge] = useState<WheelWedge | null>(null);
  const [canPickConsonant, setCanPickConsonant] = useState(false);
  const [roundPot, setRoundPot] = useState(0);
  const [angelShield, setAngelShield] = useState(false);
  const [statusMsg, setStatusMsg] = useState('¡Gira la Ruleta para empezar!');
  const [showAnswerProfe, setShowAnswerProfe] = useState(false);

  const panel = shuffledPanels[panelIdx] ?? shuffledPanels[0];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  const resetPanel = useCallback((idx: number) => {
    setPanelIdx(idx);
    setGuessedLetters([]);
    setSolved(false);
    setCurrentWedge(null);
    setCanPickConsonant(false);
    setRoundPot(0);
    setAngelShield(false);
    setStatusMsg('¡Gira la Ruleta para empezar!');
    setShowAnswerProfe(false);
  }, []);

  const handleReshuffleAll = () => {
    audio.coinMove();
    setShuffledPanels(shuffleArray(sourcePanels));
    resetPanel(0);
  };

  // Split phrase into rows of words that fit nicely on projector
  const phraseWords = useMemo(() => panel.phrase.split(' '), [panel.phrase]);

  const checkAllRevealed = useCallback(
    (letters: string[]) => {
      const uniqueLetters = new Set(
        panel.phrase
          .split('')
          .filter((c) => c !== ' ')
          .map(normalizeChar)
      );
      return Array.from(uniqueLetters).every((l) => letters.includes(l));
    },
    [panel.phrase]
  );

  const handleSolvePanel = useCallback(() => {
    if (solved) return;
    setSolved(true);
    setCanPickConsonant(false);
    const totalAward = Math.min(MAX_PANEL_POT, Math.max(MIN_SOLVE_AWARD, roundPot + SOLVE_BONUS));
    onAwardPoints(activeTeam.id, totalAward);
    setStatusMsg(`¡PANEL RESUELTO! ${activeTeam.name} se lleva +${totalAward} pts (máx. ${MAX_PANEL_POT}).`);
    audio.correct();
    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#F5C542', '#38BDF8', '#10B981', '#F43F5E'],
    });
  }, [solved, roundPot, activeTeam.id, activeTeam.name, onAwardPoints]);

  const handleSpin = useCallback(() => {
    if (spinning || solved) return;
    setSpinning(true);
    setCanPickConsonant(false);
    setStatusMsg('Girando la Ruleta de la Estrella…');

    const wedgeAngle = 360 / WEDGES.length;
    const targetIdx = Math.floor(Math.random() * WEDGES.length);
    // Align target wedge under top pointer (0 deg)
    const targetCenter = targetIdx * wedgeAngle + wedgeAngle / 2;
    const extraSpins = 5 * 360;
    const currentMod = rotation % 360;
    const deltaToZero = (360 - targetCenter - currentMod + 360) % 360;
    const nextRotation = rotation + extraSpins + deltaToZero;

    setRotation(nextRotation);

    // Tick sounds during spin
    let ticks = 0;
    const tickInterval = window.setInterval(() => {
      ticks++;
      audio.wheelTick();
      if (ticks >= 16) window.clearInterval(tickInterval);
    }, 180);

    window.setTimeout(() => {
      window.clearInterval(tickInterval);
      const landed = WEDGES[targetIdx];
      setCurrentWedge(landed);
      setSpinning(false);

      if (landed.type === 'quiebra') {
        if (angelShield) {
          setAngelShield(false);
          setStatusMsg('🛡️ ¡El Comodín del Ángel te salvó de Herodes! Conservas tu bote y vuelves a girar.');
          audio.correct();
        } else {
          setRoundPot(0);
          setStatusMsg('👑 ¡HERODES! Pierdes el bote acumulado del panel y pasa el turno.');
          audio.wrong();
          onNextTeam();
        }
      } else if (landed.type === 'lose') {
        if (angelShield) {
          setAngelShield(false);
          setStatusMsg('🛡️ ¡El Comodín del Ángel bloqueó el Pierde Turno! Gira de nuevo.');
          audio.correct();
        } else {
          setStatusMsg('⏭️ ¡Pierde turno! Turno para el siguiente equipo.');
          audio.wrong();
          onNextTeam();
        }
      } else if (landed.type === 'angel') {
        setAngelShield(true);
        setCanPickConsonant(true);
        setStatusMsg('👼 ¡COMODÍN DEL ÁNGEL! Escudo anti-Quiebra activado + elige consonante (+30/letra).');
        audio.correct();
      } else if (landed.type === 'boost') {
        setCanPickConsonant(true);
        setStatusMsg('✨ ¡+50% BOTE (máx +80)! Si aciertas consonante, impulsas tu bote del panel.');
        audio.correct();
      } else {
        setCanPickConsonant(true);
        setStatusMsg(`🎯 Ha caído ${landed.label}. ¡Elige una consonante!`);
      }
    }, 3400);
  }, [spinning, solved, rotation, angelShield, onNextTeam]);

  const handlePickLetter = useCallback(
    (letter: string, isVowel: boolean) => {
      if (solved || spinning || guessedLetters.includes(letter)) return;
      if (!isVowel && !canPickConsonant) return;
      if (isVowel && roundPot < VOWEL_COST) return;

      const updated = [...guessedLetters, letter];
      setGuessedLetters(updated);

      const count = panel.phrase
        .split('')
        .filter((ch) => normalizeChar(ch) === letter).length;

      let nextPot = isVowel ? Math.max(0, roundPot - VOWEL_COST) : roundPot;

      if (count > 0) {
        audio.correct();
        if (!isVowel && currentWedge) {
          if (currentWedge.type === 'boost') {
            const extra =
              nextPot === 0
                ? currentWedge.value * count
                : Math.min(80, Math.round(nextPot * 0.5));
            nextPot = Math.min(MAX_PANEL_POT, nextPot + extra);
          } else {
            nextPot = Math.min(MAX_PANEL_POT, nextPot + currentWedge.value * count);
          }
          setCanPickConsonant(false);
        }
        setRoundPot(nextPot);
        const capNotice =
          nextPot >= MAX_PANEL_POT ? ` ¡Bote al tope (${MAX_PANEL_POT} pts), resuelve ya!` : '';
        setStatusMsg(
          `✅ ¡Hay ${count} «${letter}»!${capNotice || ' Puedes volver a girar, comprar vocal o resolver.'}`
        );
        if (checkAllRevealed(updated)) {
          setSolved(true);
          const finalAward = Math.min(MAX_PANEL_POT, Math.max(MIN_SOLVE_AWARD, nextPot + SOLVE_BONUS));
          onAwardPoints(activeTeam.id, finalAward);
          setStatusMsg(`¡PANEL COMPLETADO! ${activeTeam.name} suma +${finalAward} pts.`);
          confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        }
      } else {
        setRoundPot(nextPot);
        audio.wrong();
        setCanPickConsonant(false);
        if (angelShield) {
          setAngelShield(false);
          setStatusMsg(`❌ No hay ninguna «${letter}», pero tu Comodín del Ángel mantiene tu turno.`);
        } else {
          setStatusMsg(`❌ No hay ninguna «${letter}». ¡Turno para el siguiente equipo!`);
          onNextTeam();
        }
      }
    },
    [
      solved,
      spinning,
      guessedLetters,
      canPickConsonant,
      roundPot,
      panel.phrase,
      currentWedge,
      checkAllRevealed,
      activeTeam.id,
      activeTeam.name,
      onAwardPoints,
      angelShield,
      onNextTeam,
    ]
  );

  const handleRevealHintLetter = useCallback(() => {
    if (solved) return;
    const unrevealed = Array.from(
      new Set(
        panel.phrase
          .split('')
          .filter((c) => c !== ' ')
          .map(normalizeChar)
          .filter((c) => !guessedLetters.includes(c))
      )
    );
    if (unrevealed.length === 0) return;
    const randomLetter = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    const updated = [...guessedLetters, randomLetter];
    setGuessedLetters(updated);
    audio.click();
    setStatusMsg(`💡 Pista del profe: se destapa la letra «${randomLetter}».`);
    if (checkAllRevealed(updated)) {
      handleSolvePanel();
    }
  }, [solved, panel.phrase, guessedLetters, checkAllRevealed, handleSolvePanel]);

  const handleNextPanel = useCallback(() => {
    audio.click();
    onNextTeam();
    if (panelIdx + 1 < shuffledPanels.length) {
      resetPanel(panelIdx + 1);
    } else {
      setShuffledPanels(shuffleArray(sourcePanels));
      resetPanel(0);
    }
  }, [onNextTeam, resetPanel, panelIdx, shuffledPanels.length, sourcePanels]);

  // Teacher sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'spin', label: 'Girar ruleta', tone: 'amber' },
      { id: 'hintLetter', label: 'Destapar 1 letra pista', tone: 'sky' },
      { id: 'solve', label: 'Resolver panel (+bote)', tone: 'emerald' },
      { id: 'nextPanel', label: 'Siguiente panel', tone: 'slate' },
    ];
    onSyncTeacher({
      gameId: 'ruleta',
      gameTitle: `Prueba 2 · ${gameTitle}`,
      roundLabel: `Panel ${panelIdx + 1} de ${shuffledPanels.length} · ${panel.category}`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: `Pista: ${panel.hint}`,
      secretAnswer: panel.phrase,
      extraInfo: `Bote del panel: ${roundPot} pts · Estado: ${statusMsg}`,
      explanation: panel.explanation,
      citation: panel.citation,
      actions,
    });
  }, [panelIdx, panel, activeTeam, roundPot, statusMsg, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'spin') handleSpin();
      if (actionId === 'hintLetter') handleRevealHintLetter();
      if (actionId === 'solve') handleSolvePanel();
      if (actionId === 'nextPanel') handleNextPanel();
    });
  }, [registerCommandHandler, handleSpin, handleRevealHintLetter, handleSolvePanel, handleNextPanel]);

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-800 ring-1 ring-amber-300 dark:bg-amber-400/20 dark:text-amber-300 dark:ring-amber-400/40">
              Prueba 2 · La Ruleta de la Suerte
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Panel {panelIdx + 1} de {shuffledPanels.length}
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleReshuffleAll}
            className="flex h-8 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-200 cursor-pointer"
            title="Barajar de nuevo todos los paneles"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Barajar
          </button>
          {shuffledPanels.map((p, i) => (
            <button
              key={p.id}
              onClick={() => resetPanel(i)}
              className={`h-8 w-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                i === panelIdx
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: SVG Wheel */}
        <div className="studio-card flex flex-col items-center justify-between rounded-3xl p-5 xl:col-span-4">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
              Bote panel:{' '}
              <span className="font-mono-num text-base text-slate-900 dark:text-white">
                {roundPot}
              </span>{' '}
              <span className="text-[11px] font-bold opacity-75">/ {MAX_PANEL_POT} máx.</span>
            </div>
            {angelShield && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-pink-100 px-2.5 py-1 text-xs font-extrabold text-pink-800 ring-1 ring-pink-300 dark:bg-pink-500/20 dark:text-pink-200 dark:ring-pink-400/40">
                <Shield className="h-3.5 w-3.5" />
                Ángel activo
              </span>
            )}
          </div>

          {/* Spinning Wheel SVG */}
          <div className="relative my-4 flex items-center justify-center">
            {/* Top Pointer */}
            <div className="absolute -top-2 z-20 flex flex-col items-center">
              <div className="h-0 w-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_4px_10px_rgba(250,204,21,0.8)]" />
            </div>

            <div className="relative h-72 w-72 sm:h-80 sm:w-80">
              <svg
                viewBox="0 0 320 320"
                className="h-full w-full drop-shadow-[0_12px_35px_rgba(0,0,0,0.65)]"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 3.4s cubic-bezier(0.14, 0.85, 0.22, 1)' : 'none',
                }}
              >
                <circle cx="160" cy="160" r="156" fill="#0f172a" stroke="#F5C542" strokeWidth="6" />
                {WEDGES.map((w, idx) => {
                  const angle = 360 / WEDGES.length;
                  const startDeg = idx * angle - 90;
                  const endDeg = startDeg + angle;
                  const startRad = (startDeg * Math.PI) / 180;
                  const endRad = (endDeg * Math.PI) / 180;
                  const x1 = 160 + 150 * Math.cos(startRad);
                  const y1 = 160 + 150 * Math.sin(startRad);
                  const x2 = 160 + 150 * Math.cos(endRad);
                  const y2 = 160 + 150 * Math.sin(endRad);
                  const midDeg = startDeg + angle / 2;
                  const midRad = (midDeg * Math.PI) / 180;
                  const lx = 160 + 106 * Math.cos(midRad);
                  const ly = 160 + 106 * Math.sin(midRad);

                  return (
                    <g key={idx}>
                      <path
                        d={`M 160 160 L ${x1} ${y1} A 150 150 0 0 1 ${x2} ${y2} Z`}
                        fill={w.color}
                        stroke="#0b122b"
                        strokeWidth="2"
                      />
                      <text
                        x={lx}
                        y={ly}
                        fill={w.textColor}
                        fontSize={w.short.length > 5 ? '10' : '12'}
                        fontWeight="900"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${midDeg + 90}, ${lx}, ${ly})`}
                      >
                        {w.short}
                      </text>
                    </g>
                  );
                })}
                <circle cx="160" cy="160" r="28" fill="#0b122b" stroke="#F5C542" strokeWidth="4" />
                <text x="160" y="165" textAnchor="middle" fontSize="20">
                  ⭐
                </text>
              </svg>
            </div>
          </div>

          {/* Spin Button */}
          <button
            onClick={handleSpin}
            disabled={spinning || solved}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-6 py-4 text-base font-black text-slate-950 shadow-xl shadow-amber-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <Disc3 className={`h-5 w-5 ${spinning ? 'animate-spin' : ''}`} />
            {spinning ? 'Girando…' : '¡GIRAR LA RULETA!'}
          </button>

          <p className="mt-3 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{statusMsg}</p>
        </div>

        {/* Right: Letter Board & Controls */}
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="studio-card gold-border rounded-3xl p-5 sm:p-6">
            {/* Category & Hint Banner */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl bg-amber-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-950">
                  {panel.category}
                </span>
                <span className="text-sm font-semibold text-sky-800 dark:text-sky-200">{panel.hint}</span>
              </div>
              <button
                onClick={() => setShowAnswerProfe((v) => !v)}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                {showAnswerProfe ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showAnswerProfe ? 'Ocultar' : 'Solución profe'}
              </button>
            </div>

            {showAnswerProfe && (
              <div className="mb-4 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-200">
                Solución: {panel.phrase}
              </div>
            )}

            {/* Illuminated Letter Board */}
            <div className="rounded-2xl border-2 border-amber-400/60 bg-slate-100 p-4 shadow-inner dark:border-amber-400/40 dark:bg-[#060d24] sm:p-6">
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
                {phraseWords.map((word, wIdx) => (
                  <div key={wIdx} className="flex items-center gap-1.5">
                    {word.split('').map((ch, cIdx) => {
                      const norm = normalizeChar(ch);
                      const isRevealed = solved || guessedLetters.includes(norm);
                      return (
                        <div
                          key={`${wIdx}-${cIdx}`}
                          className={`font-display flex h-11 w-9 items-center justify-center rounded-lg border-2 text-xl font-black transition-all duration-300 sm:h-14 sm:w-11 sm:text-2xl ${
                            isRevealed
                              ? 'scale-100 border-amber-400 bg-gradient-to-b from-amber-100 to-amber-200 text-slate-950 shadow-md shadow-amber-400/25'
                              : 'border-sky-300 bg-gradient-to-b from-sky-700 to-indigo-900 text-transparent dark:border-sky-400/30 dark:from-sky-900/70 dark:to-slate-900'
                          }`}
                        >
                          {isRevealed ? ch : '·'}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Consonants Keyboard */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Consonantes {canPickConsonant ? '— ¡Elige una ahora!' : '(gira la ruleta primero)'}
                </span>
                {currentWedge && canPickConsonant && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                    Jugando por: {currentWedge.label}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONSONANTS.map((letter) => {
                  const used = guessedLetters.includes(letter);
                  return (
                    <button
                      key={letter}
                      onClick={() => handlePickLetter(letter, false)}
                      disabled={used || !canPickConsonant || solved || spinning}
                      className={`font-display h-11 w-11 rounded-xl text-base font-black transition ${
                        used
                          ? 'bg-slate-200 text-slate-400 line-through dark:bg-slate-800/60 dark:text-slate-600'
                          : canPickConsonant && !solved
                            ? 'border border-sky-400 bg-sky-100 text-sky-950 hover:scale-105 hover:bg-sky-500 hover:text-white dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-white dark:hover:bg-sky-400 dark:hover:text-slate-950 cursor-pointer'
                            : 'border border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:opacity-50'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Vowels + Resolve Actions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Comprar vocal ({VOWEL_COST} pts):
                </span>
                {VOWELS.map((v) => {
                  const used = guessedLetters.includes(v);
                  const canBuy = !used && roundPot >= VOWEL_COST && !solved && !spinning;
                  return (
                    <button
                      key={v}
                      onClick={() => handlePickLetter(v, true)}
                      disabled={!canBuy}
                      className={`font-display h-10 w-10 rounded-xl text-base font-black transition ${
                        used
                          ? 'bg-slate-200 text-slate-400 line-through dark:bg-slate-800/60 dark:text-slate-600'
                          : canBuy
                            ? 'border border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-400 hover:text-slate-950 dark:border-amber-400/60 dark:bg-amber-400/20 dark:text-amber-200 cursor-pointer'
                            : 'border border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500 dark:opacity-45'
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRevealHintLetter}
                  disabled={solved}
                  className="flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2.5 text-xs font-extrabold text-sky-800 transition hover:bg-sky-100 disabled:opacity-40 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25 cursor-pointer"
                >
                  <Lightbulb className="h-4 w-4" />
                  Letra pista
                </button>
                <button
                  onClick={handleSolvePanel}
                  disabled={solved}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-40 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Resolver panel
                </button>
              </div>
            </div>
          </div>

          {solved && (
            <LearningPill
              title="¡Panel resuelto! ¿Sabías qué…?"
              explanation={panel.explanation}
              citation={panel.citation}
            />
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleNextPanel}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Siguiente panel
              </button>
              <button
                onClick={() => resetPanel(panelIdx)}
                className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reiniciar
              </button>
            </div>

            <button
              onClick={() => {
                onMarkComplete();
                onGoNextGame();
              }}
              className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25 cursor-pointer"
            >
              Pasar a Prueba 3: Rey Mago
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
