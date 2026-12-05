import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Database,
  Landmark,
  ShieldCheck,
  Activity,
  Layers,
  Power,
  ArrowRight,
  ArrowDown,
  Users,
  Clock,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { UNIT_ECONOMICS_PROFILE, type MHPSSState } from '../data/mhpssData';
import { StatusSignalBadge } from './DataTopography';
import { cn } from '../lib/utils';

interface TechBridgeProps {
  lang?: 'UK' | 'EN';
  state: MHPSSState;
  onToggleState: (next: MHPSSState) => void;
  onJumpToForecast?: () => void;
}

interface BusRailSpec {
  id: string;
  step: number;
  busCode: string;
  shortTitleUK: string;
  shortTitleEN: string;
  roleUK: string;
  roleEN: string;
  operatorUK: string;
  operatorEN: string;
  beforeUK: string;
  beforeEN: string;
  afterUK: string;
  afterEN: string;
  icon: LucideIcon;
}

const busRails: BusRailSpec[] = [
  {
    id: 'bus1-interop',
    step: 1,
    busCode: 'Шина 1',
    shortTitleUK: 'Обмін даними',
    shortTitleEN: 'Data Exchange',
    roleUK: 'Єдиний шлюз ЕСОЗ + НГО (FHIR R4)',
    roleEN: 'Unified eHealth + NGO gateway (FHIR R4)',
    operatorUK: 'Технологічний стандарт HL7 / Трембіта 2.0',
    operatorEN: 'HL7 FHIR R4 / Trembita 2.0 standard',
    beforeUK: 'Дані громадських та державних організацій існують окремо та дублюються.',
    beforeEN: 'Humanitarian and state records sit in separate silos without visibility.',
    afterUK: 'Кожна допомога видима наскрізно без подвійного списання бюджету.',
    afterEN: 'Every encounter is visible end-to-end with zero double billing.',
    icon: Database,
  },
  {
    id: 'bus2-verification',
    step: 2,
    busCode: 'Шина 2',
    shortTitleUK: 'Верифікація',
    shortTitleEN: 'Verification',
    roleUK: 'Клінічні шкали + зворотний зв’язок (AAP)',
    roleEN: 'Clinical outcome scales + AAP feedback',
    operatorUK: 'Quoroom (UK) · де-персоніфіковані реєстри (Zero-PHI)',
    operatorEN: 'Quoroom (UK) · anonymized proofs (Zero-PHI)',
    beforeUK: 'Ручний квартальний аудит результатів коштує €3,478.74/міс. та затримує виплати.',
    beforeEN: 'Manual quarterly verification costs €3,478.74/mo and slows donor payouts.',
    afterUK: 'Миттєвий цифровий потиск підтверджує факт сесії й прогрес без розкриття діагнозу.',
    afterEN: 'Instant digital handshake confirms session outcome without exposing patient identity.',
    icon: Activity,
  },
  {
    id: 'bus3-assistance',
    step: 3,
    busCode: 'Шина 3',
    shortTitleUK: '3 Кабінети',
    shortTitleEN: '3 Cabinets',
    roleUK: 'Маршрутизація + Community Care + EAP',
    roleEN: 'Open routing + Community Care + EAP',
    operatorUK: 'NGO «Відкрите Суспільство» (osf.org.ua) · контур виконання',
    operatorEN: 'Open Society Foundation (osf.org.ua) · delivery contour',
    beforeUK: '96.24% направлень замикаються в одному закладі; приватні та ФОП поза системою.',
    beforeEN: '96.24% referrals loop inside one hospital; private therapists shut out.',
    afterUK: 'Людина потрапляє до акредитованого фахівця (клінічного чи громади) без черги.',
    afterEN: 'Citizens route smoothly to accredited clinical or community specialists.',
    icon: Layers,
  },
  {
    id: 'bus4-payment',
    step: 4,
    busCode: 'Шина 4',
    shortTitleUK: 'Виплати',
    shortTitleEN: 'Payment Rails',
    roleUK: 'P2P-транспорт та змішане фінансування',
    roleEN: 'P2P payouts & blended finance waterfall',
    operatorUK: 'Enkidu (CH) + НБУ Open Banking · передача державі (SaaS ДПП)',
    operatorEN: 'Enkidu (CH) + NBU Open Banking · sovereign SaaS PPP',
    beforeUK: 'Ручний білінг годин не масштабується; $33.90M на цифровізацію СБ не задіяні.',
    beforeEN: 'Manual hourly billing cannot scale; $33.90M WB digitalization sits idle.',
    afterUK: 'Де-ризикована оплата за верифікованим результатом із подальшою передачею державі.',
    afterEN: 'De-risked pay-for-results clearing with eventual state SaaS handover.',
    icon: ShieldCheck,
  },
];

/**
 * Clean Schematic Bridge Between Two Data Lakes:
 * Left: State Contour Data Lake (НСЗУ / ЕСОЗ)
 * Right: Humanitarian Contour Data Lake (Clusters / Donors / WB)
 * Direct ВКЛ / ВИКЛ Switch activates Bus 1 → Bus 2 → Bus 3 → Bus 4 sequentially,
 * triggers animated fluid enrichment in both lakes, and updates the paired Unit Economics Card.
 */
export const TechBridge: React.FC<TechBridgeProps> = ({
  lang = 'UK',
  state,
  onToggleState,
  onJumpToForecast,
}) => {
  const isOn = state === 'tobe';
  const [connectedSteps, setConnectedSteps] = useState<number>(isOn ? 4 : 0);
  const [selectedStep, setSelectedStep] = useState<number>(1);

  useEffect(() => {
    if (!isOn) {
      setConnectedSteps(0);
      return;
    }

    setConnectedSteps(1);
    const t2 = setTimeout(() => setConnectedSteps(2), 260);
    const t3 = setTimeout(() => setConnectedSteps(3), 520);
    const t4 = setTimeout(() => setConnectedSteps(4), 780);
    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isOn]);

  const activeBus = busRails.find((b) => b.step === selectedStep) ?? busRails[0];

  const handleStepClick = (step: number) => {
    setSelectedStep(step);
    if (!isOn) {
      onToggleState('tobe');
    }
  };

  return (
    <section
      id="bridge-section"
      aria-label={lang === 'UK' ? 'Цифровий міст між державним і гуманітарним контурами' : 'Digital Bridge Between Data Lakes'}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 no-print"
    >
      <div className="rounded-3xl bg-[#071921] text-[#F2EADB] border border-[#2C6E64]/45 p-5 sm:p-8 lg:p-10 relative overflow-hidden shadow-xl">
        {/* Background Blueprint Surface Grid */}
        <div
          className="absolute inset-0 hero-surface-grid pointer-events-none opacity-75"
          aria-hidden="true"
        />

        {/* Header + Direct ВКЛ / ВИКЛ Switch Right on the Schematic */}
        <div className="relative z-20 flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 sm:pb-8 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusSignalBadge tier={isOn ? 'good' : 'bad'} lang={lang} darkSurface />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#E8DCA8]">
                {lang === 'UK'
                  ? `Активні шини: ${connectedSteps} з 4`
                  : `Active Rails: ${connectedSteps} of 4`}
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl font-display font-extrabold text-[#F2EADB] leading-tight">
              {lang === 'UK'
                ? 'Міст між Державним та Гуманітарним контурами даних'
                : 'Bridge Connecting State & Humanitarian Data Lakes'}
            </h2>
            <p className="text-xs sm:text-sm text-[#E9DEC9]/80 leading-relaxed">
              {lang === 'UK'
                ? 'Увімкніть перемикач праворуч, щоб побачити послідовне підключення шин 1→4, перелив та збагачення даних в обох озерах і зміну вартості на 1 людину та 1 сесію.'
                : 'Switch ON to watch Buses 1→4 connect sequentially, enrich both data lakes without duplication, and transform unit cost per person and per session.'}
            </p>
          </div>

          {/* Direct ВКЛ / ВИКЛ Toggle Control */}
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div
              role="group"
              aria-label={lang === 'UK' ? 'Керування Цифровим Мостом (ВИКЛ / ВКЛ)' : 'Bridge Power Switch (OFF / ON)'}
              className="inline-flex items-center p-1.5 rounded-2xl bg-[#041016] border border-[#2C6E64]/60 shadow-inner self-start sm:self-auto"
            >
              <button
                type="button"
                onClick={() => onToggleState('asis')}
                aria-pressed={!isOn}
                className={cn(
                  'min-h-[44px] px-4 sm:px-5 py-2 rounded-xl font-mono text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer',
                  !isOn
                    ? 'bg-[#C0391A] text-white shadow'
                    : 'text-[#E9DEC9]/70 hover:text-white'
                )}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'UK' ? 'ВИКЛ · Як є' : 'OFF · As-Is'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleState('tobe')}
                aria-pressed={isOn}
                className={cn(
                  'min-h-[44px] px-4 sm:px-6 py-2 rounded-xl font-mono text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer techbridge-pulse-btn',
                  isOn
                    ? 'bg-[#1C5A52] text-[#F2EADB] border border-[#4CC9B8]/60 shadow'
                    : 'text-[#FAB007] hover:bg-[#FAB007]/15'
                )}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'UK' ? 'ВКЛ · Міст 4 шини' : 'ON · Connect Bridge'}</span>
              </button>
            </div>
            <span className="font-mono text-[10px] text-[#A7C4A0]">
              {lang === 'UK'
                ? 'Контури D-03 розділені: Виконання (NGO) ⊥ Капітал/Технології (Quoroom · Enkidu)'
                : 'D-03 Split Enforced: NGO Delivery ⊥ Fintech Capital (Quoroom · Enkidu)'}
            </span>
          </div>
        </div>

        {/* ==================== TWO DATA LAKES + CENTER BRIDGE SPAN ==================== */}
        <div className="relative z-20 mt-8 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_270px] gap-6 lg:gap-0 items-stretch">
          {/* LEFT BASIN: ДЕРЖАВНИЙ КОНТУР DATA LAKE */}
          <div className="rounded-2xl border-2 border-[#4CC9B8]/45 bg-[#041117] overflow-hidden flex flex-col justify-between relative min-h-[260px]">
            {/* Animated Fluid Fill Rising/Enriching When Bridge Turns ON */}
            <motion.div
              className="absolute inset-x-0 bottom-0 pointer-events-none"
              initial={false}
              animate={{
                height: isOn ? '78%' : '36%',
                backgroundColor: isOn ? 'rgba(28, 90, 82, 0.34)' : 'rgba(192, 57, 26, 0.22)',
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
            >
              {/* Animated Surface Wave */}
              <svg
                viewBox="0 0 280 20"
                preserveAspectRatio="none"
                className="w-full h-4 -mt-3 block"
              >
                <motion.path
                  d="M0 10 Q 35 2, 70 10 T 140 10 T 210 10 T 280 10 L 280 20 L 0 20 Z"
                  fill={isOn ? 'rgba(76, 201, 184, 0.35)' : 'rgba(251, 109, 58, 0.35)'}
                  animate={isOn ? { x: [0, -14, 0] } : { x: 0 }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            </motion.div>

            {/* Tank Header */}
            <div className="p-4 border-b border-white/10 bg-[#081D24]/90 relative z-10">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4CC9B8]">
                {lang === 'UK' ? 'ОЗЕРО ДАНИХ 1' : 'DATA LAKE 1'}
              </div>
              <h3 className="font-display font-bold text-base text-[#F2EADB] mt-0.5">
                {lang === 'UK' ? 'Державний контур' : 'State System Contour'}
              </h3>
              <p className="text-[11px] text-[#E9DEC9]/75 mt-0.5">
                {lang === 'UK' ? 'ЕСОЗ · НСЗУ · Лікарні та ЦМЗ' : 'eHealth · NHSU · Hospitals & CMHCs'}
              </p>
            </div>

            {/* Tank Fluid State Metrics */}
            <div className="p-4 space-y-3 relative z-10 flex-1 flex flex-col justify-end">
              <div className="p-3 rounded-xl bg-[#041016]/85 border border-white/10 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#E9DEC9]/70">
                  {lang === 'UK' ? 'Стан маршрутизації' : 'Routing Status'}
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#F2EADB]">
                  {isOn
                    ? lang === 'UK'
                      ? 'Відкритий ринок (+приватні)'
                      : 'Open Routing (+private pool)'
                    : '96.24% в 1 закладі'}
                </div>
                <p className="text-[11px] text-[#E9DEC9]/80 leading-snug">
                  {isOn
                    ? lang === 'UK'
                      ? 'Направлення збагачуються даними ступеневої допомоги та шкал без дублювання.'
                      : 'Referrals enrich smoothly with stepped care & clinical outcomes.'
                    : lang === 'UK'
                      ? '502K направлень застоюються всередині лікарень; 0 контрактів ФОП.'
                      : '502K referrals loop in-house; 0 solo practitioner contracts.'}
                </p>
              </div>
              <div className="font-mono text-[10px] text-[#A7C4A0]">
                {lang === 'UK' ? 'Контур виконання: NGO osf.org.ua' : 'Delivery Contour: NGO osf.org.ua'}
              </div>
            </div>
          </div>

          {/* CENTER SPAN: SCHEMATIC BRIDGE DECK + 4 SEQUENTIAL PIERS */}
          <div className="flex flex-col justify-center px-0 lg:px-3 py-2 lg:py-4 relative">
            {/* Desktop & Tablet Horizontal Bridge Silhouette */}
            <div className="hidden lg:flex flex-col justify-between h-full">
              {/* Top Sequential Flow Label */}
              <div className="flex items-center justify-between px-4 text-[10px] font-mono uppercase tracking-widest text-[#E8DCA8]/80 mb-2">
                <span>{lang === 'UK' ? 'Держ. потік →' : 'State →'}</span>
                <span className={cn('font-bold', isOn ? 'text-[#4CC9B8]' : 'text-[#FF5C63]')}>
                  {isOn
                    ? lang === 'UK'
                      ? 'МІСТ З’ЄДНАНО · ПЕРЕЛИВ АКТИВНИЙ'
                      : 'BRIDGE LOCKED · CROSS-FLOW ACTIVE'
                    : lang === 'UK'
                      ? 'РОЗРИВ МІЖ КОНТУРАМИ (ВИКЛ)'
                      : 'CONTUORS DISCONNECTED (OFF)'}
                </span>
                <span>{lang === 'UK' ? '← Гум. потік' : '← Donor'}</span>
              </div>

              {/* Continuous Bridge Roadway / Pipe Connecting Lake 1 <-> Lake 2 */}
              <div className="relative flex items-center my-2">
                {/* Left Abutment Arm */}
                <div
                  className={cn(
                    'h-12 flex-1 rounded-l-md border-y-2 border-l-0 transition-all duration-500 flex items-center px-3',
                    isOn
                      ? 'bg-[#0E3136] border-[#4CC9B8]'
                      : 'bg-[#1D1719] border-[#C0391A]/70 mr-6'
                  )}
                >
                  <span className="font-mono text-[10px] text-[#E9DEC9]/85 truncate">
                    {isOn ? 'FHIR R4 / Zero-PHI ──►' : '✕ Ізольовано'}
                  </span>
                </div>

                {/* Center Chasm Gap when OFF / Locked Span when ON */}
                <div
                  className={cn(
                    'h-12 transition-all duration-500 flex items-center justify-center overflow-hidden relative',
                    isOn
                      ? 'w-44 bg-[#123C3A] border-y-2 border-[#FAB007]'
                      : 'w-14 border-y border-dashed border-[#FF5C63]/50 bg-transparent'
                  )}
                >
                  {isOn ? (
                    <motion.div
                      animate={{ x: [-40, 120] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                      className="w-16 h-2 rounded-full bg-gradient-to-r from-[#4CC9B8] via-[#FAB007] to-[#4CC9B8]"
                    />
                  ) : (
                    <span className="font-mono text-[10px] font-bold text-[#FF5C63]">GAP</span>
                  )}
                </div>

                {/* Right Abutment Arm */}
                <div
                  className={cn(
                    'h-12 flex-1 rounded-r-md border-y-2 border-r-0 transition-all duration-500 flex items-center justify-end px-3',
                    isOn
                      ? 'bg-[#14302D] border-[#FAB007]'
                      : 'bg-[#1D1719] border-[#C0391A]/70 ml-6'
                  )}
                >
                  <span className="font-mono text-[10px] text-[#E9DEC9]/85 truncate">
                    {isOn ? '──► Result / DLI Clear' : 'Сліпа зона ✕'}
                  </span>
                </div>
              </div>

              {/* 4 Sequential Bridge Piers (Standing Underneath the Deck) */}
              <div className="grid grid-cols-4 gap-2.5 mt-3">
                {busRails.map((rail) => {
                  const Icon = rail.icon;
                  const active = isOn && connectedSteps >= rail.step;
                  const focused = selectedStep === rail.step;
                  return (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => handleStepClick(rail.step)}
                      className={cn(
                        'flex flex-col items-center text-center p-3 rounded-xl border transition-all cursor-pointer',
                        active
                          ? focused
                            ? 'bg-[#0D3036] border-[#FAB007] ring-1 ring-[#FAB007]/40'
                            : 'bg-[#092429] border-[#4CC9B8]/60 hover:border-[#FAB007]'
                          : 'bg-[#051218]/75 border-white/10 opacity-60 hover:opacity-90'
                      )}
                    >
                      {/* Connecting Beam To Deck */}
                      <div
                        className={cn(
                          'w-1.5 h-3 -mt-6 mb-2 rounded-full transition-colors',
                          active ? 'bg-[#4CC9B8]' : 'bg-white/15'
                        )}
                        aria-hidden="true"
                      />
                      <Icon
                        className={cn('w-4 h-4 mb-1.5', active ? 'text-[#4CC9B8]' : 'text-[#E9DEC9]/50')}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[10px] font-bold uppercase text-[#FAB007]">
                        {rail.busCode}
                      </span>
                      <span className="text-xs font-bold text-[#F2EADB] mt-0.5 leading-tight">
                        {lang === 'UK' ? rail.shortTitleUK : rail.shortTitleEN}
                      </span>
                      <span className="text-[10px] font-mono mt-1.5 text-[#A7C4A0]">
                        {active ? (lang === 'UK' ? '● Підключено' : '● Active') : lang === 'UK' ? '○ Очікує' : '○ Off'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Vertical Sequential Flow (< lg) */}
            <div className="flex flex-col gap-2.5 lg:hidden">
              <div className="flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#E8DCA8]">
                <ArrowDown className="w-3.5 h-3.5 text-[#4CC9B8]" aria-hidden="true" />
                <span>
                  {isOn
                    ? lang === 'UK'
                      ? 'Послідовне з’єднання 1 → 4'
                      : 'Sequential Connection 1 → 4'
                    : lang === 'UK'
                      ? 'Міст вимкнено (контури розділені)'
                      : 'Bridge OFF (Contours Disconnected)'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {busRails.map((rail) => {
                  const Icon = rail.icon;
                  const active = isOn && connectedSteps >= rail.step;
                  const focused = selectedStep === rail.step;
                  return (
                    <button
                      key={`mob-${rail.id}`}
                      type="button"
                      onClick={() => handleStepClick(rail.step)}
                      className={cn(
                        'min-h-[48px] text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer',
                        active
                          ? focused
                            ? 'bg-[#0D3036] border-[#FAB007]'
                            : 'bg-[#092429] border-[#4CC9B8]/60'
                          : 'bg-[#051218]/75 border-white/10 opacity-65'
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={cn('w-4 h-4 shrink-0', active ? 'text-[#4CC9B8]' : 'text-[#E9DEC9]/50')}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] font-bold text-[#FAB007]">
                            {rail.busCode}
                          </div>
                          <div className="text-xs font-bold text-[#F2EADB] truncate">
                            {lang === 'UK' ? rail.shortTitleUK : rail.shortTitleEN}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] shrink-0 text-[#A7C4A0]">
                        {active ? (lang === 'UK' ? '● ВКЛ' : '● ON') : lang === 'UK' ? '○ ВИКЛ' : '○ OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT BASIN: ГУМАНІТАРНИЙ КОНТУР DATA LAKE */}
          <div className="rounded-2xl border-2 border-[#FAB007]/50 bg-[#041117] overflow-hidden flex flex-col justify-between relative min-h-[260px]">
            {/* Animated Fluid Fill Rising/Enriching When Bridge Turns ON */}
            <motion.div
              className="absolute inset-x-0 bottom-0 pointer-events-none"
              initial={false}
              animate={{
                height: isOn ? '84%' : '42%',
                backgroundColor: isOn ? 'rgba(200, 144, 26, 0.24)' : 'rgba(200, 144, 26, 0.12)',
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 280 20"
                preserveAspectRatio="none"
                className="w-full h-4 -mt-3 block"
              >
                <motion.path
                  d="M0 10 Q 35 18, 70 10 T 140 10 T 210 10 T 280 10 L 280 20 L 0 20 Z"
                  fill={isOn ? 'rgba(250, 176, 7, 0.36)' : 'rgba(250, 176, 7, 0.2)'}
                  animate={isOn ? { x: [0, 14, 0] } : { x: 0 }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            </motion.div>

            {/* Tank Header */}
            <div className="p-4 border-b border-white/10 bg-[#081D24]/90 relative z-10">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAB007]">
                {lang === 'UK' ? 'ОЗЕРО ДАНИХ 2' : 'DATA LAKE 2'}
              </div>
              <h3 className="font-display font-bold text-base text-[#F2EADB] mt-0.5">
                {lang === 'UK' ? 'Гуманітарний контур' : 'Humanitarian & Donor Contour'}
              </h3>
              <p className="text-[11px] text-[#E9DEC9]/75 mt-0.5">
                {lang === 'UK' ? 'Кластери · Донори · Світовий банк' : 'Clusters · Donors · World Bank'}
              </p>
            </div>

            {/* Tank Fluid State Metrics */}
            <div className="p-4 space-y-3 relative z-10 flex-1 flex flex-col justify-end">
              <div className="p-3 rounded-xl bg-[#041016]/85 border border-white/10 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#E9DEC9]/70">
                  {lang === 'UK' ? 'Ефект для донорів' : 'Donor Visibility'}
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#F2EADB]">
                  {isOn
                    ? lang === 'UK'
                      ? '$33.90M вікно + прозорі DLI'
                      : '$33.90M entry + live DLI'
                    : lang === 'UK'
                      ? 'HNRP 63.15% · сліпа зона'
                      : 'HNRP 63.15% · blind spot'}
                </div>
                <p className="text-[11px] text-[#E9DEC9]/80 leading-snug">
                  {isOn
                    ? lang === 'UK'
                      ? 'Кожна виплата підтверджена зворотним зв’язком (AAP) і клінічною дельтою без ПІБ.'
                      : 'Every payout verified via AAP feedback & clinical delta without exposing PHI.'
                    : lang === 'UK'
                      ? 'OCHA FTS не бачить окремий рядок MHPSS; HEAL ($50/особу) і THRIVE звіряються вручну.'
                      : 'OCHA FTS hides MHPSS lines; HEAL & THRIVE rely on slow manual audits.'}
                </p>
              </div>
              <div className="font-mono text-[10px] text-[#E8DCA8]">
                {lang === 'UK' ? 'Капітал і технології: Quoroom · Enkidu' : 'Capital & Tech: Quoroom · Enkidu'}
              </div>
            </div>
          </div>
        </div>

        {/* Active Pier Micro-Explanation Strip */}
        <div className="relative z-20 mt-6 p-4 rounded-xl bg-[#041117]/90 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-[11px] font-bold text-[#FAB007]">
              {activeBus.busCode} · {lang === 'UK' ? activeBus.roleUK : activeBus.roleEN}
            </div>
            <p className="text-xs sm:text-sm text-[#E9DEC9]/90">
              {isOn
                ? lang === 'UK'
                  ? activeBus.afterUK
                  : activeBus.afterEN
                : lang === 'UK'
                  ? activeBus.beforeUK
                  : activeBus.beforeEN}
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#A7C4A0] shrink-0">
            {lang === 'UK' ? activeBus.operatorUK : activeBus.operatorEN}
          </span>
        </div>

        {/* ==================== PAIRED UNIT ECONOMICS CARD (VISIBLE RIGHT NEXT TO ВКЛ/ВИКЛ) ==================== */}
        <div className="relative z-20 mt-6 rounded-2xl border border-[#E8DCA8]/30 bg-[#05141B] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAB007]">
                {lang === 'UK'
                  ? 'Юніт-економіка (змінюється разом із перемикачем ВКЛ / ВИКЛ)'
                  : 'Unit Economics (Reacts Live to Bridge ON / OFF Toggle)'}
              </div>
              <h3 className="text-base sm:text-lg font-display font-bold text-[#F2EADB] mt-0.5">
                {isOn
                  ? lang === 'UK'
                    ? 'Стан ВКЛ: Раннє втручання та автоматизація на 1 особу і 1 сесію'
                    : 'Bridge ON: Early Prevention Cost per Person & per Session'
                  : lang === 'UK'
                    ? 'Стан ВИКЛ: Поточна вартість фрагментації на 1 особу і 1 запис'
                    : 'Bridge OFF: Current Fragmentation Cost per Person & per Record'}
              </h3>
            </div>
            <StatusSignalBadge tier={isOn ? 'good' : 'attention'} lang={lang} darkSurface />
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Metric 1: Per 1 Person */}
            <div className="p-4 rounded-xl bg-[#071D26] border border-white/10 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#4CC9B8]">
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Вартість на 1 особу' : 'Cost per 1 Person'}</span>
              </div>
              <div className="font-mono text-2xl font-bold text-[#F2EADB] tabular-nums">
                ${UNIT_ECONOMICS_PROFILE.perPerson.healPbcRateUsd}.00
                <span className="text-xs font-normal text-[#E9DEC9]/75 ml-1.5">
                  {lang === 'UK' ? 'ставка входу СБ' : 'WB PBC anchor'}
                </span>
              </div>
              <p className="text-xs text-[#E9DEC9]/80 leading-relaxed">
                {isOn
                  ? lang === 'UK'
                    ? `Ранній маршрут знижує ризик переходу до щорічної інвалідності ($${UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr.toLocaleString()}/рік, ⚠ Припущ.).`
                    : `Early routing prevents chronic fiscal disability costs ($${UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr.toLocaleString()}/yr, ⚠ Assump.).`
                  : lang === 'UK'
                    ? `Без раннього перехоплення фіскальний ризик держави сягає $${UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr.toLocaleString()}/рік на особу (⚠ Припущ.).`
                    : `Without early triage, annual disability fiscal risk reaches $${UNIT_ECONOMICS_PROFILE.perPerson.inactionDisabilityRiskUsdYr.toLocaleString()}/person (⚠ Assump.).`}
              </p>
            </div>

            {/* Metric 2: Per 1 Session */}
            <div className="p-4 rounded-xl bg-[#071D26] border border-white/10 space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#FAB007]">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isOn
                    ? lang === 'UK'
                      ? 'Вартість 1 сесії (5-сесійний курс ⚠)'
                      : 'Cost per 1 Session (5-session course ⚠)'
                    : lang === 'UK'
                      ? 'Поточна ціна на 1 запис ЕСОЗ'
                      : 'Implied Cost per 1 eHealth Record'}
                </span>
              </div>
              <div className="font-mono text-2xl font-bold text-[#F2EADB] tabular-nums">
                {isOn
                  ? `$${UNIT_ECONOMICS_PROFILE.perSession.toBeTargetCostPerSessionUsd.toFixed(2)}`
                  : `$${UNIT_ECONOMICS_PROFILE.perSession.asIsImpliedCostPerRecordUsd.toFixed(2)}`}
                <span className="text-xs font-normal text-[#E9DEC9]/75 ml-1.5">
                  {isOn
                    ? lang === 'UK'
                      ? '/ сесію (курс 5)'
                      : '/ session (5×)'
                    : lang === 'UK'
                      ? '/ запис (2.42 на ос.)'
                      : '/ record (2.42 avg)'}
                </span>
              </div>
              <p className="text-xs text-[#E9DEC9]/80 leading-relaxed">
                {isOn
                  ? lang === 'UK'
                    ? `За стандарту 5 сесій у «золотому вікні» (⚠ Припущ.) при ліміті ${UNIT_ECONOMICS_PROFILE.perSession.specialistAntiBurnoutCapMonth} сесій/міс. на фахівця.`
                    : `Under 5-session early-window standard (⚠ Assump.) with ${UNIT_ECONOMICS_PROFILE.perSession.specialistAntiBurnoutCapMonth} sessions/mo anti-burnout cap.`
                  : lang === 'UK'
                    ? `Зараз у ЦМЗ фіксується лише 2.42 послуги на пацієнта, плюс ручний аудит DLI коштує €${UNIT_ECONOMICS_PROFILE.perSession.manualVerificationCostEurMo.toLocaleString()}/міс.`
                    : `CMHCs currently record only 2.42 services/patient, plus €${UNIT_ECONOMICS_PROFILE.perSession.manualVerificationCostEurMo.toLocaleString()}/mo manual audit cost.`}
              </p>
            </div>

            {/* Metric 3: Macro & State SaaS Impact */}
            <div className="p-4 rounded-xl bg-[#071D26] border border-white/10 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#A7C4A0]">
                  <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'UK' ? 'Збережений внесок у ВВП (⚠ Припущ.)' : 'Preserved GDP Contribution (⚠ Assump.)'}</span>
                </div>
                <div className="font-mono text-2xl font-bold text-[#F2EADB] tabular-nums">
                  +${UNIT_ECONOMICS_PROFILE.perPerson.preservedGdpUsdYr.toLocaleString()}
                  <span className="text-xs font-normal text-[#E9DEC9]/75 ml-1.5">/ особу / рік</span>
                </div>
              </div>

              {onJumpToForecast && (
                <button
                  type="button"
                  onClick={onJumpToForecast}
                  className="min-h-[40px] w-full px-3.5 py-2 rounded-lg bg-[#FAB007] hover:bg-[#FFCB4D] text-[#07161B] font-mono text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{lang === 'UK' ? 'Розрахувати прогноз 2026–2030' : 'Open 2026–2030 Forecast'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
