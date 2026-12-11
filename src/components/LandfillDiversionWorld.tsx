import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Leaf, ShieldAlert, Trees } from 'lucide-react';

interface LandfillDiversionWorldProps {
  bottlesDiverted: number;
  co2SavedKg: number;
}

type CommunityScale = 'player' | 'neighborhood' | 'city';
type TimeHorizon = 1 | 50 | 450;

const SCALE_CONFIG: Record<CommunityScale, { label: string; multiplier: number; note: string }> = {
  player: {
    label: 'Your Session',
    multiplier: 1,
    note: 'Direct bottles you diverted in the sorting mini-game plus local test batch',
  },
  neighborhood: {
    label: '1,000 Households (1 Year)',
    multiplier: 180000,
    note: 'Average 180 plastic bottles recycled per household per year',
  },
  city: {
    label: '100,000 Residents (1 Year)',
    multiplier: 15000000,
    note: 'Municipal curbside recovery scale across an entire mid-sized city',
  },
};

const TIME_NOTES: Record<TimeHorizon, { title: string; detail: string; bottleState: string }> = {
  1: {
    title: 'Year 1: Compaction & Leachate Risk',
    detail:
      'Unrecycled bottles are crushed under bulldozers and buried beneath daily soil layers. Rainwater percolating through mixed waste forms toxic leachate.',
    bottleState: '100% Intact · Taking Up Landfill Airspace',
  },
  50: {
    title: 'Year 50: Organic Decay vs. Persistent Plastic',
    detail:
      'Food scraps and paper have long since decomposed into methane gas, while buried PET #1 and HDPE #2 bottles remain virtually unchanged beneath the cap.',
    bottleState: '98% Intact · Brittle Micro-Cracks Forming',
  },
  450: {
    title: 'Year 450: Multi-Century Plastic Footprint',
    detail:
      'Without oxygen and sunlight inside a sealed landfill, plastic bottles take 450+ years to fragment—leaving persistent microplastics in the soil bed.',
    bottleState: 'Fragmented Microplastics · Never Fully Gone',
  },
};

export const LandfillDiversionWorld: React.FC<LandfillDiversionWorldProps> = ({
  bottlesDiverted,
  co2SavedKg,
}) => {
  const [diversionRate, setDiversionRate] = useState(78);
  const [scale, setScale] = useState<CommunityScale>('neighborhood');
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>(450);
  const [manualWasteBottles, setManualWasteBottles] = useState(320);
  const [landfillImgError, setLandfillImgError] = useState(false);
  const [parkImgError, setParkImgError] = useState(false);

  const metrics = useMemo(() => {
    const baseBottles =
      scale === 'player'
        ? Math.max(50, bottlesDiverted + manualWasteBottles)
        : SCALE_CONFIG[scale].multiplier + bottlesDiverted;

    const divertedCount = Math.round((baseBottles * diversionRate) / 100);
    const landfilledCount = baseBottles - divertedCount;

    // 1 crushed bottle ≈ 0.085 liters of compacted landfill airspace; 1000L = 1 m³
    const landfillM3Saved = (divertedCount * 0.085) / 1000;
    const landfillM3Used = (landfilledCount * 0.085) / 1000;
    const co2AvoidedKg =
      scale === 'player' ? co2SavedKg + (divertedCount * 0.045) : divertedCount * 0.045;
    const treesEquivalent = Math.max(1, Math.round(co2AvoidedKg / 21));

    return {
      baseBottles,
      divertedCount,
      landfilledCount,
      landfillM3Saved,
      landfillM3Used,
      co2AvoidedKg,
      treesEquivalent,
    };
  }, [bottlesDiverted, co2SavedKg, diversionRate, manualWasteBottles, scale]);

  const landfillHeightPct = Math.max(14, Math.min(92, 100 - diversionRate * 0.82));
  const parkGrowthPct = Math.max(12, Math.min(96, diversionRate));
  const horizonInfo = TIME_NOTES[timeHorizon];

  return (
    <section id="landfill-impact" className="space-y-6">
      {/* Header & Scale Controls */}
      <div className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#F2F6F1] border-b border-[#DCE4DA]">
          <div>
            <h2 className="text-xl font-semibold text-[#14241B]">
              Landfill Diversion &amp; Eco-Park Restoration World
            </h2>
            <p className="text-sm text-[#4A5D52]">
              Compare what happens when plastic bottles enter a buried municipal landfill versus when you divert them into circular recycling.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-[#DCE4DA]">
            {(Object.keys(SCALE_CONFIG) as CommunityScale[]).map((key) => {
              const active = scale === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScale(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0D7A4D] text-white'
                      : 'text-[#4A5D52] hover:text-[#14241B]'
                  }`}
                >
                  {SCALE_CONFIG[key].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Landfill Mound vs Restored Meadow Simulator */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#14241B]">
                  Live Landfill Mound vs. Reclaimed Parkland
                </h3>
                <p className="text-xs text-[#4A5D52] mt-0.5">{SCALE_CONFIG[scale].note}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDiversionRate((r) => Math.max(0, r - 10));
                    setManualWasteBottles((b) => b + 100);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-900 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  <span>Dump 100 Bottles</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDiversionRate((r) => Math.min(100, r + 10))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Divert 10% More</span>
                </button>
              </div>
            </div>

            {/* Dynamic SVG Cross-Section Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Left: Landfill Mound */}
              <div className="bg-white border border-[#DCE4DA] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-rose-800 inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Unrecycled Landfill Cell</span>
                  </span>
                  <span className="font-mono font-semibold text-[#14241B] tabular-nums">
                    {metrics.landfilledCount.toLocaleString()} bottles
                  </span>
                </div>

                <svg
                  viewBox="0 0 260 150"
                  className="w-full h-36 rounded-lg bg-[#E2E8F0]"
                  aria-label="Dynamic municipal landfill mound cross section"
                >
                  {/* Sky */}
                  <rect x="0" y="0" width="260" height="115" fill="#CBD5E1" />
                  {/* Soil base */}
                  <rect x="0" y="115" width="260" height="35" fill="#78716C" />
                  {/* Dynamic Landfill Mound */}
                  <path
                    d={`M 15 115 Q 130 ${115 - landfillHeightPct * 0.95} 245 115 Z`}
                    fill="#92400E"
                    opacity="0.88"
                  />
                  {/* Buried plastic bottle layer */}
                  <path
                    d={`M 35 115 Q 130 ${115 - landfillHeightPct * 0.72} 225 115 Z`}
                    fill="#64748B"
                    opacity="0.7"
                  />
                  {/* Visible crushed bottle shapes inside mound */}
                  {Array.from({ length: Math.max(2, Math.round((100 - diversionRate) / 9)) }).map(
                    (_, idx) => {
                      const bx = 55 + (idx % 6) * 28;
                      const by = 104 - Math.floor(idx / 6) * 14;
                      return (
                        <rect
                          key={idx}
                          x={bx}
                          y={by}
                          width="14"
                          height="6"
                          rx="2"
                          fill="#E0F2FE"
                          stroke="#0284C7"
                          strokeWidth="1"
                        />
                      );
                    }
                  )}
                  {/* Methane vent pipe */}
                  <rect x="128" y={115 - landfillHeightPct * 0.55} width="4" height="36" fill="#334155" />
                </svg>

                <div className="mt-2.5 flex items-center justify-between text-xs text-[#4A5D52]">
                  <span>Compacted Space Lost</span>
                  <span className="font-mono font-semibold text-[#14241B] tabular-nums">
                    {metrics.landfillM3Used.toFixed(1)} m³
                  </span>
                </div>
              </div>

              {/* Right: Restored Eco-Park */}
              <div className="bg-white border border-[#DCE4DA] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#0D7A4D] inline-flex items-center gap-1">
                    <Trees className="w-3.5 h-3.5" />
                    <span>Diverted Eco-Parkland</span>
                  </span>
                  <span className="font-mono font-semibold text-[#0D7A4D] tabular-nums">
                    {metrics.divertedCount.toLocaleString()} diverted
                  </span>
                </div>

                <svg
                  viewBox="0 0 260 150"
                  className="w-full h-36 rounded-lg bg-[#E0F2FE]"
                  aria-label="Restored parkland from diverted plastic waste"
                >
                  {/* Sunlit sky */}
                  <rect x="0" y="0" width="260" height="115" fill="#BAE6FD" />
                  <circle cx="220" cy="28" r="14" fill="#FDE047" />
                  {/* Rolling green hills */}
                  <path d="M 0 115 Q 70 85 140 105 T 260 95 L 260 150 L 0 150 Z" fill="#15803D" />
                  <rect x="0" y="115" width="260" height="35" fill="#166534" />
                  {/* Trees scaled by diversion rate */}
                  {Array.from({ length: Math.max(1, Math.round(parkGrowthPct / 15)) }).map(
                    (_, idx) => {
                      const tx = 32 + idx * 36;
                      const treeScale = 0.75 + (idx % 2) * 0.25;
                      return (
                        <g key={idx} transform={`translate(${tx}, 105) scale(${treeScale})`}>
                          <rect x="-2.5" y="0" width="5" height="14" fill="#78350F" />
                          <circle cx="0" cy="-8" r="13" fill="#22C55E" />
                          <circle cx="-6" cy="-4" r="9" fill="#16A34A" />
                        </g>
                      );
                    }
                  )}
                  {/* Recycled HDPE park bench */}
                  <rect x="172" y="108" width="28" height="4" rx="1" fill="#0284C7" />
                  <rect x="176" y="112" width="3" height="6" fill="#334155" />
                  <rect x="193" y="112" width="3" height="6" fill="#334155" />
                </svg>

                <div className="mt-2.5 flex items-center justify-between text-xs text-[#4A5D52]">
                  <span>Landfill Space Saved</span>
                  <span className="font-mono font-semibold text-[#0D7A4D] tabular-nums">
                    {metrics.landfillM3Saved.toFixed(1)} m³
                  </span>
                </div>
              </div>
            </div>

            {/* Diversion Slider */}
            <div className="bg-white border border-[#DCE4DA] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#14241B]">
                <label htmlFor="diversion-rate-slider">Community Bottle Diversion Rate</label>
                <span className="font-mono font-semibold text-[#0D7A4D] tabular-nums">
                  {diversionRate}% Recycled · {100 - diversionRate}% Landfilled
                </span>
              </div>
              <input
                id="diversion-rate-slider"
                type="range"
                min="0"
                max="100"
                step="1"
                value={diversionRate}
                onChange={(e) => setDiversionRate(parseInt(e.target.value, 10))}
                className="w-full accent-[#0D7A4D] cursor-pointer"
              />
            </div>
          </div>

          {/* Right: Time Horizon & Quantitative Impact */}
          <div className="lg:col-span-5 bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#14241B]">
                  Landfill Decomposition Timeline
                </span>
                <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#DCE4DA]">
                  {([1, 50, 450] as TimeHorizon[]).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTimeHorizon(yr)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                        timeHorizon === yr
                          ? 'bg-[#14241B] text-white'
                          : 'text-[#4A5D52] hover:text-[#14241B]'
                      }`}
                    >
                      {yr}y
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="text-lg font-semibold text-[#14241B]">{horizonInfo.title}</h3>
              <p className="text-sm text-[#4A5D52] leading-relaxed">{horizonInfo.detail}</p>
              <div className="bg-white border border-[#DCE4DA] rounded-lg px-3.5 py-2.5 text-xs font-medium text-[#14241B]">
                Bottle Status at Year {timeHorizon}: {horizonInfo.bottleState}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#DCE4DA]">
              <div className="bg-white border border-[#DCE4DA] rounded-xl p-3.5">
                <span className="block text-xs text-[#4A5D52]">CO₂ Emissions Avoided</span>
                <span className="font-mono text-lg font-semibold text-[#0D7A4D] tabular-nums">
                  {metrics.co2AvoidedKg >= 1000
                    ? `${(metrics.co2AvoidedKg / 1000).toFixed(1)} t`
                    : `${metrics.co2AvoidedKg.toFixed(1)} kg`}
                </span>
              </div>
              <div className="bg-white border border-[#DCE4DA] rounded-xl p-3.5">
                <span className="block text-xs text-[#4A5D52]">Annual Tree Equivalent</span>
                <span className="font-mono text-lg font-semibold text-[#14241B] tabular-nums">
                  {metrics.treesEquivalent.toLocaleString()} trees
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Illustrated Environmental Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden flex flex-col">
          <div className="relative h-56 bg-[#E2E8F0]">
            {!landfillImgError ? (
              <img
                src="/src/assets/images/landfill_comparison_waste_1797023356918.jpg"
                alt="Cross-section of a municipal landfill mound packed with crushed plastic bottles"
                referrerPolicy="no-referrer"
                onError={() => setLandfillImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-stone-300 text-slate-700 p-6 text-center">
                <ShieldAlert className="w-10 h-10 mb-2" />
                <span className="text-sm font-semibold">Municipal Landfill Cross-Section</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <span className="block text-xs font-medium text-rose-200">
                Linear Waste Path · No Recovery
              </span>
              <h3 className="text-lg font-semibold mt-0.5">
                Inside an Unrecycled Bottle Landfill
              </h3>
            </div>
          </div>
          <div className="p-5 space-y-2 text-sm text-[#4A5D52]">
            <p>
              When a PET #1 water bottle is tossed into household trash, it gets crushed into compacted waste cells capped with clay and soil.
            </p>
            <p className="text-xs text-[#14241B] font-medium">
              Result: Valuable polymer is locked underground for 450+ years while virgin oil must be drilled to make the next bottle.
            </p>
          </div>
        </article>

        <article className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden flex flex-col">
          <div className="relative h-56 bg-[#DCFCE7]">
            {!parkImgError ? (
              <img
                src="/src/assets/images/eco_park_restored_1797023357951.jpg"
                alt="Restored green eco-park with trees and benches made from recycled plastic"
                referrerPolicy="no-referrer"
                onError={() => setParkImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-100 to-sky-100 text-emerald-900 p-6 text-center">
                <Leaf className="w-10 h-10 mb-2" />
                <span className="text-sm font-semibold">Restored Urban Eco-Park</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <span className="block text-xs font-medium text-emerald-200">
                Circular Recovery Path · Diverted
              </span>
              <h3 className="text-lg font-semibold mt-0.5">
                Reclaimed Green Space &amp; Recycled Goods
              </h3>
            </div>
          </div>
          <div className="p-5 space-y-2 text-sm text-[#4A5D52]">
            <p>
              Diverting bottles prevents landfill expansion and supplies clean rPET and HDPE #2 feedstock for new bottles, clothing fiber, and weatherproof park benches.
            </p>
            <p className="text-xs text-[#14241B] font-medium">
              Result: Every 10 recycled plastic bottles save enough energy to power a laptop for 24+ hours and keep land free for public parks.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
};
