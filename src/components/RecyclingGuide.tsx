import React from 'react';
import { Check, Info, X } from 'lucide-react';
import { RESIN_GUIDE } from '../data/recyclingData';

export const RecyclingGuide: React.FC = () => {
  return (
    <section
      id="recycling-guide"
      className="bg-white border border-[#DCE4DA] rounded-2xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-[#F2F6F1] border-b border-[#DCE4DA]">
        <h2 className="text-xl font-semibold text-[#14241B]">
          Understandable Plastic Recycling Guide
        </h2>
        <p className="text-sm text-[#4A5D52]">
          Check the chasing-arrows resin number on the bottom of every container so your curbside bin stays clean and valuable.
        </p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {RESIN_GUIDE.map((entry) => {
          const isGood = entry.recyclable === 'Widely Recycled';
          const isWarn = entry.recyclable === 'Check Local Rules';

          return (
            <div
              key={entry.code}
              className="bg-[#F6F8F5] border border-[#DCE4DA] rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-semibold text-[#14241B]">
                    {entry.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isGood
                        ? 'text-[#0D7A4D]'
                        : isWarn
                          ? 'text-amber-700'
                          : 'text-rose-700'
                    }`}
                  >
                    {isGood ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isWarn ? (
                      <Info className="w-3.5 h-3.5" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                    <span>{entry.recyclable}</span>
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[#14241B]">{entry.name}</h3>
                <p className="text-xs text-[#4A5D52] leading-relaxed">
                  <strong className="text-[#14241B]">Found in:</strong> {entry.commonItems}
                </p>
                <p className="text-xs text-[#4A5D52] leading-relaxed">
                  <strong className="text-[#14241B]">Becomes:</strong> {entry.secondLife}
                </p>
              </div>

              <div className="pt-3 border-t border-[#DCE4DA] text-xs text-[#14241B] leading-relaxed">
                <strong>Prep tip:</strong> {entry.prepRule}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
