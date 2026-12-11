import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { LIFECYCLE_STAGES } from '../data/recyclingData';

interface RealTimeBottleRecyclerProps {
  externalBottleBurst: number;
  bottlesDivertedTotal: number;
}

interface SimParticle {
  id: number;
  x: number; // 0..1 normalized across canvas width
  yOffset: number;
  kind: 'bottle' | 'flake' | 'cap' | 'pellet' | 'new_bottle';
  color: string;
  speedJitter: number;
}

export const RealTimeBottleRecycler: React.FC<RealTimeBottleRecyclerProps> = ({
  externalBottleBurst,
  bottlesDivertedTotal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRunning, setIsRunning] = useState(true);
  const [speedFactor, setSpeedFactor] = useState(1.2);
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [showCapSeparation, setShowCapSeparation] = useState(true);
  const [processedLive, setProcessedLive] = useState(24);

  const particlesRef = useRef<SimParticle[]>([]);
  const nextIdRef = useRef(1);
  const lastBurstRef = useRef(externalBottleBurst);
  const runningRef = useRef(isRunning);
  const speedRef = useRef(speedFactor);
  const stageIdxRef = useRef(selectedStageIdx);
  const capSepRef = useRef(showCapSeparation);

  runningRef.current = isRunning;
  speedRef.current = speedFactor;
  stageIdxRef.current = selectedStageIdx;
  capSepRef.current = showCapSeparation;

  const injectBottles = (count: number) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: nextIdRef.current++,
        x: -0.02 - i * 0.028,
        yOffset: (Math.random() - 0.5) * 18,
        kind: 'bottle',
        color: i % 3 === 0 ? '#0EA5E9' : '#0D7A4D',
        speedJitter: 0.92 + Math.random() * 0.16,
      });
    }
  };

  useEffect(() => {
    injectBottles(8);
  }, []);

  useEffect(() => {
    if (externalBottleBurst > lastBurstRef.current) {
      const diff = externalBottleBurst - lastBurstRef.current;
      injectBottles(Math.min(diff, 6));
      lastBurstRef.current = externalBottleBurst;
    }
  }, [externalBottleBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let spawnTimer = 0;
    let gearAngle = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(600, Math.floor(rect.width));
      const height = Math.max(280, Math.floor(rect.height));
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      if (runningRef.current) {
        const s = speedRef.current;
        gearAngle += dt * 4.2 * s;
        spawnTimer += dt * s;

        if (spawnTimer > 1.15 && particlesRef.current.length < 48) {
          spawnTimer = 0;
          particlesRef.current.push({
            id: nextIdRef.current++,
            x: 0.01,
            yOffset: (Math.random() - 0.5) * 14,
            kind: 'bottle',
            color: Math.random() > 0.35 ? '#0EA5E9' : '#0D7A4D',
            speedJitter: 0.95 + Math.random() * 0.12,
          });
        }

        const nextParticles: SimParticle[] = [];
        let completedThisFrame = 0;

        for (const p of particlesRef.current) {
          p.x += dt * 0.095 * s * p.speedJitter;

          // Stage transitions along X
          if (p.x >= 0.36 && p.kind === 'bottle') {
            // Shred into 2 flakes + optional floating cap
            nextParticles.push({
              ...p,
              id: nextIdRef.current++,
              kind: 'flake',
              yOffset: -6,
            });
            nextParticles.push({
              ...p,
              id: nextIdRef.current++,
              kind: 'flake',
              x: p.x - 0.012,
              yOffset: 8,
            });
            if (capSepRef.current) {
              nextParticles.push({
                ...p,
                id: nextIdRef.current++,
                kind: 'cap',
                yOffset: -24,
              });
            }
            continue;
          }

          if (p.kind === 'cap' && p.x >= 0.66) {
            // Skimmed out cleanly at end of float-sink bath
            continue;
          }

          if (p.x >= 0.67 && p.kind === 'flake') {
            p.kind = 'pellet';
          }

          if (p.x >= 0.85 && p.kind === 'pellet') {
            p.kind = 'new_bottle';
            p.yOffset = 0;
          }

          if (p.x > 1.02) {
            if (p.kind === 'new_bottle') {
              completedThisFrame += 1;
            }
            continue;
          }

          nextParticles.push(p);
        }

        particlesRef.current = nextParticles;
        if (completedThisFrame > 0) {
          setProcessedLive((prev) => prev + completedThisFrame);
        }
      }

      // Draw crisp daylight factory background
      ctx.fillStyle = '#F6F8F5';
      ctx.fillRect(0, 0, width, height);

      const stageWidth = width / 6;
      const beltY = height * 0.6;

      // Stage zones
      LIFECYCLE_STAGES.forEach((stage, idx) => {
        const sx = idx * stageWidth;
        const isSelected = stageIdxRef.current === idx;

        ctx.fillStyle = isSelected ? 'rgba(13, 122, 77, 0.08)' : idx % 2 === 0 ? '#FFFFFF' : '#F2F6F1';
        ctx.fillRect(sx, 0, stageWidth, height);

        if (idx > 0) {
          ctx.strokeStyle = '#DCE4DA';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, height);
          ctx.stroke();
        }

        if (isSelected) {
          ctx.strokeStyle = '#0D7A4D';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx + 2, 2, stageWidth - 4, height - 4);
        }

        // Stage header label
        ctx.fillStyle = isSelected ? '#0D7A4D' : '#14241B';
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${stage.stepNumber}. ${stage.title.split(' ')[0]}`, sx + 10, 22);
      });

      // Conveyor belt base
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, beltY - 12, width, 24);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, beltY - 12);
      ctx.lineTo(width, beltY - 12);
      ctx.moveTo(0, beltY + 12);
      ctx.lineTo(width, beltY + 12);
      ctx.stroke();

      // Stage 2: Optical Infrared Scanner Arch (x ~ 0.17..0.33)
      const optX = stageWidth * 1.5;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(optX - 24, beltY - 68, 48, 44);
      ctx.fillStyle = '#38BDF8';
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now * 0.008);
      ctx.beginPath();
      ctx.moveTo(optX - 18, beltY - 24);
      ctx.lineTo(optX + 18, beltY - 24);
      ctx.lineTo(optX + 30, beltY + 8);
      ctx.lineTo(optX - 30, beltY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Stage 3: Shredder Granulator Blades (x ~ 0.34..0.50)
      const shredX = stageWidth * 2.45;
      ctx.fillStyle = '#475569';
      ctx.fillRect(shredX - 28, beltY - 56, 56, 74);
      [shredX - 12, shredX + 12].forEach((gx, idx) => {
        ctx.save();
        ctx.translate(gx, beltY - 18);
        ctx.rotate(idx === 0 ? gearAngle : -gearAngle);
        ctx.fillStyle = '#CBD5E1';
        for (let t = 0; t < 6; t++) {
          ctx.rotate(Math.PI / 3);
          ctx.fillRect(-3, -14, 6, 28);
        }
        ctx.restore();
      });

      // Stage 4: Hot Wash & Float-Sink Bath (x ~ 0.50..0.67)
      const bathX = stageWidth * 3.05;
      const bathW = stageWidth * 0.9;
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2;
      ctx.fillRect(bathX, beltY - 46, bathW, 76);
      ctx.strokeRect(bathX, beltY - 46, bathW, 76);
      ctx.fillStyle = '#0369A1';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('85°C WASH', bathX + 8, beltY - 30);

      // Stage 5: Extruder Melt Chamber (x ~ 0.67..0.83)
      const extX = stageWidth * 4.5;
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(extX - 30, beltY - 44, 60, 58);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(extX - 22, beltY - 22, 44, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('265°C', extX - 15, beltY - 29);

      // Stage 6: Blow Molding Arch (x ~ 0.83..1.0)
      const moldX = stageWidth * 5.45;
      ctx.fillStyle = '#0D7A4D';
      ctx.fillRect(moldX - 24, beltY - 56, 48, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('rPET', moldX - 12, beltY - 31);

      // Render particles
      for (const p of particlesRef.current) {
        const px = p.x * width;
        let py = beltY + p.yOffset * 0.5;

        if (p.kind === 'cap') {
          py = beltY - 34 + Math.sin(now * 0.006 + p.id) * 3;
        } else if (p.kind === 'flake' && p.x > 0.5 && p.x < 0.67) {
          py = beltY + 14; // Dense PET sinks in bath
        }

        if (p.kind === 'bottle') {
          ctx.fillStyle = '#E0F2FE';
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px - 10, py - 8, 20, 14, 4);
          ctx.fill();
          ctx.stroke();
          // Bottle cap
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(px + 9, py - 5, 4, 8);
        } else if (p.kind === 'flake') {
          ctx.fillStyle = p.x > 0.5 ? '#38BDF8' : '#7DD3FC';
          ctx.fillRect(px - 4, py - 3, 7, 5);
        } else if (p.kind === 'cap') {
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'pellet') {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'new_bottle') {
          ctx.fillStyle = '#ECFDF5';
          ctx.strokeStyle = '#0D7A4D';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(px - 7, py - 24, 14, 24, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#0D7A4D';
          ctx.fillRect(px - 3, py - 28, 6, 4);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeStage = LIFECYCLE_STAGES[selectedStageIdx];
  const combinedBottles = processedLive + bottlesDivertedTotal;
  const flakesKg = (combinedBottles * 0.022).toFixed(2);
  const energySavedKwh = (combinedBottles * 0.14).toFixed(1);
  const oilSavedLiters = (combinedBottles * 0.045).toFixed(2);

  return (
    <section
      id="bottle-lifecycle"
      className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#F2F6F1] border-b border-[#DCE4DA]">
        <div>
          <h2 className="text-xl font-semibold text-[#14241B]">
            Real-Time Plastic Bottle Recycling Line
          </h2>
          <p className="text-sm text-[#4A5D52]">
            Watch PET #1 bottles get optically scanned, shredded into flakes, hot-washed, melted into rPET pellets, and molded into new bottles in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => injectBottles(10)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D7A4D] rounded-lg hover:bg-[#09603C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Feed 10 Bottles</span>
          </button>
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-lg hover:bg-[#F6F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'Pause Line' : 'Run Line'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              particlesRef.current = [];
              injectBottles(8);
              setProcessedLive(0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#14241B] bg-white border border-[#DCE4DA] rounded-lg hover:bg-[#F6F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Belt</span>
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Stage (7 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
          <div className="rounded-xl border border-[#DCE4DA] overflow-hidden bg-[#F6F8F5]">
            <canvas
              ref={canvasRef}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientX - rect.left) / rect.width;
                const stageIdx = Math.min(5, Math.max(0, Math.floor(ratio * 6)));
                setSelectedStageIdx(stageIdx);
              }}
              className="w-full h-72 block cursor-pointer"
              aria-label="Real-time plastic bottle recycling plant simulation canvas"
            />
          </div>

          {/* 6 Stage Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {LIFECYCLE_STAGES.map((stage, idx) => {
              const active = idx === selectedStageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageIdx(idx)}
                  className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0D7A4D] text-white border-[#0D7A4D]'
                      : 'bg-[#F6F8F5] text-[#14241B] border-[#DCE4DA] hover:bg-[#EEF2ED]'
                  }`}
                >
                  <span className="block font-mono text-[11px] opacity-80">
                    Stage {stage.stepNumber}
                  </span>
                  <span className="block text-xs font-semibold truncate mt-0.5">
                    {stage.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Real-Time Process Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-3.5">
              <span className="block text-xs text-[#4A5D52]">Bottles Recycled</span>
              <span className="font-mono text-xl font-semibold text-[#14241B] tabular-nums">
                {combinedBottles.toLocaleString()}
              </span>
            </div>
            <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-3.5">
              <span className="block text-xs text-[#4A5D52]">Clean rPET Yield</span>
              <span className="font-mono text-xl font-semibold text-[#0D7A4D] tabular-nums">
                {flakesKg} kg
              </span>
            </div>
            <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-3.5">
              <span className="block text-xs text-[#4A5D52]">Energy Saved</span>
              <span className="font-mono text-xl font-semibold text-[#0284C7] tabular-nums">
                {energySavedKwh} kWh
              </span>
            </div>
            <div className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-3.5">
              <span className="block text-xs text-[#4A5D52]">Crude Oil Saved</span>
              <span className="font-mono text-xl font-semibold text-[#14241B] tabular-nums">
                {oilSavedLiters} L
              </span>
            </div>
          </div>
        </div>

        {/* Right Control & Concept Deck (4 cols) */}
        <div className="lg:col-span-4 bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#4A5D52]">
              <span className="font-semibold text-[#0D7A4D]">
                Stage {activeStage.stepNumber} of 6
              </span>
              <span className="font-mono tabular-nums">{activeStage.temperature}</span>
            </div>
            <h3 className="text-lg font-semibold text-[#14241B]">{activeStage.title}</h3>
            <p className="text-sm text-[#4A5D52] leading-relaxed">{activeStage.detail}</p>
            <div className="pt-2 border-t border-[#DCE4DA] flex items-center justify-between text-xs">
              <span className="text-[#4A5D52]">Stage Output</span>
              <span className="font-semibold text-[#14241B]">{activeStage.outputProduct}</span>
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-[#DCE4DA]">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#14241B] mb-1.5">
                <label htmlFor="belt-speed-slider">Conveyor Line Speed</label>
                <span className="font-mono tabular-nums">{speedFactor.toFixed(1)}x</span>
              </div>
              <input
                id="belt-speed-slider"
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={speedFactor}
                onChange={(e) => setSpeedFactor(parseFloat(e.target.value))}
                className="w-full accent-[#0D7A4D] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#4A5D52] mt-1">
                <span>0.5x Inspect</span>
                <span>1.5x Standard</span>
                <span>2.5x Surge</span>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#14241B] cursor-pointer">
              <input
                type="checkbox"
                checked={showCapSeparation}
                onChange={(e) => setShowCapSeparation(e.target.checked)}
                className="mt-0.5 accent-[#0D7A4D] rounded cursor-pointer"
              />
              <span>
                <strong>Show PP #5 Cap Float Separation:</strong> Red bottle caps float to the top in Stage 4 while dense PET flakes sink.
              </span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
