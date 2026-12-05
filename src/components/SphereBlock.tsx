import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { type BlockData, type MHPSSState } from '../data/mhpssData';
import { DataTopography, StatusSignalBadge } from './DataTopography';
import { MiniC2Chart } from './MiniC2Chart';
import { cn } from '../lib/utils';

interface SphereBlockProps {
  block: BlockData;
  state: MHPSSState;
  onDrillDown: (block: BlockData) => void;
  index: number;
  lang?: 'UK' | 'EN';
}

/**
 * Simplified Plain-Language L2 Card (Zero surface acronyms or R-xxx clutter).
 * Strict visual hierarchy:
 * 1. Plain-language Title + 3-state Badge (Добре / Увага / Погано)
 * 2. Embedded DS C2 Chart (animated gradient bars/donut + legend + meaning)
 * 3. Headline Metric Value + 3-color N/5 bars
 * 4. Plain-language Justification (reacts to ВИКЛ / ВКЛ)
 * 5. Drill-Down Action Trigger ("Детальніше та Паспорт")
 */
export const SphereBlock: React.FC<SphereBlockProps> = ({
  block,
  state,
  onDrillDown,
  index,
  lang = 'UK',
}) => {
  const titleText = lang === 'UK' ? block.titleUK : block.title;
  const descText =
    state === 'asis'
      ? lang === 'UK'
        ? block.descriptionAsIsUK
        : block.descriptionAsIs
      : lang === 'UK'
        ? block.descriptionToBeUK
        : block.descriptionToBe;
  const unitText = lang === 'UK' ? block.headlineUnitUK : block.headlineUnitEN;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onDrillDown(block)}
      className={cn(
        'text-left relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between h-full transition-colors duration-200 group cursor-pointer',
        'border-[length:var(--card-border-width)] border-[var(--border-subtle)]',
        'bg-[var(--surface)] hover:bg-[var(--surface-elevated)]',
        'focus-visible:outline-2 focus-visible:outline-[#FAB007] focus-visible:outline-offset-2'
      )}
    >
      <div className="w-full flex flex-col gap-5 relative z-10">
        {/* 1. Title + 3-State Signal Badge */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base sm:text-lg font-display font-bold text-[var(--text-main)] leading-snug">
            {titleText}
          </h3>
          <StatusSignalBadge tier={block.statusTier} lang={lang} />
        </div>

        {/* 2. Embedded C2 Gradient Chart (first visual anchor right under Title) */}
        <MiniC2Chart spec={block.c2Chart} lang={lang} />

        {/* 3. Unified Headline Numeral + 3-Color N/5 Bars */}
        <div className="pt-1">
          <DataTopography
            value={block.headlineValue}
            unitSuffix={unitText}
            groupId={block.semanticGroup}
            topography={block.topography}
            lang={lang}
            size="card"
            isAlertNumber={block.isAlertNumber}
          />
        </div>

        {/* 4. Concise Plain-Language Explanation */}
        <p
          className={cn(
            'text-sm leading-relaxed',
            state === 'tobe'
              ? 'text-[#1C5A52] dark:text-[#4CC9B8] font-medium'
              : 'text-[var(--text-sec)]'
          )}
        >
          {descText}
        </p>
      </div>

      {/* 5. Clean Drill-Down Button (All technical passbooks/formulas live inside) */}
      <div className="w-full mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 relative z-10">
        <span className="text-xs text-[var(--text-sec)]">
          {lang === 'UK' ? 'Формули, джерела і графік' : 'Formulas, sources & full chart'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-main)] whitespace-nowrap shrink-0 group-hover:underline">
          <span>{lang === 'UK' ? 'Детальніше' : 'Details'}</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </motion.button>
  );
};
