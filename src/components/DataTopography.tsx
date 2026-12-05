import React from 'react';
import {
  semanticPalette,
  statusTierPalette,
  type MetricTopography,
  type SemanticGroupId,
  type StatusTier,
  type TrendDirection,
  type TrendEvaluation,
} from '../data/paletteRegistry';
import { cn } from '../lib/utils';

interface StatusSignalBadgeProps {
  tier: StatusTier;
  lang: 'UK' | 'EN';
  darkSurface?: boolean;
}

/**
 * Unified 3-State Signal Badge (OUT-6 compliant: color + icon + text label):
 * Strictly Добре (Teal) / Увага (Amber-Gold) / Погано (Red).
 */
export const StatusSignalBadge: React.FC<StatusSignalBadgeProps> = ({
  tier,
  lang,
  darkSurface = false,
}) => {
  const meta = statusTierPalette[tier];
  const Icon = meta.icon;
  const textColor = darkSurface ? meta.darkText : meta.lightText;
  const bg = darkSurface ? meta.darkBg : meta.lightBg;
  const border = darkSurface ? meta.darkBorder : meta.lightBorder;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-bold tracking-wide shrink-0 border"
      style={{
        color: textColor,
        backgroundColor: bg,
        borderColor: border,
      }}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{lang === 'UK' ? meta.labelUK : meta.labelEN}</span>
    </span>
  );
};

interface GroupAttributionProps {
  groupId: SemanticGroupId;
  lang: 'UK' | 'EN';
  darkSurface?: boolean;
  extraText?: string;
}

/**
 * Used in Drill-Down & Technical Specs to attribute underlying dataset group.
 */
export const GroupAttribution: React.FC<GroupAttributionProps> = ({
  groupId,
  lang,
  darkSurface = false,
  extraText,
}) => {
  const group = semanticPalette[groupId];
  const Icon = group.icon;

  return (
    <div
      className={cn(
        'flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] leading-none',
        darkSurface ? 'text-[#E8DCA8]' : group.textColorClass
      )}
    >
      <Icon
        className="w-3.5 h-3.5 shrink-0"
        style={{ color: darkSurface ? group.barHex : undefined }}
        aria-hidden="true"
      />
      <span className="truncate">{lang === 'UK' ? group.labelUK : group.labelEN}</span>
      {extraText && (
        <>
          <span aria-hidden="true" className="opacity-50">·</span>
          <span className="opacity-80 truncate">{extraText}</span>
        </>
      )}
    </div>
  );
};

interface DataTopographyProps {
  value: string;
  unitSuffix?: string;
  groupId: SemanticGroupId;
  topography: MetricTopography;
  lang: 'UK' | 'EN';
  size?: 'hero' | 'hero-dominant' | 'card';
  darkSurface?: boolean;
  isAlertNumber?: boolean;
}

function getEvaluationBarAndTextColor(evaluation: TrendEvaluation, darkSurface: boolean): string {
  const meta = statusTierPalette[evaluation];
  return darkSurface ? meta.darkText : meta.lightText;
}

function getArrowGlyph(direction: TrendDirection): string {
  if (direction === 'up') return '▲';
  if (direction === 'down') return '▼';
  return '→';
}

/**
 * Unified Numeral Typography + 3-State Signal Topography:
 * - All non-alert numerals share unified JetBrains Mono tabular-nums in neutral surface ink.
 * - Only critical alerts (`isAlertNumber === true`) use Collision Red.
 * - Both `N/5` bars AND directional signal strictly use ONLY the 3 states: Добре / Увага / Погано.
 */
export const DataTopography: React.FC<DataTopographyProps> = ({
  value,
  unitSuffix,
  topography,
  lang,
  size = 'card',
  darkSurface = false,
  isAlertNumber = false,
}) => {
  const stateColor = getEvaluationBarAndTextColor(topography.evaluation, darkSurface);
  const stateMeta = statusTierPalette[topography.evaluation];
  const barHex = darkSurface ? stateMeta.darkBarHex : stateMeta.lightBarHex;
  const arrowGlyph = getArrowGlyph(topography.direction);
  const deltaText = lang === 'UK' ? topography.deltaLabelUK : topography.deltaLabelEN;
  const weightText = lang === 'UK' ? topography.weightLabelUK : topography.weightLabelEN;

  const valueSizeClass =
    size === 'hero-dominant'
      ? 'text-3xl sm:text-4xl font-bold tracking-tight'
      : size === 'hero'
        ? 'text-2xl sm:text-3xl font-bold tracking-tight'
        : 'text-2xl sm:text-[26px] font-bold tracking-tight';

  const barHeights = size === 'card' ? [6, 9, 12, 15, 18] : [7, 10, 13, 16, 19];
  const barWidth = size === 'card' ? 'w-[3px]' : 'w-[3px]';

  const numberColorClass = isAlertNumber
    ? darkSurface
      ? 'text-[#FF5C63]'
      : 'text-[#C0391A] dark:text-[#FF5C63] high-contrast:text-[#A30710]'
    : darkSurface
      ? 'text-[#F2EADB]'
      : 'text-[var(--text-main)]';

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="flex flex-wrap items-baseline gap-x-3 gap-y-2"
        aria-label={`${value}${unitSuffix ?? ''}, ${lang === 'UK' ? stateMeta.labelUK : stateMeta.labelEN}, ${deltaText}`}
      >
        {/* Left: 5-bar signal colored strictly by 3-state status (Добре / Увага / Погано) */}
        <div
          className="inline-flex items-end gap-[2.5px] shrink-0 self-center"
          title={`${topography.weight}/5 · ${lang === 'UK' ? stateMeta.labelUK : stateMeta.labelEN} · ${weightText}`}
          aria-hidden="true"
        >
          {barHeights.map((h, idx) => {
            const active = idx < topography.weight;
            return (
              <span
                key={idx}
                className={cn(barWidth, 'rounded-[1px] transition-opacity')}
                style={{
                  height: `${h}px`,
                  backgroundColor: active
                    ? barHex
                    : darkSurface
                      ? 'rgba(233, 222, 201, 0.16)'
                      : 'rgba(11, 36, 34, 0.14)',
                }}
              />
            );
          })}
          <span
            className="ml-1 font-mono text-[10px] font-bold tabular-nums leading-none"
            style={{ color: stateColor }}
          >
            {topography.weight}/5
          </span>
        </div>

        {/* Center: Unified Monospace Tabular Numeral */}
        <div className={cn('font-mono tabular-nums leading-none', valueSizeClass, numberColorClass)}>
          {value}
          {unitSuffix && (
            <span
              className={cn(
                'font-sans text-[0.46em] font-medium ml-1.5',
                darkSurface ? 'text-[#E9DEC9]/80' : 'text-[var(--text-sec)]'
              )}
            >
              {unitSuffix.trim()}
            </span>
          )}
        </div>

        {/* Right: Contextual Direction Arrow + State Label */}
        <div className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold leading-tight self-center">
          <span className="text-xs leading-none shrink-0" style={{ color: stateColor }} aria-hidden="true">
            {arrowGlyph}
          </span>
          <span className="tabular-nums" style={{ color: stateColor }}>
            {deltaText}
          </span>
        </div>
      </div>
    </div>
  );
};
