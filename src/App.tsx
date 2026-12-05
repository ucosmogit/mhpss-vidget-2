/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  Moon,
  Sun,
  Globe,
  Contrast,
  Power,
  FileCheck2,
  BookOpen,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { blocksData, type BlockData, type MHPSSState } from './data/mhpssData';
import { heroMetrics } from './data/paletteRegistry';
import { DataTopography, StatusSignalBadge } from './components/DataTopography';
import { ExecutiveComparison } from './components/ExecutiveComparison';
import { TechBridge } from './components/TechBridge';
import { SphereBlock } from './components/SphereBlock';
import { ForecastSimulator } from './components/ForecastSimulator';
import { GoldenFooter } from './components/GoldenFooter';
import { DrillDownModal, type VerificationAnnotationItem } from './components/DrillDownModal';
import { DataAuditModal, type AuditExportHistoryItem } from './components/DataAuditModal';
import { DocsAndApiModal, type DocTabId } from './components/DocsAndApiModal';
import { Logo } from './components/Logo';
import {
  getFirebaseIdToken,
  googleSignIn,
  googleSignOut,
  initAuth,
} from './lib/firebase';
import { cn } from './lib/utils';

export default function App() {
  const [globalState, setGlobalState] = useState<MHPSSState>('asis');
  const [selectedBlock, setSelectedBlock] = useState<BlockData | null>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [docsTab, setDocsTab] = useState<DocTabId | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [lang, setLang] = useState<'UK' | 'EN'>('UK');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [exportHistory, setExportHistory] = useState<AuditExportHistoryItem[]>([]);
  const [annotations, setAnnotations] = useState<VerificationAnnotationItem[]>([]);

  const loadHistory = useCallback(async () => {
    try {
      const idToken = await getFirebaseIdToken();
      if (!idToken) return;
      const res = await fetch('/api/audit/history', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        exports?: AuditExportHistoryItem[];
        annotations?: VerificationAnnotationItem[];
      };
      setExportHistory(data.exports ?? []);
      setAnnotations(data.annotations ?? []);
    } catch {
      /* silent graceful fallback without exposing backend telemetry */
    }
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('mhpss_dark');
    if (
      savedTheme === 'true' ||
      (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }

    const savedContrast = localStorage.getItem('mhpss_high_contrast');
    if (savedContrast === 'true') {
      setIsHighContrast(true);
      document.documentElement.classList.add('high-contrast');
    }

    const savedLang = localStorage.getItem('mhpss_lang');
    if (savedLang === 'EN' || savedLang === 'UK') {
      setLang(savedLang);
    }

    const unsubscribe = initAuth((authUser, token) => {
      setUser(authUser);
      setAccessToken(token);
      if (authUser) {
        void loadHistory();
      } else {
        setExportHistory([]);
        setAnnotations([]);
      }
    });

    return () => unsubscribe();
  }, [loadHistory]);

  const handleSignIn = async () => {
    const res = await googleSignIn();
    setUser(res.user);
    setAccessToken(res.accessToken);
    await loadHistory();
  };

  const handleSignOut = async () => {
    await googleSignOut();
    setUser(null);
    setAccessToken(null);
    setExportHistory([]);
    setAnnotations([]);
  };

  const handleRecordExport = async (payload: {
    exportType: string;
    title: string;
    registryCodeCount: number;
    unverifiedImpactPct: string;
    externalResourceId?: string | null;
    externalUrl?: string | null;
  }) => {
    const idToken = await getFirebaseIdToken();
    if (!idToken) return;
    const res = await fetch('/api/audit/exports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadHistory();
    }
  };

  const handleAddAnnotation = async (registryCode: string, note: string) => {
    const idToken = await getFirebaseIdToken();
    if (!idToken) {
      throw new Error('Authentication required.');
    }
    const res = await fetch('/api/audit/annotations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ registryCode, note }),
    });
    if (!res.ok) {
      throw new Error('Unable to save annotation.');
    }
    await loadHistory();
  };

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem('mhpss_dark', String(next));
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  const toggleHighContrast = () => {
    setIsHighContrast((prev) => {
      const next = !prev;
      localStorage.setItem('mhpss_high_contrast', String(next));
      document.documentElement.classList.toggle('high-contrast', next);
      return next;
    });
  };

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'UK' ? 'EN' : 'UK';
      localStorage.setItem('mhpss_lang', next);
      return next;
    });
  };

  const openLinkedBlock = (blockId: string) => {
    const target = blocksData.find((b) => b.id === blockId);
    if (target) setSelectedBlock(target);
  };

  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isOn = globalState === 'tobe';

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] font-sans transition-colors duration-200 selection:bg-[#1C5A52] selection:text-white">
      {/* Mobile-First Compact Sticky Header (Zero narrow-screen overflow) */}
      <header className="sticky top-0 z-40 bg-[#071921] text-[#F2EADB] border-b border-[#2C6E64]/40 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
          {/* Left: Clean Brand + Desktop Section Links */}
          <div className="flex items-center gap-6 min-w-0">
            <a href="#top" className="flex items-center gap-2.5 shrink-0">
              <Logo className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
              <div className="leading-tight">
                <div className="text-sm sm:text-base font-display font-bold tracking-tight text-[#F2EADB] whitespace-nowrap">
                  FEEL Again <span className="hidden sm:inline text-[#4CC9B8]">· MHPSS</span>
                </div>
              </div>
            </a>

            <nav
              aria-label={lang === 'UK' ? 'Навігація розділами' : 'Section navigation'}
              className="hidden lg:flex items-center gap-5 text-xs font-mono font-bold uppercase tracking-wider text-[#E9DEC9]/80"
            >
              <button
                type="button"
                onClick={() => scrollToSection('bridge-section')}
                className="hover:text-[#4CC9B8] transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'UK' ? 'Міст' : 'Bridge'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('landscape-section')}
                className="hover:text-[#4CC9B8] transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'UK' ? 'Ландшафт' : 'Landscape'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('forecast-section')}
                className="hover:text-[#FAB007] transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'UK' ? 'Прогноз 2030' : 'Forecast'}
              </button>
            </nav>
          </div>

          {/* Right: Direct ВИКЛ / ВКЛ Toggle + Desktop Utilities + Mobile Drawer Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Utilities */}
            <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-[#2C6E64]/35">
              <button
                type="button"
                onClick={() => setDocsTab('overview')}
                className="min-h-[38px] px-2.5 rounded-lg bg-[#0B2422] border border-[#4CC9B8]/35 text-[#E9DEC9] hover:text-white transition-colors flex items-center gap-1.5 text-xs font-mono font-bold whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#4CC9B8] shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Док · API' : 'Docs · API'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAuditOpen(true)}
                className="min-h-[38px] px-2.5 rounded-lg bg-[#0B2422] border border-[#E8DCA8]/30 text-[#E8DCA8] hover:text-white transition-colors flex items-center gap-1.5 text-xs font-mono font-bold whitespace-nowrap cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Аудит PDF' : 'Audit PDF'}</span>
              </button>

              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'UK' ? 'Перемкнути мову' : 'Switch language'}
                className="min-h-[38px] px-2 rounded-lg text-[#E9DEC9] hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1 font-mono font-bold text-xs cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={lang === 'UK' ? 'Змінити тему' : 'Toggle theme'}
                aria-pressed={isDark}
                className="min-h-[38px] min-w-[36px] rounded-lg text-[#E9DEC9] hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
              </button>

              <button
                type="button"
                onClick={toggleHighContrast}
                aria-label={lang === 'UK' ? 'Високий контраст' : 'High contrast'}
                aria-pressed={isHighContrast}
                className={cn(
                  'min-h-[38px] min-w-[36px] px-2 rounded-lg transition-colors flex items-center justify-center border cursor-pointer',
                  isHighContrast
                    ? 'bg-[#FAB007] text-[#07161B] border-[#FFCB4D]'
                    : 'text-[#E9DEC9] hover:text-white hover:bg-white/10 border-transparent'
                )}
              >
                <Contrast className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Compact Global ВИКЛ / ВКЛ Switch (Always visible) */}
            <div
              role="group"
              aria-label={lang === 'UK' ? 'Перемикач Мосту ВИКЛ / ВКЛ' : 'Bridge ON / OFF toggle'}
              className="flex items-center bg-[#041016] p-0.5 rounded-xl border border-[#2C6E64]/50"
            >
              <button
                type="button"
                onClick={() => setGlobalState('asis')}
                aria-pressed={!isOn}
                className={cn(
                  'min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg font-mono text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                  !isOn ? 'bg-[#C0391A] text-white' : 'text-[#E9DEC9]/75 hover:text-white'
                )}
              >
                {lang === 'UK' ? 'ВИКЛ' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => setGlobalState('tobe')}
                aria-pressed={isOn}
                className={cn(
                  'min-h-[34px] px-2.5 sm:px-3.5 py-1 rounded-lg font-mono text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1',
                  isOn
                    ? 'bg-[#1C5A52] text-[#F2EADB] border border-[#4CC9B8]/60'
                    : 'text-[#FAB007] hover:bg-[#FAB007]/15'
                )}
              >
                <Power className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'ВКЛ Міст' : 'ON Bridge'}</span>
              </button>
            </div>

            {/* Mobile Drawer Trigger (<640px) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={lang === 'UK' ? 'Відкрити меню' : 'Toggle menu'}
              className="sm:hidden min-h-[38px] min-w-[38px] rounded-lg bg-[#0B2422] border border-white/15 flex items-center justify-center text-[#F2EADB] cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Dropdown (<640px) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="sm:hidden border-t border-white/10 bg-[#081D24] px-4 py-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('bridge-section')}
                  className="min-h-[40px] rounded-lg bg-[#041016] border border-white/10 font-mono text-xs font-bold text-[#4CC9B8] cursor-pointer"
                >
                  {lang === 'UK' ? 'Міст' : 'Bridge'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('landscape-section')}
                  className="min-h-[40px] rounded-lg bg-[#041016] border border-white/10 font-mono text-xs font-bold text-[#F2EADB] cursor-pointer"
                >
                  {lang === 'UK' ? 'Ландшафт' : 'Landscape'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('forecast-section')}
                  className="min-h-[40px] rounded-lg bg-[#041016] border border-white/10 font-mono text-xs font-bold text-[#FAB007] cursor-pointer"
                >
                  {lang === 'UK' ? 'Прогноз' : 'Forecast'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setDocsTab('overview');
                  }}
                  className="min-h-[42px] px-3 rounded-lg bg-[#0B2422] border border-[#4CC9B8]/35 text-xs font-mono font-bold flex items-center justify-center gap-1.5 text-[#F2EADB] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#4CC9B8]" />
                  <span>{lang === 'UK' ? 'Док · API' : 'Docs · API'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsAuditOpen(true);
                  }}
                  className="min-h-[42px] px-3 rounded-lg bg-[#0B2422] border border-[#E8DCA8]/30 text-xs font-mono font-bold flex items-center justify-center gap-1.5 text-[#E8DCA8] cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>{lang === 'UK' ? 'Аудит PDF' : 'Audit PDF'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="min-h-[40px] px-3 rounded-lg bg-[#041016] border border-white/10 font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{lang === 'UK' ? 'Мова: UK' : 'Lang: EN'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[40px] px-3 rounded-lg bg-[#041016] border border-white/10 font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{isDark ? (lang === 'UK' ? 'Світла' : 'Light') : (lang === 'UK' ? 'Темна' : 'Dark')}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleHighContrast}
                  className={cn(
                    'min-h-[40px] px-3 rounded-lg border font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer',
                    isHighContrast
                      ? 'bg-[#FAB007] text-[#07161B] border-[#FFCB4D]'
                      : 'bg-[#041016] border-white/10 text-[#E9DEC9]'
                  )}
                >
                  <Contrast className="w-3.5 h-3.5" />
                  <span>{lang === 'UK' ? 'Контраст' : 'Contrast'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section: Calm Blueprint Surface (>=50% breathing canvas) */}
      <section
        id="top"
        className="hero-container hero-surface-grid pt-12 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6 lg:px-8 relative z-10 border-b border-[#2C6E64]/35 no-print"
      >
        <div className="hero-glow-backlight" />
        <div className="hero-top-border" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* 15-Second Hero Statement */}
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14 space-y-4">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4CC9B8]">
              {lang === 'UK'
                ? 'Цифрове плече допомоги · «Рейки, а не потяг»'
                : 'Last-Mile Digital Infrastructure · “Rails, Not the Train”'}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-display font-extrabold tracking-tight leading-[1.12] text-balance text-[#F2EADB]">
              {lang === 'UK'
                ? 'Як працює ментальне здоров’я в Україні зараз і навіщо потрібні цифрові рейки'
                : 'How Mental Health Care Works Today and Why Digital Rails Matter'}
            </h1>

            <p className="text-[#E9DEC9]/85 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              {lang === 'UK'
                ? 'Прозорий стан системи за верифікованими даними 2024–2026: попит та фінансування вже підтверджені, але без цифрового мосту 96% маршрутів замикаються всередині окремих лікарень.'
                : 'Verified 2024–2026 diagnostic: demand and capital are confirmed, yet without digital rails 96% of referrals remain locked inside single institutions.'}
            </p>
          </div>

          {/* 4 Bloomberg-Style Headline KPI Cards (Clean plain language, 3-state color badges) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {heroMetrics.map((metric) => (
              <button
                key={metric.id}
                type="button"
                onClick={() => openLinkedBlock(metric.blockLinkId)}
                className="text-left p-5 sm:p-6 rounded-2xl border border-white/15 bg-[#07161B]/90 hover:bg-[#0B2229] flex flex-col justify-between gap-4 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FAB007] focus-visible:outline-offset-2"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusSignalBadge tier={metric.topography.evaluation} lang={lang} darkSurface />
                    <ArrowRight className="w-3.5 h-3.5 text-[#E9DEC9]/50" aria-hidden="true" />
                  </div>

                  <DataTopography
                    value={metric.value}
                    unitSuffix={metric.unitSuffix}
                    groupId={metric.group}
                    topography={metric.topography}
                    lang={lang}
                    size="hero"
                    darkSurface
                    isAlertNumber={metric.isAlertNumber}
                  />

                  <div className="text-sm font-bold text-[#F2EADB] leading-snug">
                    {lang === 'UK' ? metric.titleUK : metric.titleEN}
                  </div>
                </div>

                <p className="pt-3 border-t border-white/10 text-xs text-[#E9DEC9]/75 leading-relaxed">
                  {lang === 'UK' ? metric.plainContextUK : metric.plainContextEN}
                </p>
              </button>
            ))}
          </div>

          {/* Minimal 1-line Legend & Audit Trigger */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#E9DEC9]/80">
            <span>
              <strong className="text-[#4CC9B8] font-mono">
                ● {lang === 'UK' ? 'Добре' : 'Good'}
              </strong>{' '}
              /{' '}
              <strong className="text-[#FAB007] font-mono">
                ● {lang === 'UK' ? 'Увага' : 'Attention'}
              </strong>{' '}
              /{' '}
              <strong className="text-[#FF5C63] font-mono">
                ● {lang === 'UK' ? 'Погано' : 'Critical'}
              </strong>{' '}
              — {lang === 'UK' ? 'єдина 3-колірна шкала оцінки' : 'unified 3-state status scale'}
            </span>
            <button
              type="button"
              onClick={() => setIsAuditOpen(true)}
              className="font-mono text-xs underline underline-offset-4 text-[#E8DCA8] hover:text-white cursor-pointer"
            >
              {lang === 'UK'
                ? 'Усі формули, коди реєстру та PDF-аудит →'
                : 'Full passport formulas & PDF Audit →'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content with Generous Whitespace (>=50%) & Surface-Only 48px Grid */}
      <div className="surface-grid-backdrop no-print">
        <main className="py-6 sm:py-10 space-y-6 sm:space-y-10">
          {/* 1. 15-Second Executive Insight + Cost of Inaction vs Action */}
          <ExecutiveComparison
            lang={lang}
            state={globalState}
            onToggleState={setGlobalState}
            onJumpToBridge={() => scrollToSection('bridge-section')}
            onJumpToForecast={() => scrollToSection('forecast-section')}
          />

          {/* 2. Always-Visible Schematic Bridge Between State & Humanitarian Data Lakes + Paired Unit Economics */}
          <TechBridge
            lang={lang}
            state={globalState}
            onToggleState={setGlobalState}
            onJumpToForecast={() => scrollToSection('forecast-section')}
          />

          {/* 3. Simplified L2 Analytics Grid (6 Blocks) */}
          <section
            id="landscape-section"
            aria-label={lang === 'UK' ? 'Детальний розріз 6 сфер системи' : '6-Sphere System Landscape'}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                  {lang === 'UK' ? 'Верифікована картина по 6 напрямах' : 'Verified 6-Area Breakdown'}
                </div>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-[var(--text-main)]">
                  {isOn
                    ? lang === 'UK'
                      ? 'Що змінюється після увімкнення Цифрового мосту (ВКЛ)'
                      : 'How Each Area Transforms With Digital Bridge (ON)'
                    : lang === 'UK'
                      ? 'Як система працює без єдиних цифрових рейок (ВИКЛ)'
                      : 'How the System Operates Without Digital Rails (OFF)'}
                </h2>
              </div>

              <span className="text-xs text-[var(--text-sec)] shrink-0">
                {lang === 'UK'
                  ? 'Натисніть «Детальніше» на будь-якій картці для першоджерел та формул'
                  : 'Click “Details” on any card for primary citations & formulas'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 auto-rows-fr">
              {blocksData.map((block, index) => (
                <SphereBlock
                  key={block.id}
                  block={block}
                  state={globalState}
                  index={index}
                  lang={lang}
                  onDrillDown={setSelectedBlock}
                />
              ))}
            </div>
          </section>

          {/* 4. Transparent 2026–2030 Forecast Scenario Model */}
          <ForecastSimulator lang={lang} />
        </main>
      </div>

      {/* E4 · Golden Footer */}
      <GoldenFooter
        lang={lang}
        onOpenDocs={(tab) => setDocsTab(tab)}
        onOpenAudit={() => setIsAuditOpen(true)}
      />

      {/* Historical & Formula Drill-Down Modal (L3 Passports & Citations) */}
      <DrillDownModal
        isOpen={!!selectedBlock}
        onClose={() => setSelectedBlock(null)}
        block={selectedBlock}
        lang={lang}
        annotations={annotations}
        isSignedIn={!!user}
        onSignIn={handleSignIn}
        onAddAnnotation={handleAddAnnotation}
      />

      {/* Downloadable / Printable PDF + Google Drive / Sheets / Picker Audit Dossier */}
      <DataAuditModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        lang={lang}
        user={user}
        accessToken={accessToken}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        exportHistory={exportHistory}
        onRecordExport={handleRecordExport}
      />

      {/* User-Accessible Documentation & Mockup API Sandbox */}
      <DocsAndApiModal
        isOpen={docsTab !== null}
        onClose={() => setDocsTab(null)}
        lang={lang}
        initialTab={docsTab ?? 'overview'}
        onOpenAudit={() => setIsAuditOpen(true)}
      />
    </div>
  );
}
