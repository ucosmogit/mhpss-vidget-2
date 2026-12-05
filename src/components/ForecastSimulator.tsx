import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Users, DollarSign, ShieldCheck, TrendingUp } from 'lucide-react';
import { FORECAST_MODEL_PARAMS, UNIT_ECONOMICS_PROFILE } from '../data/mhpssData';
import { StatusSignalBadge } from './DataTopography';

interface ForecastSimulatorProps {
  lang?: 'UK' | 'EN';
}

function formatCompactUsd(usd: number): string {
  if (usd >= 1e9) return `$${(usd / 1e9).toFixed(2)}B`;
  if (usd >= 1e6) return `$${(usd / 1e6).toFixed(2)}M`;
  if (usd >= 1e3) return `$${(usd / 1e3).toFixed(1)}K`;
  return `$${usd.toFixed(0)}`;
}

/**
 * Interactive 2026–2030 Scenario Model (L1 Sandbox / Assumption Tier).
 * Strictly separated from verified 2024–8M 2026 facts per ANTIHALTURA DATA-5 & DATA-6.
 */
export const ForecastSimulator: React.FC<ForecastSimulatorProps> = ({ lang = 'UK' }) => {
  const [coveragePct, setCoveragePct] = useState<number>(15);
  const [horizonYears, setHorizonYears] = useState<number>(3);

  const model = useMemo(() => {
    const cohort = FORECAST_MODEL_PARAMS.cohort2030ModSevere; // 3,094,000 (R-232)
    const targetPersons = Math.round(cohort * (coveragePct / 100));
    const sessionsPerPersonYr = UNIT_ECONOMICS_PROFILE.perSession.toBeGoldenWindowSessions; // 5 (R-008)
    const annualSessions = targetPersons * sessionsPerPersonYr;
    const specialistAnnualCap =
      UNIT_ECONOMICS_PROFILE.perSession.specialistAntiBurnoutCapMonth * 12; // 90 * 12 = 1,080
    const requiredSpecialists = Math.ceil(annualSessions / specialistAnnualCap);
    const existingMhPositions = 5519; // R-186 verified
    const specialistLoadPct = (requiredSpecialists / existingMhPositions) * 100;

    const programCostUsd =
      targetPersons * UNIT_ECONOMICS_PROFILE.perPerson.healPbcRateUsd * horizonYears; // $50/person
    const avoidedDisabilityUsd =
      targetPersons *
      UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr *
      horizonYears; // $2,965/person/yr
    const preservedGdpUsd =
      targetPersons *
      UNIT_ECONOMICS_PROFILE.perPerson.preservedGdpUsdYr *
      horizonYears; // $5,849.70/person/yr

    const annualPreservedGdpPctOfWdi2025 =
      ((targetPersons * UNIT_ECONOMICS_PROFILE.perPerson.preservedGdpUsdYr) /
        (FORECAST_MODEL_PARAMS.gdp2025NominalUsdB * 1e9)) *
      100;

    const chisholmLowUsd = programCostUsd * FORECAST_MODEL_PARAMS.chisholmRoiLow; // 3.8x
    const chisholmHighUsd = programCostUsd * FORECAST_MODEL_PARAMS.chisholmRoiHigh; // 4.0x

    return {
      cohort,
      targetPersons,
      annualSessions,
      requiredSpecialists,
      specialistLoadPct,
      programCostUsd,
      avoidedDisabilityUsd,
      preservedGdpUsd,
      annualPreservedGdpPctOfWdi2025,
      chisholmLowUsd,
      chisholmHighUsd,
    };
  }, [coveragePct, horizonYears]);

  return (
    <section
      id="forecast-section"
      aria-label={lang === 'UK' ? 'Прогнозний сценарій 2026–2030' : '2026–2030 Forecast Scenario'}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 no-print"
    >
      <div className="rounded-3xl bg-[var(--surface)] border-[length:var(--card-border-width)] border-[var(--border-subtle)] p-5 sm:p-8 lg:p-10 space-y-8">
        {/* Explicit Assumption Header */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C8901A]/15 border border-[#C8901A]/40 font-mono text-[11px] font-bold text-[#9B6E0A] dark:text-[#FAB007]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'UK'
                    ? '⚠ СЦЕНАРНЕ ПРИПУЩЕННЯ · НЕ ЗМІШУЄТЬСЯ З ФАКТАМИ 2024–2026'
                    : '⚠ SCENARIO ASSUMPTION · SEPARATE FROM VERIFIED 2024–2026 FACTS'}
                </span>
              </span>
              <StatusSignalBadge tier="attention" lang={lang} />
            </div>

            <h2 className="text-xl sm:text-3xl font-display font-bold text-[var(--text-main)] leading-tight pt-1">
              {lang === 'UK'
                ? 'Прогнозний калькулятор впливу на 2026–2030 роки'
                : '2026–2030 Scenario & Macro Impact Calculator'}
            </h2>
            <p className="text-sm text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? 'Перевірте, скільки фахівців потрібно та який макроефект до ВВП (2025 WDI $214.23B) дає раннє підключення цільової когорти через Цифровий міст замість втрат непрацездатності.'
                : 'Explore required specialist capacity and GDP impact (traced to 2025 WDI $214.23B) when scaling early digital care instead of letting treatable distress turn into disability.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] shrink-0 font-mono text-xs space-y-1">
            <div className="text-[var(--text-sec)] uppercase text-[10px] font-bold tracking-wider">
              {lang === 'UK' ? 'Базова когорта потреби (R-232)' : 'Target Need Cohort (R-232)'}
            </div>
            <div className="text-lg font-bold text-[var(--text-main)] tabular-nums">
              3,094,000 {lang === 'UK' ? 'осіб' : 'persons'}
            </div>
            <div className="text-[11px] text-[var(--text-sec)]">
              {lang === 'UK' ? '9.1% від 34M (конфлікт К-22 з 3.9M розкрито)' : '9.1% of 34M (conflict K-22 vs 3.9M disclosed)'}
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="forecast-coverage-slider"
                className="text-sm font-bold text-[var(--text-main)]"
              >
                {lang === 'UK' ? 'Частка охоплення потреби (%)' : 'Target Cohort Coverage (%)'}
              </label>
              <span className="font-mono text-base font-bold text-[#1C5A52] dark:text-[#4CC9B8] tabular-nums">
                {coveragePct}% ({model.targetPersons.toLocaleString('en-US')} {lang === 'UK' ? 'осіб' : 'ppl'})
              </span>
            </div>
            <input
              id="forecast-coverage-slider"
              type="range"
              min={5}
              max={50}
              step={5}
              value={coveragePct}
              onChange={(e) => setCoveragePct(Number(e.target.value))}
              className="w-full accent-[#1C5A52] dark:accent-[#4CC9B8] cursor-pointer h-2 rounded-lg"
            />
            <div className="flex justify-between font-mono text-[10px] text-[var(--text-sec)]">
              <span>5% (~155K)</span>
              <span>25% (~774K)</span>
              <span>50% (~1.55M)</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="forecast-horizon-slider"
                className="text-sm font-bold text-[var(--text-main)]"
              >
                {lang === 'UK' ? 'Горизонт розрахунку (років)' : 'Projection Horizon (Years)'}
              </label>
              <span className="font-mono text-base font-bold text-[var(--text-main)] tabular-nums">
                {horizonYears} {lang === 'UK' ? (horizonYears === 1 ? 'рік' : horizonYears < 5 ? 'роки' : 'років') : horizonYears === 1 ? 'year' : 'years'}
              </span>
            </div>
            <input
              id="forecast-horizon-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={horizonYears}
              onChange={(e) => setHorizonYears(Number(e.target.value))}
              className="w-full accent-[#FAB007] cursor-pointer h-2 rounded-lg"
            />
            <div className="flex justify-between font-mono text-[10px] text-[var(--text-sec)]">
              <span>2026 (1р)</span>
              <span>2026–2028 (3р)</span>
              <span>2026–2030 (5р)</span>
            </div>
          </div>
        </div>

        {/* 4 Computed Outcome Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Workforce Demand */}
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[var(--text-sec)]">
              <Users className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8]" aria-hidden="true" />
              <span>{lang === 'UK' ? 'Потрібні фахівці' : 'Required Specialists'}</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[var(--text-main)] tabular-nums">
              {model.requiredSpecialists.toLocaleString('en-US')}
            </div>
            <p className="text-xs text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? `${model.annualSessions.toLocaleString('en-US')} сесій/рік ÷ 1,080 (90/міс.) — це ${model.specialistLoadPct.toFixed(1)}% від 5,519 посад (R-186).`
                : `${model.annualSessions.toLocaleString('en-US')} sessions/yr ÷ 1,080 (90/mo) = ${model.specialistLoadPct.toFixed(1)}% of 5,519 MH roles.`}
            </p>
          </div>

          {/* Card 2: Direct Program Cost */}
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[var(--text-sec)]">
              <DollarSign className="w-4 h-4 text-[#0E4D63] dark:text-[#58B7D4]" aria-hidden="true" />
              <span>{lang === 'UK' ? 'Вартість програми ($50/ос.)' : 'Program Cost ($50/person)'}</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[var(--text-main)] tabular-nums">
              {formatCompactUsd(model.programCostUsd)}
            </div>
            <p className="text-xs text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? `По ставці СБ $50/особу ($10.00 за 1 сесію у 5-сесійному вікні) за ${horizonYears} р.`
                : `At $50/person WB anchor ($10.00 per session across 5-session course) over ${horizonYears} yr.`}
            </p>
          </div>

          {/* Card 3: Avoided Disability Fiscal Risk */}
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[var(--text-sec)]">
              <ShieldCheck className="w-4 h-4 text-[#C8901A] dark:text-[#FAB007]" aria-hidden="true" />
              <span>{lang === 'UK' ? 'Уникнений фіскальний ризик' : 'Avoided Fiscal Risk'}</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[var(--text-main)] tabular-nums">
              {formatCompactUsd(model.avoidedDisabilityUsd)}
            </div>
            <p className="text-xs text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? 'Умовна верхня межа: $2,965/рік на 1 особу (ПФУ $1,965 + НСЗУ $1,000, ⚠ Припущ.).'
                : 'Upper bound: $2,965/person/yr (PFU $1,965 + NHSU $1,000, ⚠ Assumption).'}
            </p>
          </div>

          {/* Card 4: Preserved GDP & Chisholm ROI */}
          <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[#1C5A52]/35 space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#1C5A52] dark:text-[#4CC9B8]">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'UK' ? 'Збережений ВВП та ROI' : 'Preserved GDP & ROI'}</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[#1C5A52] dark:text-[#4CC9B8] tabular-nums">
              {formatCompactUsd(model.preservedGdpUsd)}
            </div>
            <p className="text-xs text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? `+${model.annualPreservedGdpPctOfWdi2025.toFixed(2)}% ВВП-2025/рік · ROI 3.8–4.0×: ${formatCompactUsd(model.chisholmLowUsd)}–${formatCompactUsd(model.chisholmHighUsd)}.`
                : `+${model.annualPreservedGdpPctOfWdi2025.toFixed(2)}% of 2025 GDP/yr · ROI 3.8–4.0×: ${formatCompactUsd(model.chisholmLowUsd)}–${formatCompactUsd(model.chisholmHighUsd)}.`}
            </p>
          </div>
        </div>

        {/* Formula Transparency Strip */}
        <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-sec)]">
          <div className="flex items-start sm:items-center gap-2.5">
            <Calculator className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span className="font-mono text-[11px]">
              {lang === 'UK'
                ? 'Формула: [Когорта 3,094,000 × Охоплення%] × [5 сесій | $50 | $2,965 | $5,849.70] × [Роки] ÷ ВВП 2025 ($214.23B).'
                : 'Formula: [3,094,000 × Coverage%] × [5 sessions | $50 | $2,965 | $5,849.70] × [Years] ÷ 2025 GDP ($214.23B).'}
            </span>
          </div>
          <span className="font-mono text-[11px] shrink-0 font-bold text-[var(--text-main)]">
            {lang === 'UK' ? 'Одиниця: особи · сесії · USD' : 'Units: persons · sessions · USD'}
          </span>
        </div>
      </div>
    </section>
  );
};
