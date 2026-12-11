import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, Recycle } from 'lucide-react';
import { LandfillDiversionWorld } from './components/LandfillDiversionWorld';
import { RealTimeBottleRecycler } from './components/RealTimeBottleRecycler';
import { RecyclingGuide } from './components/RecyclingGuide';
import { SortingMiniGame } from './components/SortingMiniGame';
import type { BinCategory } from './types/recycling';

const STORAGE_KEY = 'savetheearthip_recycling_metrics_v1';

interface PersistedStats {
  bottlesDiverted: number;
  itemsSorted: number;
  co2SavedKg: number;
  highScore: number;
}

const DEFAULT_STATS: PersistedStats = {
  bottlesDiverted: 0,
  itemsSorted: 0,
  co2SavedKg: 0,
  highScore: 0,
};

export default function App() {
  const [stats, setStats] = useState<PersistedStats>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedStats>;
        return {
          bottlesDiverted: Number(parsed.bottlesDiverted) || 0,
          itemsSorted: Number(parsed.itemsSorted) || 0,
          co2SavedKg: Number(parsed.co2SavedKg) || 0,
          highScore: Number(parsed.highScore) || 0,
        };
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_STATS;
  });

  const [bottleBurstCount, setBottleBurstCount] = useState(0);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage write errors
    }
  }, [stats]);

  const handleBottleDiverted = useCallback(
    ({
      isPlasticBottle,
      co2SavedGrams,
    }: {
      category: BinCategory;
      isPlasticBottle: boolean;
      co2SavedGrams: number;
      weightGrams: number;
      scoreDelta: number;
    }) => {
      setStats((prev) => ({
        ...prev,
        bottlesDiverted: prev.bottlesDiverted + (isPlasticBottle ? 1 : 0),
        itemsSorted: prev.itemsSorted + 1,
        co2SavedKg: Number((prev.co2SavedKg + co2SavedGrams / 1000).toFixed(3)),
      }));
      if (isPlasticBottle) {
        setBottleBurstCount((c) => c + 1);
      }
    },
    []
  );

  const handleNewHighScore = useCallback((newScore: number) => {
    setStats((prev) =>
      newScore > prev.highScore ? { ...prev, highScore: newScore } : prev
    );
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const landfillLitersSaved = (stats.bottlesDiverted * 0.085).toFixed(2);

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-[#14241B] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#DCE4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#14241B] whitespace-nowrap shrink-0"
          >
            SaveTheEarthIP Recycling World
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5D52]">
            <a
              href="#sorting-game"
              className="hover:text-[#0D7A4D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sorting Game
            </a>
            <a
              href="#bottle-lifecycle"
              className="hover:text-[#0D7A4D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Bottle Lifecycle
            </a>
            <a
              href="#landfill-impact"
              className="hover:text-[#0D7A4D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Landfill Impact
            </a>
            <a
              href="#recycling-guide"
              className="hover:text-[#0D7A4D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Recycling Guide
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('sorting-game')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0D7A4D] rounded-lg hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Mini-Game
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Hero Split + 4-Column KPI Strip */}
        <section className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 bg-white border border-[#DCE4DA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4A5D52]">
                  <span>Plastic Bottle Recovery</span>
                  <span aria-hidden="true">·</span>
                  <span>Interactive Sorting Game</span>
                  <span aria-hidden="true">·</span>
                  <span>Landfill Diversion</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-tight text-[#14241B] text-balance">
                  Sort plastic bottles, recycle them in real time, and shrink landfills
                </h1>

                <p className="text-base text-[#4A5D52] leading-relaxed max-w-xl">
                  Welcome to SaveTheEarthIP Recycling World. Sort curbside materials before they reach the landfill chute, watch recovered PET bottles transform into clean resin pellets in real time, and see how diversion restores green parkland.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('sorting-game')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D7A4D] rounded-xl hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Sorting Game</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('bottle-lifecycle')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#14241B] bg-[#F2F6F1] border border-[#DCE4DA] rounded-xl hover:bg-[#E7EEE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View Live Recycling Line</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden min-h-[260px]">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_recycling_ecosystem_1797023356824.jpg"
                  alt="Optical plastic bottle sorting line inside a sunlit eco-recycling center next to green parkland"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-sky-50 p-8 text-center text-[#0D7A4D]">
                  <Recycle className="w-12 h-12 mb-3" />
                  <span className="text-base font-semibold">
                    SaveTheEarthIP Recycling World
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE4DA] rounded-xl p-4">
              <span className="block text-xs text-[#4A5D52]">Plastic Bottles Diverted</span>
              <span className="mt-1 block font-mono text-2xl font-semibold text-[#0D7A4D] tabular-nums">
                {stats.bottlesDiverted.toLocaleString()}
              </span>
            </div>
            <div className="bg-white border border-[#DCE4DA] rounded-xl p-4">
              <span className="block text-xs text-[#4A5D52]">Total Items Sorted</span>
              <span className="mt-1 block font-mono text-2xl font-semibold text-[#14241B] tabular-nums">
                {stats.itemsSorted.toLocaleString()}
              </span>
            </div>
            <div className="bg-white border border-[#DCE4DA] rounded-xl p-4">
              <span className="block text-xs text-[#4A5D52]">Landfill Volume Saved</span>
              <span className="mt-1 block font-mono text-2xl font-semibold text-[#0284C7] tabular-nums">
                {landfillLitersSaved} L
              </span>
            </div>
            <div className="bg-white border border-[#DCE4DA] rounded-xl p-4">
              <span className="block text-xs text-[#4A5D52]">Best Sorting Score</span>
              <span className="mt-1 block font-mono text-2xl font-semibold text-[#14241B] tabular-nums">
                {stats.highScore.toLocaleString()}
              </span>
            </div>
          </div>
        </section>

        {/* Mini-Game */}
        <SortingMiniGame
          onBottleDiverted={handleBottleDiverted}
          highScore={stats.highScore}
          onNewHighScore={handleNewHighScore}
        />

        {/* Real-Time Plastic Bottle Recycling Simulation */}
        <RealTimeBottleRecycler
          externalBottleBurst={bottleBurstCount}
          bottlesDivertedTotal={stats.bottlesDiverted}
        />

        {/* Landfill Diversion & Eco-Park Restoration */}
        <LandfillDiversionWorld
          bottlesDiverted={stats.bottlesDiverted}
          co2SavedKg={stats.co2SavedKg}
        />

        {/* Clear Recycling Guide */}
        <RecyclingGuide />
      </main>

      <footer className="border-t border-[#DCE4DA] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4A5D52]">
          <span>SaveTheEarthIP Recycling World · Eco-Friendly Material Recovery Education</span>
          <button
            type="button"
            onClick={() => {
              setStats(DEFAULT_STATS);
              try {
                localStorage.removeItem(STORAGE_KEY);
              } catch {
                // Ignore storage errors
              }
            }}
            className="text-[#14241B] font-medium hover:text-[#0D7A4D] underline underline-offset-4 cursor-pointer"
          >
            Reset Saved Progress
          </button>
        </div>
      </footer>
    </div>
  );
}
