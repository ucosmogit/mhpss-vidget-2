import React from 'react';
import { motion } from 'motion/react';
import { Zap } from 'lucide-react';
import type { C2CardChartSpec } from '../data/mhpssData';

interface MiniC2ChartProps {
  spec: C2CardChartSpec;
  lang: 'UK' | 'EN';
}

function toneGradient(tone: 'teal' | 'amber' | 'red' | 'blue'): string {
  switch (tone) {
    case 'red':
      return 'linear-gradient(180deg, #FB6D3A 0%, #C0391A 65%, #5C2826 100%)';
    case 'amber':
      return 'linear-gradient(180deg, #FAB007 0%, #C88318 65%, #1C5A52 100%)';
    case 'blue':
      return 'linear-gradient(180deg, #3898B8 0%, #1C6E86 65%, #0B3A4D 100%)';
    case 'teal':
    default:
      return 'linear-gradient(180deg, #4CC9B8 0%, #2C6E64 65%, #123C3A 100%)';
  }
}

function toneHorizontalGradient(tone: 'teal' | 'amber' | 'red' | 'blue'): string {
  switch (tone) {
    case 'red':
      return 'linear-gradient(90deg, #C0391A 0%, #FB6D3A 100%)';
    case 'amber':
      return 'linear-gradient(90deg, #C88318 0%, #FAB007 100%)';
    case 'blue':
      return 'linear-gradient(90deg, #1C6E86 0%, #4CC9B8 100%)';
    case 'teal':
    default:
      return 'linear-gradient(90deg, #1C5A52 0%, #4CC9B8 100%)';
  }
}

/**
 * Embedded DS C2 Chart Module for L2 Cards:
 * Renders animated gradient bars / donut gap ring / stacked funding bars
 * inside a clean dark architectural frame with full plain-language legend & "Що це" caption.
 */
export const MiniC2Chart: React.FC<MiniC2ChartProps> = ({ spec, lang }) => {
  const maxVal = Math.max(
    1,
    ...spec.items.map((item) => item.value + (item.secondaryValue ?? 0))
  );

  return (
    <div className="w-full rounded-xl bg-[#061820] border border-[#2C6E64]/35 p-3.5 sm:p-4 text-[#F2EADB]">
      {/* Visual Area */}
      {spec.variant === 'donut-gap' && (
        <div className="flex items-center gap-4 py-1">
          <div className="relative w-20 h-20 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#1C5A52"
                strokeWidth="13"
                strokeOpacity="0.45"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke={spec.donutPercent && spec.donutPercent > 80 ? '#E04832' : '#FAB007'}
                strokeWidth="13"
                strokeLinecap="butt"
                strokeDasharray={2 * Math.PI * 38}
                initial={{ strokeDashoffset: 2 * Math.PI * 38 }}
                animate={{
                  strokeDashoffset:
                    2 * Math.PI * 38 * (1 - Math.min(100, spec.donutPercent ?? 50) / 100),
                }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono text-base font-bold text-[#F2EADB] tabular-nums">
              {spec.donutCenterLabel}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            {spec.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#E9DEC9]/85 truncate">
                  {lang === 'UK' ? item.labelUK : item.labelEN}
                </span>
                <span className="font-mono font-bold text-[#F2EADB] tabular-nums shrink-0">
                  {item.displayValue}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {spec.variant === 'bar-gradient' && (
        <div className="h-[104px] flex items-end justify-around gap-3 pt-4 pb-1 border-b border-white/10">
          {spec.items.map((item, idx) => {
            const pct = Math.max(12, Math.round((item.value / maxVal) * 100));
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="font-mono text-[10px] font-bold text-[#F2EADB] tabular-nums flex items-center gap-0.5">
                  {item.isProblemZone && (
                    <Zap className="w-2.5 h-2.5 text-[#FAB007]" aria-hidden="true" />
                  )}
                  {item.displayValue}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(18, Math.round(pct * 0.62))}px` }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-[44px] rounded-t-md"
                  style={{ background: toneGradient(item.tone) }}
                />
                <span className="font-mono text-[10px] text-[#E9DEC9]/75">
                  {lang === 'UK' ? item.labelUK : item.labelEN}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {spec.variant === 'stacked-gradient' && (
        <div className="space-y-2.5 py-1">
          {spec.items.map((item, idx) => {
            const total = item.value + (item.secondaryValue ?? 0);
            const firstPct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            const secondPct = 100 - firstPct;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#E9DEC9]/90 truncate">
                    {lang === 'UK' ? item.labelUK : item.labelEN}
                  </span>
                  <span className="font-mono font-bold text-[#F2EADB] tabular-nums shrink-0">
                    {item.displayValue}
                  </span>
                </div>
                <div className="w-full h-3 rounded-sm bg-[#030D12] overflow-hidden flex">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${firstPct}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.08 }}
                    className="h-full"
                    style={{ background: toneHorizontalGradient('blue') }}
                  />
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${secondPct}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.08 + 0.1 }}
                    className="h-full"
                    style={{ background: toneHorizontalGradient('amber') }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {spec.variant === 'horizontal-gap' && (
        <div className="space-y-2 py-1">
          {spec.items.map((item, idx) => {
            const widthPct = item.value === 0 ? 4 : Math.max(10, Math.round((item.value / maxVal) * 100));
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#E9DEC9]/90 truncate flex items-center gap-1">
                    {item.isProblemZone && (
                      <Zap className="w-2.5 h-2.5 text-[#FAB007] shrink-0" aria-hidden="true" />
                    )}
                    {lang === 'UK' ? item.labelUK : item.labelEN}
                  </span>
                  <span className="font-mono font-bold text-[#F2EADB] tabular-nums shrink-0">
                    {item.displayValue}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-sm bg-[#030D12] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ duration: 0.55, delay: idx * 0.06 }}
                    className="h-full rounded-sm"
                    style={{ background: toneHorizontalGradient(item.tone) }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Plain-Language Legend & Explanation */}
      <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono text-[#E9DEC9]/80">
          {spec.legendItems.map((leg, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                style={{ backgroundColor: leg.color }}
                aria-hidden="true"
              />
              <span>{lang === 'UK' ? leg.labelUK : leg.labelEN}</span>
            </span>
          ))}
        </div>
        <p className="text-[11px] leading-snug text-[#A7C4A0]">
          <strong className="text-[#E8DCA8] font-mono uppercase text-[10px]">
            {lang === 'UK' ? 'Що це: ' : 'Meaning: '}
          </strong>
          {lang === 'UK' ? spec.captionUK : spec.captionEN}
        </p>
      </div>
    </div>
  );
};
