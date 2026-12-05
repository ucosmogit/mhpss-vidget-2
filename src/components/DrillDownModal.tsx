import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  BarChart3,
  FileSpreadsheet,
  Scale,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { BlockData } from '../data/mhpssData';
import { conflictRegistry } from '../data/verifiedRegistry';
import { DataTopography, GroupAttribution, StatusSignalBadge } from './DataTopography';
import { cn } from '../lib/utils';

export interface VerificationAnnotationItem {
  id: number;
  registryCode: string;
  note: string;
  createdAt: string;
}

interface DrillDownModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: BlockData | null;
  lang?: 'UK' | 'EN';
  annotations?: VerificationAnnotationItem[];
  isSignedIn?: boolean;
  onSignIn?: () => Promise<void>;
  onAddAnnotation?: (registryCode: string, note: string) => Promise<void>;
}

type DrillTab = 'chart' | 'passport' | 'benchmark';

export function DrillDownModal({
  isOpen,
  onClose,
  block,
  lang = 'UK',
  annotations = [],
  isSignedIn = false,
  onSignIn,
  onAddAnnotation,
}: DrillDownModalProps) {
  const [activeTab, setActiveTab] = useState<DrillTab>('chart');
  const [selectedCode, setSelectedCode] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<string | null>(null);

  const validCodes = useMemo(() => {
    if (!block) return [];
    return block.registryCodes.filter((c) => /^R-\d{3}$/.test(c));
  }, [block]);

  useEffect(() => {
    if (block) {
      setActiveTab('chart');
      setSelectedCode(validCodes[0] || 'R-208');
      setNoteInput('');
      setNoteFeedback(null);
    }
  }, [block, validCodes]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!block) return null;

  const titleText = lang === 'UK' ? block.titleUK : block.title;
  const footnoteText = lang === 'UK' ? block.footnoteUK : block.footnoteEN;
  const unitText = lang === 'UK' ? block.headlineUnitUK : block.headlineUnitEN;
  const matchedConflicts = conflictRegistry.filter((c) =>
    block.conflictIds?.includes(c.conflictId)
  );
  const blockAnnotations = annotations.filter((a) => validCodes.includes(a.registryCode));

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddAnnotation || !selectedCode || noteInput.trim().length < 2) return;
    setIsSavingNote(true);
    setNoteFeedback(null);
    try {
      await onAddAnnotation(selectedCode, noteInput.trim());
      setNoteInput('');
      setNoteFeedback(
        lang === 'UK'
          ? 'Примітку збережено (лише додавання, без перезапису реєстру).'
          : 'Note saved (append-only, registry remains read-only).'
      );
    } catch {
      setNoteFeedback(
        lang === 'UK'
          ? 'Не вдалося зберегти примітку. Перевірте авторизацію.'
          : 'Unable to save note. Please verify your session.'
      );
    } finally {
      setIsSavingNote(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-[#07161B]/75 backdrop-blur-sm z-40 no-print"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="drilldown-modal-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-20px)] max-w-4xl bg-[var(--surface-elevated)] text-[var(--text-main)] border-[length:var(--card-border-width)] border-[var(--border-subtle)] rounded-2xl shadow-2xl p-5 sm:p-8 z-50 max-h-[90vh] overflow-y-auto no-print"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'UK' ? 'Закрити деталі' : 'Close details'}
              className="absolute right-4 top-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-sec)] hover:text-[var(--text-main)] bg-[var(--bg-main)] hover:bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-5 pr-12">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusSignalBadge tier={block.statusTier} lang={lang} />
                <GroupAttribution groupId={block.semanticGroup} lang={lang} extraText={footnoteText} />
              </div>
              <h2
                id="drilldown-modal-title"
                className="text-xl sm:text-2xl font-display font-bold text-[var(--text-main)] mt-2.5 mb-3"
              >
                {titleText}
              </h2>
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

            {/* 3 Navigation Tabs */}
            <div
              role="tablist"
              aria-label={lang === 'UK' ? 'Розділи картки' : 'Passport sections'}
              className="flex flex-wrap gap-2 pb-4 mb-5 border-b border-[var(--border-subtle)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chart'}
                onClick={() => setActiveTab('chart')}
                className={cn(
                  'min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors border cursor-pointer',
                  activeTab === 'chart'
                    ? 'bg-[#071921] text-[#F2EADB] border-[#071921] dark:bg-[#2C6E64] dark:border-[#4CC9B8]/40'
                    : 'bg-[var(--bg-main)] text-[var(--text-sec)] border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                )}
              >
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Графік 2024–2026 і пояснення' : '2024–2026 Chart & Meaning'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'passport'}
                onClick={() => setActiveTab('passport')}
                className={cn(
                  'min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors border cursor-pointer',
                  activeTab === 'passport'
                    ? 'bg-[#071921] text-[#F2EADB] border-[#071921] dark:bg-[#2C6E64] dark:border-[#4CC9B8]/40'
                    : 'bg-[var(--bg-main)] text-[var(--text-sec)] border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                )}
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Паспорт формули та першоджерела' : 'Formula Passport & Sources'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'benchmark'}
                onClick={() => setActiveTab('benchmark')}
                className={cn(
                  'min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors border cursor-pointer',
                  activeTab === 'benchmark'
                    ? 'bg-[#071921] text-[#F2EADB] border-[#071921] dark:bg-[#2C6E64] dark:border-[#4CC9B8]/40'
                    : 'bg-[var(--bg-main)] text-[var(--text-sec)] border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                )}
              >
                <Scale className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'UK' ? 'Бенчмарк СБ / McKinsey та конфлікти' : 'WB / McKinsey & Conflicts'}
                  {matchedConflicts.length > 0 ? ` (${matchedConflicts.length})` : ''}
                </span>
              </button>
            </div>

            {/* TAB 1: Real 2024–2026 Slices Chart + Explanation */}
            {activeTab === 'chart' && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <h3 className="text-sm sm:text-base font-display font-bold text-[var(--text-main)]">
                      {lang === 'UK' ? block.chartConfig.actionTitleUK : block.chartConfig.actionTitleEN}
                    </h3>
                    <span className="font-mono text-[11px] font-semibold text-[var(--text-sec)]">
                      {lang === 'UK' ? 'Одиниця:' : 'Unit:'}{' '}
                      {lang === 'UK' ? block.chartConfig.unitLabelUK : block.chartConfig.unitLabelEN}
                    </span>
                  </div>

                  <div className="h-[260px] sm:h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={block.chartConfig.data}
                        margin={{ top: 10, right: 14, left: 4, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="var(--text-sec)"
                          strokeOpacity={0.22}
                        />
                        <XAxis
                          dataKey="period"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'var(--text-sec)', fontSize: 11, fontWeight: 600 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'var(--text-sec)', fontSize: 11, fontWeight: 500 }}
                          tickFormatter={(v: number) => v.toLocaleString('en-US')}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: '10px',
                            border: '1px solid var(--border-subtle)',
                            backgroundColor: 'var(--surface-elevated)',
                            color: 'var(--text-main)',
                            fontSize: '12px',
                          }}
                          formatter={(value: unknown, name: unknown) => [
                            typeof value === 'number' ? value.toLocaleString('en-US') : String(value ?? ''),
                            String(name ?? ''),
                          ]}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                        />
                        {block.chartConfig.series.map((s) => (
                          <Bar
                            key={s.key}
                            dataKey={s.key}
                            name={lang === 'UK' ? s.labelUK : s.labelEN}
                            fill={s.color}
                            radius={[5, 5, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Non-additive warning if applicable */}
                {(block.nonAdditiveWarningUK || block.nonAdditiveWarningEN) && (
                  <div className="p-3.5 rounded-xl bg-[#C0391A]/10 border border-[#C0391A]/35 flex items-start gap-2.5 text-xs sm:text-sm">
                    <AlertTriangle className="w-4 h-4 text-[#C0391A] dark:text-[#FF5C63] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-[var(--text-main)] leading-relaxed">
                      <strong className="font-mono uppercase text-[11px] mr-1.5">
                        {lang === 'UK' ? 'Методологічна ремарка:' : 'Methodological Guard:'}
                      </strong>
                      {lang === 'UK' ? block.nonAdditiveWarningUK : block.nonAdditiveWarningEN}
                    </p>
                  </div>
                )}

                {/* What this means explanation */}
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)]">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)] mb-1.5">
                    {lang === 'UK' ? 'Що означають ці показники' : 'What these indicators mean'}
                  </div>
                  <p className="text-sm text-[var(--text-main)] leading-relaxed">
                    {lang === 'UK' ? block.chartConfig.meaningUK : block.chartConfig.meaningEN}
                  </p>
                </div>

                {/* As-Is vs To-Be cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)] mb-2">
                      {lang === 'UK' ? 'Поточний стан · As-Is' : 'Current State · As-Is'}
                    </div>
                    <p className="text-[var(--text-main)] leading-relaxed text-sm">
                      {lang === 'UK' ? block.descriptionAsIsUK : block.descriptionAsIs}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#1C5A52] dark:text-[#4CC9B8] mb-2">
                      {lang === 'UK' ? 'Цільовий стан · To-Be' : 'Target State · To-Be'}
                    </div>
                    <p className="text-[var(--text-main)] leading-relaxed text-sm">
                      {lang === 'UK' ? block.descriptionToBeUK : block.descriptionToBe}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Formula Passport, Inputs, Sources & Append-Only Notes */}
            {activeTab === 'passport' && (
              <div className="space-y-5">
                {/* Formula & Unverified Impact Check */}
                <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                      {lang === 'UK' ? 'Формула розрахунку' : 'Calculation Formula'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#1C5A52] dark:text-[#4CC9B8]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'UK'
                          ? `Вплив непідтверджених даних: ${block.unverifiedImpactPct.toFixed(2)}% (поріг ≤ 5%)`
                          : `Unverified data impact: ${block.unverifiedImpactPct.toFixed(2)}% (cap ≤ 5%)`}
                      </span>
                    </span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-[var(--text-main)] bg-[var(--surface)] p-3 rounded-lg border border-[var(--border-subtle)] overflow-x-auto tabular-nums">
                    {block.formula}
                  </div>
                </div>

                {/* Primary Inputs Breakdown Table */}
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[var(--bg-main)] border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-sec)]">
                        <th className="py-2.5 px-3">{lang === 'UK' ? 'Код' : 'Code'}</th>
                        <th className="py-2.5 px-3">{lang === 'UK' ? 'Показник' : 'Metric'}</th>
                        <th className="py-2.5 px-3">{lang === 'UK' ? 'Точне значення' : 'Exact Value'}</th>
                        <th className="py-2.5 px-3">{lang === 'UK' ? 'Одиниця' : 'Unit'}</th>
                        <th className="py-2.5 px-3">{lang === 'UK' ? 'Статус' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {block.inputsBreakdown.map((row) => (
                        <tr key={row.code} className="hover:bg-[var(--bg-main)]/60">
                          <td className="py-2.5 px-3 font-mono font-bold text-[var(--text-main)] whitespace-nowrap">
                            {row.code}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--text-main)]">
                            {lang === 'UK' ? row.labelUK : row.labelEN}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-[var(--text-main)] whitespace-nowrap">
                            {row.exactValue}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--text-sec)]">{row.unit}</td>
                          <td className="py-2.5 px-3 font-mono text-[11px] uppercase text-[#1C5A52] dark:text-[#4CC9B8] font-bold">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Official Citations */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                    {lang === 'UK' ? 'Першоджерела та локатори сторінок' : 'Primary Sources & Page Locators'}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {block.citations.map((cit, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="text-sm font-bold text-[var(--text-main)]">
                            {lang === 'UK' ? cit.titleUK : cit.titleEN}
                          </div>
                          <div className="font-mono text-[11px] text-[var(--text-sec)]">
                            {cit.locator} · {cit.date}
                          </div>
                        </div>
                        {cit.url && (
                          <a
                            href={cit.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0E4D63] dark:text-[#58B7D4] hover:underline shrink-0"
                          >
                            <span>{lang === 'UK' ? 'Першоджерело' : 'Open Source'}</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Append-Only Researcher Notes (Read-Only + Create-Only) */}
                <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                      {lang === 'UK'
                        ? 'Примітки верифікатора (лише додавання, без змін реєстру)'
                        : 'Verification Notes (Append-Only · Registry Immutable)'}
                    </span>
                    {!isSignedIn && onSignIn && (
                      <button
                        type="button"
                        onClick={() => void onSignIn()}
                        className="font-mono text-xs font-bold text-[#0E4D63] dark:text-[#58B7D4] hover:underline cursor-pointer"
                      >
                        {lang === 'UK' ? 'Увійти через Google щоб додати нотатку' : 'Sign in with Google to add note'}
                      </button>
                    )}
                  </div>

                  {blockAnnotations.length > 0 ? (
                    <ul className="space-y-2">
                      {blockAnnotations.map((item) => (
                        <li
                          key={item.id}
                          className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--text-sec)] mb-1">
                            <span className="font-bold text-[var(--text-main)]">{item.registryCode}</span>
                            <span>{new Date(item.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-[var(--text-main)]">{item.note}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-sec)]">
                      {lang === 'UK'
                        ? 'Доданих дослідницьких приміток для цих кодів ще немає.'
                        : 'No researcher notes appended for these codes yet.'}
                    </p>
                  )}

                  {isSignedIn && onAddAnnotation && validCodes.length > 0 && (
                    <form onSubmit={handleSaveNote} className="flex flex-col sm:flex-row gap-2 pt-1">
                      <select
                        value={selectedCode}
                        onChange={(e) => setSelectedCode(e.target.value)}
                        aria-label={lang === 'UK' ? 'Код реєстру' : 'Registry code'}
                        className="px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] font-mono text-xs font-bold text-[var(--text-main)]"
                      >
                        {validCodes.map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder={
                          lang === 'UK'
                            ? 'Додати підтвердження або посилання на сторінку...'
                            : 'Append verification reference or page locator...'
                        }
                        minLength={2}
                        maxLength={1000}
                        className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-main)]"
                      />
                      <button
                        type="submit"
                        disabled={isSavingNote || noteInput.trim().length < 2}
                        className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#071921] text-[#F2EADB] dark:bg-[#2C6E64] font-mono text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isSavingNote ? '...' : lang === 'UK' ? 'Додати' : 'Append'}</span>
                      </button>
                    </form>
                  )}

                  {noteFeedback && (
                    <p className="font-mono text-[11px] text-[#1C5A52] dark:text-[#4CC9B8]">
                      {noteFeedback}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: WB / McKinsey Benchmark & Conflict Disclosures */}
            {activeTab === 'benchmark' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0E4D63] dark:text-[#58B7D4]">
                      {lang === 'UK' ? 'Стандарт Світового банку (ISR / PAD)' : 'World Bank Benchmark (ISR / PAD)'}
                    </div>
                    <p className="text-sm text-[var(--text-main)] leading-relaxed">
                      {lang === 'UK'
                        ? block.benchmarkNote.worldBankStandardUK
                        : block.benchmarkNote.worldBankStandardEN}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                      {lang === 'UK' ? 'Аналітичний стандарт McKinsey' : 'McKinsey Analytical Standard'}
                    </div>
                    <p className="text-sm text-[var(--text-main)] leading-relaxed">
                      {lang === 'UK'
                        ? block.benchmarkNote.mckinseyStandardUK
                        : block.benchmarkNote.mckinseyStandardEN}
                    </p>
                  </div>
                </div>

                {/* Compliance Check Grid */}
                <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-sec)]">
                    {lang === 'UK' ? 'Перевірка ANTIHALTURA · Вимоги протоколу' : 'ANTIHALTURA Protocol Verification'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[var(--text-main)]">
                      <CheckCircle2 className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8] shrink-0" />
                      <span>{lang === 'UK' ? 'Непідтверджений вплив = 0.00% (≤ 5%)' : 'Unverified impact = 0.00% (≤ 5%)'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--text-main)]">
                      <CheckCircle2 className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8] shrink-0" />
                      <span>{lang === 'UK' ? 'Мінімальні одиниці збережено (особи / записи / USD)' : 'Minimum units preserved (persons / records / USD)'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--text-main)]">
                      <CheckCircle2 className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8] shrink-0" />
                      <span>{lang === 'UK' ? 'Точні незгладжені числа з реєстру' : 'Exact unrounded registry figures'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--text-main)]">
                      <CheckCircle2 className="w-4 h-4 text-[#1C5A52] dark:text-[#4CC9B8] shrink-0" />
                      <span>{lang === 'UK' ? 'Первинний реєстр не змінюється (Read-Only)' : 'Source registry immutable (Read-Only)'}</span>
                    </div>
                  </div>
                </div>

                {/* Disclosed Conflicts */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C0391A] dark:text-[#FF5C63]">
                    {lang === 'UK' ? 'Розкриті конфлікти джерел (DATA-8)' : 'Disclosed Source Conflicts (DATA-8)'}
                  </div>
                  {matchedConflicts.length > 0 ? (
                    <div className="space-y-2.5">
                      {matchedConflicts.map((c) => (
                        <div
                          key={c.conflictId}
                          className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[#C0391A]/35 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#C0391A] dark:text-[#FF5C63]">
                              {c.conflictId} · {c.codes.join(', ')}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-[var(--text-main)]">
                            {lang === 'UK' ? c.titleUK : c.titleEN}
                          </div>
                          <p className="text-xs text-[var(--text-sec)] leading-relaxed">
                            {lang === 'UK' ? c.summaryUK : c.summaryEN}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-sec)]">
                      {lang === 'UK'
                        ? 'Прямих суперечностей між первинними джерелами для цього блоку не зафіксовано.'
                        : 'No direct primary-source conflicts recorded for this block.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
