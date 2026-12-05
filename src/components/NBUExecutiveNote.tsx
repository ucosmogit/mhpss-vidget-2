import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Banknote, Users, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { GroupAttribution } from './DataTopography';

export const NBUExecutiveNote: React.FC<{ lang: 'UK' | 'EN' }> = ({ lang }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={cn(
        'bg-[#0B2026]/90 border border-[#E8DCA8]/25 rounded-2xl relative overflow-hidden transition-colors duration-200',
        isExpanded ? 'p-5 sm:p-7' : 'p-4 sm:p-5'
      )}
    >
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between gap-4 text-left relative z-10 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FAB007] focus-visible:outline-offset-2 rounded-lg cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-xl bg-[#07161B] border border-[#E8DCA8]/30 shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#D8C57E]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D8C57E] mb-0.5">
              <span>{lang === 'UK' ? 'Аудитована записка' : 'Verified Executive Note'}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#A7C4A0]">R-064 · R-249 · R-260</span>
            </div>
            <h2 className="text-base sm:text-lg font-display font-bold text-[#F2EADB] tracking-tight truncate">
              {lang === 'UK'
                ? 'Фінансово-цифрові рейки: верифіковані факти контуру'
                : 'Digital & Financial Rails: Verified Perimeter Facts'}
            </h2>
          </div>
        </div>

        <span className="p-2 rounded-lg border border-[#E8DCA8]/25 bg-[#07161B]/60 text-[#E8DCA8] shrink-0">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-6 pt-5 border-t border-[#E8DCA8]/20 grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
              {/* Point 1: Referral In-House Lock-In */}
              <div className="p-4 rounded-xl bg-[#07161B]/85 border border-[#E8DCA8]/20 flex flex-col gap-2.5">
                <GroupAttribution groupId="collision" lang={lang} darkSurface />
                <h3 className="text-sm font-bold text-[#F2EADB] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#FF5C63] shrink-0" aria-hidden="true" />
                  <span>{lang === 'UK' ? 'Замкнений маршрут ЕСОЗ' : 'In-House eHealth Lock-In'}</span>
                </h3>
                <p className="text-[#E9DEC9]/85 text-xs sm:text-sm leading-relaxed">
                  {lang === 'UK'
                    ? 'За даними ЕСОЗ за 1 кв. 2025 (R-064), 96.24% із 224 684 погашених МЗ-направлень закрито в тій самій юрособі, 49.09% — без психпакета (R-068), а Пакет 51 має 0 договорів (R-022).'
                    : 'In Q1 2025 eHealth data (R-064), 96.24% of 224,684 redeemed MH referrals closed inside the issuing entity, 49.09% without an MH package (R-068), and Package 51 has 0 contracts (R-022).'}
                </p>
              </div>

              {/* Point 2: World Bank Digital Gap */}
              <div className="p-4 rounded-xl bg-[#07161B]/85 border border-[#E8DCA8]/20 flex flex-col gap-2.5">
                <GroupAttribution groupId="donors" lang={lang} darkSurface />
                <h3 className="text-sm font-bold text-[#F2EADB] flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-[#58B7D4] shrink-0" aria-hidden="true" />
                  <span>{lang === 'UK' ? 'Вікно Світового банку C4' : 'World Bank C4 Digital Gap'}</span>
                </h3>
                <p className="text-[#E9DEC9]/85 text-xs sm:text-sm leading-relaxed">
                  {lang === 'UK'
                    ? 'У HEAL ($500M, R-220) розрив PBC 1.1 закрито до $0 (R-247), але Компонент 4 «Цифровізація» зберігає відкритий розрив $33.90M (R-249). THRIVE ($898.00M) вибрав $307.83M (R-236).'
                    : 'In HEAL ($500M, R-220), PBC 1.1 gap closed to $0 (R-247), while Component 4 Digitalization retains a $33.90M gap (R-249). THRIVE ($898.00M) has disbursed $307.83M (R-236).'}
                </p>
              </div>

              {/* Point 3: Verified DLI Audit Rail */}
              <div className="p-4 rounded-xl bg-[#07161B]/85 border border-[#E8DCA8]/20 flex flex-col gap-2.5">
                <GroupAttribution groupId="worldGold" lang={lang} darkSurface />
                <h3 className="text-sm font-bold text-[#F2EADB] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#FFCB4D] shrink-0" aria-hidden="true" />
                  <span>{lang === 'UK' ? 'Незалежна верифікація DLI' : 'Independent DLI Verification'}</span>
                </h3>
                <p className="text-[#E9DEC9]/85 text-xs sm:text-sm leading-relaxed">
                  {lang === 'UK'
                    ? 'Оплата за результатом уже діє: Deloitte контрактовано на €99,144 (€3,478.74/міс., R-260) для верифікації THRIVE DLI, а HEAL PBC 1.1 підтвердив 714 822 особи (R-208).'
                    : 'Outcome-based verification is live: Deloitte is contracted for €99,144 (€3,478.74/mo, R-260) to verify THRIVE DLIs, and HEAL PBC 1.1 verified 714,822 persons (R-208).'}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E8DCA8]/20 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#D8C57E]">
              <span>{lang === 'UK' ? 'Невідтв. вплив у розрахунках = 0.00% (поріг ≤ 5%)' : 'Unverified impact = 0.00% (cap ≤ 5%)'}</span>
              <span>{lang === 'UK' ? 'Джерела: СБ HEAL/THRIVE · НСЗУ/ЕСОЗ 2024–2026' : 'Sources: WB HEAL/THRIVE · NHSU/eHealth 2024–2026'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
