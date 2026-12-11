import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { BIN_DEFINITIONS, RECYCLABLE_ITEMS } from '../data/recyclingData';
import type { BinCategory, ConveyorItem, GameState } from '../types/recycling';
import { soundFx } from '../utils/soundFx';
import { ItemVisual } from './ItemVisual';

interface SortingMiniGameProps {
  onBottleDiverted: (details: {
    category: BinCategory;
    isPlasticBottle: boolean;
    co2SavedGrams: number;
    weightGrams: number;
    scoreDelta: number;
  }) => void;
  highScore: number;
  onNewHighScore: (score: number) => void;
}

type DifficultyTier = 'easy' | 'standard' | 'expert';

const DIFFICULTY_CONFIG: Record<
  DifficultyTier,
  { label: string; baseSpeed: number; spawnIntervalMs: number; description: string }
> = {
  easy: {
    label: 'Backyard Route',
    baseSpeed: 11,
    spawnIntervalMs: 2500,
    description: 'Relaxed conveyor speed for learning plastic codes',
  },
  standard: {
    label: 'Neighborhood Curbside',
    baseSpeed: 15,
    spawnIntervalMs: 2050,
    description: 'Balanced belt pace with mixed recyclables and film bags',
  },
  expert: {
    label: 'City Recovery Hub',
    baseSpeed: 20,
    spawnIntervalMs: 1650,
    description: 'Fast optical sorting line for rapid combos',
  },
};

const ITEMS_PER_WAVE = 12;
const MAX_LIVES = 5;

export const SortingMiniGame: React.FC<SortingMiniGameProps> = ({
  onBottleDiverted,
  highScore,
  onNewHighScore,
}) => {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('standard');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [wave, setWave] = useState(1);
  const [waveSorted, setWaveSorted] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);

  const [beltItems, setBeltItems] = useState<ConveyorItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    headline: string;
    detail: string;
  } | null>(null);

  const lastTickRef = useRef<number | null>(null);
  const spawnAccumulatorRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const itemCounterRef = useRef(0);

  const activeTargetItem = useMemo(() => {
    if (beltItems.length === 0) return null;
    if (selectedItemId) {
      const match = beltItems.find((item) => item.instanceId === selectedItemId);
      if (match) return match;
    }
    return beltItems.reduce((lead, current) =>
      current.xPercent > lead.xPercent ? current : lead
    );
  }, [beltItems, selectedItemId]);

  const spawnItem = useCallback((currentWave: number) => {
    const template = RECYCLABLE_ITEMS[Math.floor(Math.random() * RECYCLABLE_ITEMS.length)];
    itemCounterRef.current += 1;
    const laneOffset = ((itemCounterRef.current % 3) - 1) * 10;
    const newItem: ConveyorItem = {
      instanceId: `item-${Date.now()}-${itemCounterRef.current}`,
      template,
      xPercent: 4,
      laneY: laneOffset,
      rotation: ((itemCounterRef.current % 5) - 2) * 3,
      speedMultiplier: 1 + (currentWave - 1) * 0.12,
    };
    setBeltItems((prev) => [...prev, newItem]);
  }, []);

  const resetGame = useCallback(
    (startImmediately: boolean, chosenDifficulty: DifficultyTier = difficulty) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTickRef.current = null;
      spawnAccumulatorRef.current = 0;
      itemCounterRef.current = 0;

      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setLives(MAX_LIVES);
      setWave(1);
      setWaveSorted(0);
      setTotalCorrect(0);
      setTotalAttempts(0);
      setBeltItems([]);
      setSelectedItemId(null);
      setDraggedItemId(null);
      setFeedback(null);
      setDifficulty(chosenDifficulty);

      if (startImmediately) {
        setGameState('PLAYING');
        spawnItem(1);
      } else {
        setGameState('TITLE_MENU');
      }
    },
    [difficulty, spawnItem]
  );

  const toggleSound = () => {
    const next = !soundEnabled;
    soundFx.enabled = next;
    setSoundEnabled(next);
  };

  useEffect(() => {
    if (score > highScore) {
      onNewHighScore(score);
    }
  }, [score, highScore, onNewHighScore]);

  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTickRef.current = null;
      return;
    }

    const cfg = DIFFICULTY_CONFIG[difficulty];
    const effectiveSpawnMs = Math.max(950, cfg.spawnIntervalMs - (wave - 1) * 140);

    const step = (timestamp: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = timestamp;
      }
      const deltaMs = Math.min(timestamp - lastTickRef.current, 100);
      lastTickRef.current = timestamp;

      spawnAccumulatorRef.current += deltaMs;
      if (spawnAccumulatorRef.current >= effectiveSpawnMs) {
        spawnAccumulatorRef.current = 0;
        spawnItem(wave);
      }

      let missedCount = 0;
      let missedNames: string[] = [];

      setBeltItems((prev) => {
        const next: ConveyorItem[] = [];
        for (const item of prev) {
          const nextX = item.xPercent + ((cfg.baseSpeed * item.speedMultiplier) * deltaMs) / 1000;
          if (nextX >= 92) {
            missedCount += 1;
            missedNames.push(item.template.name);
          } else {
            next.push({ ...item, xPercent: nextX });
          }
        }
        return next;
      });

      if (missedCount > 0) {
        soundFx.playIncorrect();
        setStreak(0);
        setTotalAttempts((a) => a + missedCount);
        setFeedback({
          kind: 'error',
          headline: 'Sent to Landfill Chute',
          detail: `${missedNames[0]} reached the end of the belt unsorted.`,
        });
        setLives((prevLives) => {
          const remaining = Math.max(0, prevLives - missedCount);
          if (remaining === 0) {
            setGameState('GAME_OVER');
          }
          return remaining;
        });
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [difficulty, gameState, spawnItem, wave]);

  const handleSort = useCallback(
    (targetBin: BinCategory, explicitItemId?: string) => {
      if (gameState !== 'PLAYING') return;
      const itemToSort = explicitItemId
        ? beltItems.find((i) => i.instanceId === explicitItemId)
        : activeTargetItem;

      if (!itemToSort) return;

      setBeltItems((prev) => prev.filter((i) => i.instanceId !== itemToSort.instanceId));
      setSelectedItemId(null);
      setDraggedItemId(null);
      setTotalAttempts((a) => a + 1);

      const isCorrect = itemToSort.template.category === targetBin;

      if (isCorrect) {
        const nextStreak = streak + 1;
        const pointsEarned = 100 + Math.min(nextStreak, 8) * 15;
        soundFx.playCorrect(nextStreak);

        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        setScore((prev) => prev + pointsEarned);
        setTotalCorrect((prev) => prev + 1);

        const isPlasticBottle =
          itemToSort.template.category === 'pet' || itemToSort.template.category === 'hdpe';

        onBottleDiverted({
          category: itemToSort.template.category,
          isPlasticBottle,
          co2SavedGrams: itemToSort.template.co2SavedGrams,
          weightGrams: itemToSort.template.weightGrams,
          scoreDelta: pointsEarned,
        });

        setFeedback({
          kind: 'success',
          headline: `Sorted ${itemToSort.template.name} (+${pointsEarned} pts)`,
          detail: itemToSort.template.tip,
        });

        setWaveSorted((prev) => {
          const nextCount = prev + 1;
          if (nextCount >= ITEMS_PER_WAVE) {
            soundFx.playWaveClear();
            setGameState('ROUND_SUMMARY');
          }
          return nextCount;
        });
      } else {
        soundFx.playIncorrect();
        setStreak(0);
        const correctBin = BIN_DEFINITIONS.find((b) => b.id === itemToSort.template.category);

        setFeedback({
          kind: 'error',
          headline: `Wrong Bin for ${itemToSort.template.name}`,
          detail: `Belongs in ${correctBin?.label ?? 'another bin'}. ${itemToSort.template.tip}`,
        });

        setLives((prevLives) => {
          const remaining = Math.max(0, prevLives - 1);
          if (remaining === 0) {
            setGameState('GAME_OVER');
          }
          return remaining;
        });
      }
    },
    [activeTargetItem, beltItems, gameState, onBottleDiverted, streak]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '1') {
        handleSort('pet');
      } else if (e.key === '2') {
        handleSort('hdpe');
      } else if (e.key === '3') {
        handleSort('metal_glass');
      } else if (e.key === '4') {
        handleSort('landfill');
      } else if (e.code === 'Space' && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
        e.preventDefault();
        setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleSort]);

  const startNextWave = () => {
    setWave((w) => w + 1);
    setWaveSorted(0);
    setBeltItems([]);
    setFeedback(null);
    setGameState('PLAYING');
    spawnItem(wave + 1);
  };

  const accuracyPct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

  return (
    <section
      id="sorting-game"
      className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden"
    >
      {/* Game HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#F2F6F1] border-b border-[#DCE4DA]">
        <div>
          <h2 className="text-xl font-semibold text-[#14241B]">
            Material Sorting Recovery Line
          </h2>
          <p className="text-sm text-[#4A5D52]">
            Sort incoming bottles and waste before they reach the landfill chute. Press keys 1–4, click a bin, or drag items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-5 text-sm">
            <div>
              <span className="block text-xs text-[#4A5D52]">Score</span>
              <span className="font-mono font-semibold text-base text-[#14241B] tabular-nums">
                {score.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#4A5D52]">Wave</span>
              <span className="font-mono font-semibold text-base text-[#14241B] tabular-nums">
                {wave} · {waveSorted}/{ITEMS_PER_WAVE}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#4A5D52]">Streak</span>
              <span className="font-mono font-semibold text-base text-[#0D7A4D] tabular-nums">
                {streak}x
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#4A5D52]">Line Integrity</span>
              <span className="font-mono font-semibold text-base text-[#14241B] tabular-nums">
                {lives}/{MAX_LIVES}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-lg hover:bg-[#F6F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-lg hover:bg-[#F6F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {gameState === 'PLAYING' ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => resetGame(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-lg hover:bg-[#F6F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Play Stage */}
      <div className="p-6 space-y-5">
        {gameState === 'TITLE_MENU' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-6">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#0D7A4D]">
                  Curbside Recovery Training · 4 Sorting Streams
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#14241B] text-balance">
                  Keep plastic bottles out of the landfill chute
                </h3>
                <p className="text-sm sm:text-base text-[#4A5D52] leading-relaxed">
                  Every clear PET #1 bottle and rigid HDPE #2 jug you sort feeds directly into the real-time bottle recycling line below and shrinks the municipal landfill mound.
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#14241B]">
                  Choose Belt Speed
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(DIFFICULTY_CONFIG) as DifficultyTier[]).map((tier) => {
                    const cfg = DIFFICULTY_CONFIG[tier];
                    const active = difficulty === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setDifficulty(tier)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0D7A4D] text-white border-[#0D7A4D]'
                            : 'bg-white text-[#14241B] border-[#DCE4DA] hover:bg-[#F2F6F1]'
                        }`}
                      >
                        <span className="block text-sm font-semibold whitespace-nowrap">
                          {cfg.label}
                        </span>
                        <span
                          className={`block mt-1 text-xs leading-snug ${
                            active ? 'text-emerald-100' : 'text-[#4A5D52]'
                          }`}
                        >
                          {cfg.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => resetGame(true, difficulty)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0D7A4D] rounded-xl hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Sorting</span>
                </button>
                <span className="text-xs text-[#4A5D52] font-mono tabular-nums">
                  Best Score: {highScore.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DCE4DA] rounded-xl p-5 flex flex-col justify-between space-y-4">
              <h4 className="text-sm font-semibold text-[#14241B]">
                Bin Reference Key
              </h4>
              <div className="space-y-3">
                {BIN_DEFINITIONS.map((bin) => (
                  <div
                    key={bin.id}
                    className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#EEF2ED] last:border-b-0 last:pb-0"
                  >
                    <div>
                      <span className="block text-sm font-medium text-[#14241B]">
                        {bin.label}
                      </span>
                      <span className="block text-xs text-[#4A5D52]">{bin.examples}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-[#F2F6F1] border border-[#DCE4DA] rounded-md text-[#14241B]">
                      Key {bin.shortcut}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <>
            {/* Conveyor Belt Arena */}
            <div className="relative h-56 sm:h-64 rounded-xl border border-[#CBD5E1] bg-[#1E293B] overflow-hidden select-none">
              {/* Belt Ribbed Track */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-28 bg-[#334155] border-y-2 border-[#475569]" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 border-t border-dashed border-[#64748B]/70" />

              {/* Optical Scanner Gate */}
              <div className="absolute left-5 top-4 bottom-4 w-2 rounded-full bg-emerald-500/30 border border-emerald-400/60" />
              <div className="absolute left-9 top-3 text-xs font-medium text-slate-300">
                Intake Feed
              </div>

              {/* Landfill Chute Warning Zone */}
              <div className="absolute right-0 inset-y-0 w-24 bg-gradient-to-l from-rose-950/90 to-transparent border-l border-rose-500/40 flex flex-col items-center justify-center px-2 text-center">
                <ShieldAlert className="w-6 h-6 text-rose-400 mb-1" />
                <span className="text-xs font-semibold text-rose-200 leading-tight">
                  Landfill Chute
                </span>
              </div>

              {/* Conveyor Items */}
              {beltItems.map((item) => {
                const isTarget = activeTargetItem?.instanceId === item.instanceId;
                return (
                  <button
                    key={item.instanceId}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      setDraggedItemId(item.instanceId);
                      setSelectedItemId(item.instanceId);
                      e.dataTransfer.setData('text/plain', item.instanceId);
                    }}
                    onClick={() => setSelectedItemId(item.instanceId)}
                    style={{
                      left: `${item.xPercent}%`,
                      top: `calc(50% + ${item.laneY}px)`,
                      transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                    }}
                    aria-label={`Select ${item.template.name}`}
                    className={`absolute flex flex-col items-center p-2 rounded-xl transition-shadow cursor-grab active:cursor-grabbing ${
                      isTarget
                        ? 'bg-white shadow-lg ring-3 ring-[#0D7A4D] z-20'
                        : 'bg-white/95 shadow-sm hover:ring-2 hover:ring-sky-400 z-10'
                    }`}
                  >
                    <ItemVisual kind={item.template.visualKind} className="w-12 h-12 sm:w-14 sm:h-14" />
                    <span className="mt-1 px-1.5 py-0.5 text-[11px] font-semibold text-[#14241B] whitespace-nowrap">
                      {item.template.name}
                    </span>
                  </button>
                );
              })}

              {/* Pause Curtain */}
              {gameState === 'PAUSED' && (
                <div className="absolute inset-0 bg-[#14241B]/75 backdrop-blur-xs z-30 flex flex-col items-center justify-center gap-3 text-white">
                  <p className="text-xl font-semibold">Conveyor Paused</p>
                  <button
                    type="button"
                    onClick={() => setGameState('PLAYING')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0D7A4D] text-white rounded-xl hover:bg-[#09603C] cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>Resume Sorting</span>
                  </button>
                </div>
              )}
            </div>

            {/* Active Target + Live Feedback Bar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div className="md:col-span-5 bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl px-4 py-3 flex items-center gap-3">
                {activeTargetItem ? (
                  <>
                    <ItemVisual kind={activeTargetItem.template.visualKind} className="w-11 h-11 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs text-[#4A5D52]">
                        Active Item to Sort
                      </span>
                      <span className="block text-sm font-semibold text-[#14241B] truncate">
                        {activeTargetItem.template.name}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-sm text-[#4A5D52]">
                    Waiting for next item on belt...
                  </span>
                )}
              </div>

              <div
                aria-live="polite"
                className={`md:col-span-7 border rounded-xl px-4 py-3 flex items-start gap-3 ${
                  feedback?.kind === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : feedback?.kind === 'error'
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : 'bg-[#F6F8F5] border-[#DCE4DA] text-[#4A5D52]'
                }`}
              >
                {feedback ? (
                  <>
                    {feedback.kind === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold">{feedback.headline}</span>
                      <span className="block text-xs mt-0.5 opacity-90">{feedback.detail}</span>
                    </div>
                  </>
                ) : (
                  <span className="text-sm">
                    Sort clear bottles into PET #1 and milk or detergent jugs into HDPE #2.
                  </span>
                )}
              </div>
            </div>

            {/* 4 Sorting Bins */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {BIN_DEFINITIONS.map((bin) => (
                <button
                  key={bin.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId = e.dataTransfer.getData('text/plain') || draggedItemId || undefined;
                    handleSort(bin.id, droppedId);
                  }}
                  onClick={() => handleSort(bin.id)}
                  className={`group text-left p-4 rounded-xl border-2 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${bin.bgClass} ${bin.borderClass} ${bin.textClass} ${bin.ringClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold whitespace-nowrap">{bin.shortLabel}</span>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-white/80 border border-black/10 rounded">
                      {bin.shortcut}
                    </span>
                  </div>
                  <span className="block mt-1.5 text-xs opacity-85">{bin.examples}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {gameState === 'ROUND_SUMMARY' && (
          <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-8 text-center max-w-xl mx-auto space-y-5">
            <p className="text-sm font-semibold text-[#0D7A4D]">Wave {wave} Complete</p>
            <h3 className="text-2xl font-semibold text-[#14241B]">
              Clean Sort Maintained
            </h3>
            <div className="grid grid-cols-3 gap-4 bg-white border border-[#DCE4DA] rounded-xl p-4">
              <div>
                <span className="block text-xs text-[#4A5D52]">Score</span>
                <span className="font-mono text-lg font-semibold text-[#14241B] tabular-nums">
                  {score.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#4A5D52]">Accuracy</span>
                <span className="font-mono text-lg font-semibold text-[#0D7A4D] tabular-nums">
                  {accuracyPct}%
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#4A5D52]">Best Streak</span>
                <span className="font-mono text-lg font-semibold text-[#14241B] tabular-nums">
                  {bestStreak}x
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={startNextWave}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0D7A4D] rounded-xl hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start Wave {wave + 1}</span>
            </button>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-8 text-center max-w-xl mx-auto space-y-5">
            <p className="text-sm font-semibold text-rose-700">Shift Ended</p>
            <h3 className="text-2xl font-semibold text-[#14241B]">
              Final Shift Report
            </h3>
            <p className="text-sm text-[#4A5D52]">
              Too many unsorted items contaminated the sorting line or reached the landfill chute. Every bottle you sorted stays in the circular recovery stream.
            </p>
            <div className="grid grid-cols-3 gap-4 bg-white border border-[#DCE4DA] rounded-xl p-4">
              <div>
                <span className="block text-xs text-[#4A5D52]">Final Score</span>
                <span className="font-mono text-lg font-semibold text-[#14241B] tabular-nums">
                  {score.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#4A5D52]">Items Sorted</span>
                <span className="font-mono text-lg font-semibold text-[#0D7A4D] tabular-nums">
                  {totalCorrect}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#4A5D52]">Accuracy</span>
                <span className="font-mono text-lg font-semibold text-[#14241B] tabular-nums">
                  {accuracyPct}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => resetGame(true, difficulty)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0D7A4D] rounded-xl hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => resetGame(false, difficulty)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-xl hover:bg-[#F2F6F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Change Speed</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
