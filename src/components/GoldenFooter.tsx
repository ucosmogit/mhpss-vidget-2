import React from 'react';
import { BookOpen, Terminal, FileCheck2, Download, ShieldCheck } from 'lucide-react';
import type { DocTabId } from './DocsAndApiModal';
import { Logo } from './Logo';

interface GoldenFooterProps {
  lang: 'UK' | 'EN';
  onOpenDocs: (tab: DocTabId) => void;
  onOpenAudit: () => void;
}

/**
 * E4 · Golden Footer (#FAB007):
 * - Brand gold background, deep petrol #071921 typography, subtle <=1px dividers.
 * - Single clean unified white partner/source attribution strip at bottom (zero pill soup).
 * - Strict D-03 legal contour separation and Phase 1 documentation/API/Audit triggers preserved.
 */
export const GoldenFooter: React.FC<GoldenFooterProps> = ({
  lang,
  onOpenDocs,
  onOpenAudit,
}) => {
  return (
    <footer className="bg-[#FAB007] text-[#071921] border-t border-[#071921]/20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#071921]/15">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Logo className="w-10 h-10 shrink-0" />
              <div>
                <div className="font-display font-extrabold text-lg tracking-tight leading-none">
                  FEEL Again · MHPSS
                </div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-80 mt-1">
                  {lang === 'UK' ? 'Рейки, а не потяг' : 'Rails, Not the Train'}
                </div>
              </div>
            </div>
            <p className="text-sm font-medium leading-relaxed text-[#071921]/90">
              {lang === 'UK'
                ? 'Цифрова інфраструктура MHPSS — цифрове плече для координації, верифікації результату та відновлення людського капіталу України.'
                : 'Digital MHPSS infrastructure — a neutral coordination and outcome-verification rail for restoring Ukraine’s human capital.'}
            </p>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold px-3 py-1.5 rounded-lg bg-[#071921]/10">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{lang === 'UK' ? 'Невідтворений вплив = 0.00%' : 'Unverified Impact = 0.00%'}</span>
            </div>
          </div>

          {/* Column 2: Navigation Anchors */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">
              {lang === 'UK' ? 'Платформа' : 'Platform'}
            </div>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <a href="#executive-section" className="hover:underline underline-offset-4">
                  {lang === 'UK' ? 'Ціна бездіяльності vs дії' : 'Cost of Inaction vs Action'}
                </a>
              </li>
              <li>
                <a href="#bridge-section" className="hover:underline underline-offset-4">
                  {lang === 'UK' ? 'Міст Data Lakes (ВКЛ / ВИКЛ)' : 'Data Lakes Bridge (ON / OFF)'}
                </a>
              </li>
              <li>
                <a href="#landscape-section" className="hover:underline underline-offset-4">
                  {lang === 'UK' ? 'Ландшафт (6 блоків)' : '6-Block Landscape'}
                </a>
              </li>
              <li>
                <a href="#forecast-section" className="hover:underline underline-offset-4">
                  {lang === 'UK' ? 'Прогноз 2026–2030' : '2026–2030 Forecast'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Documentation, Mockup API & Audit PDF */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">
              {lang === 'UK' ? 'Документація та API' : 'Docs, API & Audit'}
            </div>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => onOpenDocs('overview')}
                className="text-sm font-bold inline-flex items-center gap-2 hover:underline underline-offset-4 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Документація (4BUS / Ворота)' : 'System Documentation (4BUS)'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDocs('sandbox')}
                className="text-sm font-bold inline-flex items-center gap-2 hover:underline underline-offset-4 cursor-pointer"
              >
                <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'API Пісочниця (Мокап)' : 'API Sandbox (Mockup)'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenAudit}
                className="text-sm font-bold inline-flex items-center gap-2 hover:underline underline-offset-4 cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Файл аудиту (PDF / Sheets)' : 'Audit Dossier (PDF / Sheets)'}</span>
              </button>

              <a
                href="/api/v1/mock/openapi.json"
                download="mhpss-sphere-openapi-v1-mockup.json"
                className="text-sm font-bold inline-flex items-center gap-2 hover:underline underline-offset-4"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>OpenAPI 3.1 JSON</span>
              </a>
            </div>
          </div>

          {/* Column 4: D-03 Contours & Legal */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">
              {lang === 'UK' ? 'Контури (D-03) та модель ДПП' : 'D-03 Contours & PPP Model'}
            </div>
            <ul className="space-y-2 text-xs font-semibold leading-relaxed text-[#071921]/90">
              <li>
                <strong>{lang === 'UK' ? 'Виконання:' : 'Delivery:'}</strong>{' '}
                {lang === 'UK'
                  ? 'Фундація «Відкрите Суспільство» (osf.org.ua) — не прибуткова.'
                  : 'Open Society Foundation (osf.org.ua) — non-profit delivery.'}
              </li>
              <li>
                <strong>{lang === 'UK' ? 'Капітал / Технології:' : 'Capital / Tech:'}</strong>{' '}
                Quoroom (UK) · Enkidu (CH)
              </li>
              <li>
                <strong>{lang === 'UK' ? 'Передача державі:' : 'Sovereign Handover:'}</strong>{' '}
                {lang === 'UK'
                  ? 'Модель SaaS ДПП (без передачі персональних медичних даних).'
                  : 'SaaS PPP handover model (Zero-PHI architecture).'}
              </li>
              <li>
                <strong>{lang === 'UK' ? 'Правова рамка:' : 'Legal Basis:'}</strong>{' '}
                {lang === 'UK'
                  ? 'Закон України № 4223-IX (ст. 10 ч. 3 EAP · ст. 24-1 шлюз).'
                  : 'Law of Ukraine No. 4223-IX (Art. 10.3 EAP · Art. 24-1 gateway).'}
              </li>
            </ul>
          </div>
        </div>

        {/* E4 Rule: Single Clean Unified White Attribution Strip */}
        <div className="mt-8 bg-white text-[#071921] rounded-xl px-5 py-3.5 border border-[#071921]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="font-mono font-bold">
            {lang === 'UK'
              ? 'Верифіковані першоджерела: WHO · World Bank (HEAL · THRIVE · WDI) · OECD EU-28 · НСЗУ / ЕСОЗ · OCHA FTS'
              : 'Verified Primary Sources: WHO · World Bank (HEAL · THRIVE · WDI) · OECD EU-28 · NHSU / eHealth · OCHA FTS'}
          </div>
          <div className="font-mono text-[11px] opacity-80 shrink-0">
            © 2025–2026 FEEL Again · ANTIHALTURA Protocol v3.0
          </div>
        </div>
      </div>
    </footer>
  );
};
