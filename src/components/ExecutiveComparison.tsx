import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, AlertTriangle, CheckCircle2, Layers, ShieldAlert } from 'lucide-react';
import { L2_CONTEXT_VERIFIED } from '../data/verifiedRegistry';
import { FORECAST_MODEL_PARAMS, UNIT_ECONOMICS_PROFILE, type MHPSSState } from '../data/mhpssData';
import { StatusSignalBadge } from './DataTopography';
import { cn } from '../lib/utils';

interface ExecutiveComparisonProps {
  lang: 'UK' | 'EN';
  state: MHPSSState;
  onToggleState: (next: MHPSSState) => void;
  onJumpToBridge: () => void;
  onJumpToForecast: () => void;
}

/**
 * 15-Second Executive Answer Section (Blocks 1-2 of First Page):
 * Answers: "Що це? -> Як у нас справи (Інсайт)? -> Що буде, якщо нічого не робити (до макро-ВВП)? -> Що з цим робити?"
 * Enforces >=50% calm breathing surface and mobile-first single-column stacking on narrow viewports.
 */
export const ExecutiveComparison: React.FC<ExecutiveComparisonProps> = ({
  lang,
  state,
  onToggleState,
  onJumpToBridge,
  onJumpToForecast,
}) => {
  const euImpliedUkraine2025B = (
    FORECAST_MODEL_PARAMS.gdp2025NominalUsdB *
    (FORECAST_MODEL_PARAMS.eu28BenchmarkPctGdp / 100)
  ).toFixed(2);

  return (
    <section
      id="executive-section"
      aria-label={lang === 'UK' ? 'Ціна бездіяльності проти ціни діяльності' : 'Cost of Inaction vs Action'}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 no-print"
    >
      {/* Top Insight Bar: 1-Sentence Plain Diagnosis */}
      <div className="mb-8 sm:mb-10 p-5 sm:p-7 rounded-2xl bg-[var(--surface)] border-[length:var(--card-border-width)] border-[var(--border-subtle)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
              {lang === 'UK'
                ? 'Головний інсайт за 15 секунд · «Рейки, а не потяг»'
                : '15-Second Core Insight · “Rails, Not the Train”'}
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-main)] leading-snug">
              {lang === 'UK'
                ? 'Попит і міжнародне фінансування вже є, але без цифрових рейок система замкнена сама в собі'
                : 'Demand and international capital are real, yet without digital rails the system remains locked in silos'}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-sec)] leading-relaxed">
              {lang === 'UK'
                ? 'FEEL Again не надає послуги напряму — це цифрове плече координації на «останній милі», що з’єднує державний та гуманітарний контури з оплатою лише за верифікований результат.'
                : 'FEEL Again does not deliver care directly—it is a last-mile coordination and payment infrastructure connecting state and humanitarian systems with result verification.'}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onJumpToBridge}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#071921] text-[#F2EADB] hover:bg-[#123C3A] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{lang === 'UK' ? 'Схема Мосту (ВКЛ/ВИКЛ)' : 'Open Bridge (ON/OFF)'}</span>
              <ArrowRight className="w-4 h-4 text-[#4CC9B8]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison: Cost of Inaction vs Cost of Action with Macro Tracing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* LEFT CARD: IF WE DO NOTHING (ВИКЛ / INACTION) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={cn(
            'rounded-2xl p-6 sm:p-8 border transition-colors flex flex-col justify-between gap-6',
            state === 'asis'
              ? 'bg-[var(--surface-elevated)] border-[#C0391A]/45 shadow-sm'
              : 'bg-[var(--surface)] border-[var(--border-subtle)] opacity-90'
          )}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <StatusSignalBadge tier="bad" lang={lang} />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-sec)]">
                {lang === 'UK' ? 'Без цифрового мосту (ВИКЛ)' : 'Status Quo (OFF)'}
              </span>
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-display font-bold text-[var(--text-main)] mb-1.5">
                {lang === 'UK' ? 'Ціна бездіяльності: що буде, якщо нічого не робити' : 'Cost of Inaction: What Happens Without Rails'}
              </h3>
              <p className="text-sm text-[var(--text-sec)] leading-relaxed">
                {lang === 'UK'
                  ? 'Ручне адміністрування мільйонів годин допомоги фізично не масштабується, а затримки поглиблюють непрацездатність.'
                  : 'Manual administration across millions of hours cannot scale, turning treatable distress into chronic fiscal and GDP losses.'}
              </p>
            </div>

            <div className="space-y-3.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? 'Фіскальний ризик на 1 особу (інвалідність)' : 'Fiscal disability risk per person'}
                </span>
                <span className="font-mono text-lg font-bold text-[#C0391A] dark:text-[#FF5C63] tabular-nums shrink-0">
                  ${UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr.toLocaleString()}/рік
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? 'Втрачений внесок у ВВП на 1 працездатну особу' : 'Lost GDP contribution per working person'}
                </span>
                <span className="font-mono text-lg font-bold text-[var(--text-main)] tabular-nums shrink-0">
                  −${UNIT_ECONOMICS_PROFILE.perPerson.preservedGdpUsdYr.toLocaleString()}/рік
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? 'Макроорієнтир витрат ЄС-28 (4.1% від ВВП-2025)' : 'OECD EU-28 Cost Norm (4.1% of 2025 GDP)'}
                </span>
                <span className="font-mono text-lg font-bold text-[var(--text-main)] tabular-nums shrink-0">
                  ~${euImpliedUkraine2025B}B/рік
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-sec)] leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-[#C0391A] dark:text-[#FF5C63] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {lang === 'UK'
                ? `Простежено до ВВП України ${L2_CONTEXT_VERIFIED.gdp2025Usd} (2025 WDI). $2,965, $5,849.70 та європейська норма 4.1% позначені як моделювальні припущення; спростовані макрооцінки виключені.`
                : `Traced to Ukraine 2025 WDI GDP (${L2_CONTEXT_VERIFIED.gdp2025Usd}). $2,965, $5,849.70, and EU 4.1% benchmark transfer are tagged assumptions; disproved macro estimates are excluded.`}
            </span>
          </div>
        </motion.div>

        {/* RIGHT CARD: COST OF ACTION WITH DIGITAL RAILS (ВКЛ / ACTION) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className={cn(
            'rounded-2xl p-6 sm:p-8 border transition-colors flex flex-col justify-between gap-6',
            state === 'tobe'
              ? 'bg-[var(--surface-elevated)] border-[#1C5A52]/55 ring-1 ring-[#4CC9B8]/30 shadow-sm'
              : 'bg-[var(--surface)] border-[var(--border-subtle)]'
          )}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <StatusSignalBadge tier="good" lang={lang} />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1C5A52] dark:text-[#4CC9B8]">
                {lang === 'UK' ? 'З Мостом FEEL Again (ВКЛ)' : 'With FEEL Again Rails (ON)'}
              </span>
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-display font-bold text-[var(--text-main)] mb-1.5">
                {lang === 'UK' ? 'Ціна дії: профілактика, важелі та передача державі' : 'Cost of Action: Early Prevention & Sovereign SaaS'}
              </h3>
              <p className="text-sm text-[var(--text-sec)] leading-relaxed">
                {lang === 'UK'
                  ? 'Єдиний інтерфейс з’єднує приватний, громадський і державний сектори (SaaS-ДПП) з підтвердженням кожної сесії без розкриття діагнозу.'
                  : 'Unified rails connect public, private, and humanitarian providers (SaaS PPP) with Zero-PHI session verification.'}
              </p>
            </div>

            <div className="space-y-3.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? 'Орієнтир входу на 1 особу (ставка HEAL СБ)' : 'Verified per-person anchor rate (WB HEAL)'}
                </span>
                <span className="font-mono text-lg font-bold text-[#1C5A52] dark:text-[#4CC9B8] tabular-nums shrink-0">
                  ${UNIT_ECONOMICS_PROFILE.perPerson.healPbcRateUsd}.00/особу
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? '1 сесія при повному 5-сесійному вікні (Припущ.)' : '1 session in 5-session early window (Assump.)'}
                </span>
                <span className="font-mono text-lg font-bold text-[var(--text-main)] tabular-nums shrink-0">
                  ${UNIT_ECONOMICS_PROFILE.perSession.toBeTargetCostPerSessionUsd.toFixed(2)}/сесію
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--text-sec)]">
                  {lang === 'UK' ? 'Точка входу цифровізації СБ + макро ROI' : 'WB digitalization budget + literature ROI'}
                </span>
                <span className="font-mono text-lg font-bold text-[var(--text-main)] tabular-nums shrink-0">
                  $33.90M · 3.8–4.0×
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--text-sec)]">
              <CheckCircle2 className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8] shrink-0" aria-hidden="true" />
              <span>
                {lang === 'UK'
                  ? 'Поділ контурів: NGO («Відкрите Суспільство») ⊥ Фінтех (Quoroom · Enkidu)'
                  : 'D-03 Contour Split: NGO Delivery ⊥ Quoroom & Enkidu Fintech'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleState(state === 'tobe' ? 'asis' : 'tobe')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#1C5A52]/40 bg-[#1C5A52]/10 hover:bg-[#1C5A52]/20 text-xs font-mono font-bold text-[#1C5A52] dark:text-[#4CC9B8] cursor-pointer transition-colors"
              >
                {state === 'tobe'
                  ? lang === 'UK'
                    ? 'Показати без мосту (ВИКЛ)'
                    : 'Switch to OFF'
                  : lang === 'UK'
                    ? 'Увімкнути міст (ВКЛ)'
                    : 'Turn Bridge ON'}
              </button>

              <button
                type="button"
                onClick={onJumpToForecast}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--surface-elevated)] text-xs font-mono font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-[var(--gold)]" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Прогноз 2030' : '2030 Forecast'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
