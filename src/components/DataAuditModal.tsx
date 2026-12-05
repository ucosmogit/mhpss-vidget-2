import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  X,
  Printer,
  Download,
  FileSpreadsheet,
  FolderOpen,
  FileText,
  ExternalLink,
  CheckCircle2,
  ShieldAlert,
  LogOut,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  AUDIT_METADATA,
  L2_CONTEXT_VERIFIED,
  conflictRegistry,
  excludedLiteralsRegistry,
  verifiedPassports,
} from '../data/verifiedRegistry';
import { blocksData } from '../data/mhpssData';
import { heroMetrics } from '../data/paletteRegistry';
import {
  createNewAuditSpreadsheet,
  createNewDriveFile,
  listRecentAuditDriveFiles,
  openGooglePicker,
  readGoogleSheetPreview,
  type PickedDriveItem,
  type SheetPreviewData,
} from '../lib/workspace';
import { cn } from '../lib/utils';

export interface AuditExportHistoryItem {
  id: number;
  exportType: string;
  title: string;
  registryCodeCount: number;
  unverifiedImpactPct: string;
  externalResourceId: string | null;
  externalUrl: string | null;
  createdAt: string;
}

interface DataAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'UK' | 'EN';
  user: User | null;
  accessToken: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  exportHistory: AuditExportHistoryItem[];
  onRecordExport: (payload: {
    exportType: string;
    title: string;
    registryCodeCount: number;
    unverifiedImpactPct: string;
    externalResourceId?: string | null;
    externalUrl?: string | null;
  }) => Promise<void>;
}

type PendingCreateAction =
  | { kind: 'sheet'; title: string }
  | { kind: 'drive-html'; fileName: string }
  | { kind: 'drive-csv'; fileName: string }
  | null;

function buildCsvRows(): string[][] {
  const rows: string[][] = [
    [
      'Section',
      'Code',
      'Name (UK)',
      'Name (EN)',
      'Exact Value',
      'Unit',
      'Period',
      'Formula',
      'Primary Origin',
      'Status / Gates',
    ],
  ];

  for (const p of verifiedPassports) {
    rows.push([
      'VERIFIED_PASSPORT',
      p.code,
      p.nameUK,
      p.nameEN,
      p.exactValue,
      p.unitUK,
      p.period,
      p.formula,
      `${p.originUK}${p.sourceUrl ? ` (${p.sourceUrl})` : ''}`,
      `${p.status} | G1:${p.gates.g1} G2:${p.gates.g2} G3:${p.gates.g3} G4:${p.gates.g4}`,
    ]);
  }

  for (const c of conflictRegistry) {
    rows.push([
      'CONFLICT_LOG',
      c.conflictId,
      c.titleUK,
      c.titleEN,
      c.codes.join(', '),
      'conflict',
      '2024–2026',
      'Disclosed per DATA-8',
      c.summaryUK,
      'disclosed',
    ]);
  }

  for (const ex of excludedLiteralsRegistry) {
    rows.push([
      'EXCLUDED_LITERAL',
      ex.code,
      ex.reasonUK,
      ex.reasonEN,
      ex.literalValue,
      ex.unit,
      'excluded',
      `Replaced by: ${ex.replacedBy}`,
      'ANTIHALTURA DATA-10',
      ex.status,
    ]);
  }

  return rows;
}

function escapeCsvCell(cell: string | number): string {
  const s = String(cell ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildCsvString(): string {
  const rows = buildCsvRows();
  return '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStandaloneHtmlReport(lang: 'UK' | 'EN'): string {
  const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const passportsRows = verifiedPassports
    .map(
      (p) => `<tr>
        <td><code>${escapeHtml(p.code)}</code></td>
        <td>${escapeHtml(lang === 'UK' ? p.nameUK : p.nameEN)}</td>
        <td><strong>${escapeHtml(p.exactValue)}</strong></td>
        <td>${escapeHtml(lang === 'UK' ? p.unitUK : p.unitEN)}</td>
        <td>${escapeHtml(p.period)}</td>
        <td><code>${escapeHtml(p.formula)}</code></td>
        <td>${escapeHtml(lang === 'UK' ? p.originUK : p.originEN)}</td>
      </tr>`
    )
    .join('');

  const conflictsRows = conflictRegistry
    .map(
      (c) => `<tr>
        <td><code>${escapeHtml(c.conflictId)}</code></td>
        <td>${escapeHtml(c.codes.join(', '))}</td>
        <td>${escapeHtml(lang === 'UK' ? c.titleUK : c.titleEN)}</td>
        <td>${escapeHtml(lang === 'UK' ? c.summaryUK : c.summaryEN)}</td>
      </tr>`
    )
    .join('');

  const excludedRows = excludedLiteralsRegistry
    .map(
      (e) => `<tr>
        <td><code>${escapeHtml(e.code)}</code></td>
        <td>${escapeHtml(e.literalValue)}</td>
        <td>${escapeHtml(e.status.toUpperCase())}</td>
        <td>${escapeHtml(lang === 'UK' ? e.reasonUK : e.reasonEN)}</td>
        <td>${escapeHtml(e.replacedBy)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="${lang === 'UK' ? 'uk' : 'en'}">
<head>
<meta charset="utf-8" />
<title>MHPSS Sphere · Data Audit Dossier</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 24px; line-height: 1.45; }
  h1, h2 { color: #0B2422; margin-bottom: 6px; }
  .meta { background: #F5F2EB; border: 1px solid #D1D5DB; padding: 12px; border-radius: 8px; margin-bottom: 18px; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; font-size: 12px; }
  th, td { border: 1px solid #D1D5DB; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #F3F4F6; }
  code { font-family: monospace; font-size: 11px; }
  @media print { body { margin: 10mm; } }
</style>
</head>
<body>
  <h1>MHPSS Sphere — Data Audit Dossier</h1>
  <div class="meta">
    <div><strong>Generated:</strong> ${escapeHtml(nowIso)} UTC</div>
    <div><strong>Registry Snapshot:</strong> ${escapeHtml(AUDIT_METADATA.registrySnapshotDate)} · <strong>Gates:</strong> ${escapeHtml(AUDIT_METADATA.gateCompliance)}</div>
    <div><strong>Unverified Sum Impact:</strong> ${AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}% (Threshold ≤ ${AUDIT_METADATA.allowedUnverifiedThresholdPct}%, Rejection > ${AUDIT_METADATA.rejectionThresholdPct}%)</div>
    <div><strong>Policy:</strong> ${escapeHtml(AUDIT_METADATA.policyMode)}</div>
  </div>
  <h2>1. Verified Registry Passports (${verifiedPassports.length})</h2>
  <table>
    <thead><tr><th>Code</th><th>Indicator</th><th>Exact Value</th><th>Unit</th><th>Period</th><th>Formula</th><th>Primary Origin</th></tr></thead>
    <tbody>${passportsRows}</tbody>
  </table>
  <h2>2. Disclosed Source Conflicts (${conflictRegistry.length})</h2>
  <table>
    <thead><tr><th>Conflict ID</th><th>Codes</th><th>Title</th><th>Audit Resolution</th></tr></thead>
    <tbody>${conflictsRows}</tbody>
  </table>
  <h2>3. Excluded & Forbidden Literals (${excludedLiteralsRegistry.length})</h2>
  <table>
    <thead><tr><th>Code</th><th>Excluded Value</th><th>Status</th><th>Reason</th><th>Replaced By</th></tr></thead>
    <tbody>${excludedRows}</tbody>
  </table>
</body>
</html>`;
}

export function DataAuditModal({
  isOpen,
  onClose,
  lang,
  user,
  accessToken,
  onSignIn,
  onSignOut,
  exportHistory,
  onRecordExport,
}: DataAuditModalProps) {
  const [selectedFolder, setSelectedFolder] = useState<PickedDriveItem | null>(null);
  const [sheetPreview, setSheetPreview] = useState<SheetPreviewData | null>(null);
  const [recentDriveFiles, setRecentDriveFiles] = useState<
    Array<{ id: string; name: string; mimeType: string; webViewLink?: string; modifiedTime?: string }>
  >([]);
  const [pendingCreate, setPendingCreate] = useState<PendingCreateAction>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string; url?: string } | null>(null);

  const stamp = useMemo(() => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-'), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && accessToken) {
      void listRecentAuditDriveFiles(accessToken)
        .then(setRecentDriveFiles)
        .catch(() => {
          /* silent read-only fallback */
        });
    }
  }, [isOpen, accessToken]);

  if (!isOpen) return null;

  const triggerDownload = (filename: string, mimeType: string, content: string, exportType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setStatusMessage({
      type: 'ok',
      text:
        lang === 'UK'
          ? `Новий файл завантажено: ${filename}`
          : `New file downloaded: ${filename}`,
    });

    if (user) {
      void onRecordExport({
        exportType,
        title: filename,
        registryCodeCount: verifiedPassports.length,
        unverifiedImpactPct: `${AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}%`,
      }).catch(() => {});
    }
  };

  const handlePrintPdf = () => {
    window.print();
    if (user) {
      void onRecordExport({
        exportType: 'PDF_PRINT',
        title: `MHPSS_Audit_Dossier_${stamp}.pdf`,
        registryCodeCount: verifiedPassports.length,
        unverifiedImpactPct: `${AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}%`,
      }).catch(() => {});
    }
  };

  const handlePickSheetReadOnly = async () => {
    if (!accessToken) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const picked = await openGooglePicker(
        accessToken,
        'spreadsheet',
        lang === 'UK' ? 'Виберіть таблицю (Тільки читання)' : 'Select Spreadsheet (Read-Only)'
      );
      if (!picked) return;
      const preview = await readGoogleSheetPreview(accessToken, picked.id);
      setSheetPreview(preview);
      setStatusMessage({
        type: 'ok',
        text:
          lang === 'UK'
            ? `Завантажено у режимі «Тільки читання»: ${preview.title}`
            : `Loaded read-only preview: ${preview.title}`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to open Google Picker.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSwitchPreviewTab = async (tabName: string) => {
    if (!accessToken || !sheetPreview) return;
    setIsBusy(true);
    try {
      const next = await readGoogleSheetPreview(accessToken, sheetPreview.spreadsheetId, tabName);
      setSheetPreview(next);
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to switch sheet tab.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handlePickTargetFolder = async () => {
    if (!accessToken) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const folder = await openGooglePicker(
        accessToken,
        'folder',
        lang === 'UK' ? 'Виберіть папку Drive для нового файла' : 'Choose Drive Folder for New File'
      );
      if (folder) {
        setSelectedFolder(folder);
      }
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to pick Drive folder.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const executeConfirmedCreate = async () => {
    if (!pendingCreate || !accessToken) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      if (pendingCreate.kind === 'sheet') {
        const passportsRows: (string | number)[][] = [
          ['Code', 'Name (UK)', 'Name (EN)', 'Exact Value', 'Unit', 'Period', 'Formula', 'Origin', 'Status', 'G1–G4'],
          ...verifiedPassports.map((p) => [
            p.code,
            p.nameUK,
            p.nameEN,
            p.exactValue,
            p.unitUK,
            p.period,
            p.formula,
            p.originUK,
            p.status,
            `${p.gates.g1}/${p.gates.g2}/${p.gates.g3}/${p.gates.g4}`,
          ]),
        ];
        const blocksRows: (string | number)[][] = [
          ['Block ID', 'Title (UK)', 'Headline Value', 'Unit', 'Formula', 'Unverified Impact %', 'Footnote'],
          ...blocksData.map((b) => [
            b.id,
            b.titleUK,
            b.headlineValue,
            b.headlineUnitUK,
            b.formula,
            `${b.unverifiedImpactPct.toFixed(2)}%`,
            b.footnoteUK,
          ]),
        ];
        const conflictsRows: (string | number)[][] = [
          ['Conflict ID', 'Codes', 'Title (UK)', 'Summary (UK)'],
          ...conflictRegistry.map((c) => [c.conflictId, c.codes.join(', '), c.titleUK, c.summaryUK]),
        ];
        const forbiddenRows: (string | number)[][] = [
          ['Code', 'Excluded Value', 'Unit', 'Status', 'Reason (UK)', 'Replaced By'],
          ...excludedLiteralsRegistry.map((e) => [
            e.code,
            e.literalValue,
            e.unit,
            e.status,
            e.reasonUK,
            e.replacedBy,
          ]),
        ];

        const created = await createNewAuditSpreadsheet(accessToken, {
          title: pendingCreate.title,
          passportsRows,
          blocksRows,
          conflictsRows,
          forbiddenRows,
        });

        await onRecordExport({
          exportType: 'GOOGLE_SHEET_CREATE',
          title: created.title,
          registryCodeCount: verifiedPassports.length,
          unverifiedImpactPct: `${AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}%`,
          externalResourceId: created.spreadsheetId,
          externalUrl: created.spreadsheetUrl,
        }).catch(() => {});

        setStatusMessage({
          type: 'ok',
          text:
            lang === 'UK'
              ? `Створено нову Google Таблицю: ${created.title}`
              : `Created new Google Sheet: ${created.title}`,
          url: created.spreadsheetUrl,
        });
      } else {
        const isHtml = pendingCreate.kind === 'drive-html';
        const content = isHtml ? buildStandaloneHtmlReport(lang) : buildCsvString();
        const mimeType = isHtml ? 'text/html' : 'text/csv';

        const created = await createNewDriveFile(accessToken, {
          fileName: pendingCreate.fileName,
          mimeType,
          content,
          parentFolderId: selectedFolder?.id ?? null,
        });

        await onRecordExport({
          exportType: isHtml ? 'GOOGLE_DRIVE_HTML' : 'GOOGLE_DRIVE_CSV',
          title: created.name,
          registryCodeCount: verifiedPassports.length,
          unverifiedImpactPct: `${AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}%`,
          externalResourceId: created.id,
          externalUrl: created.webViewLink,
        }).catch(() => {});

        setStatusMessage({
          type: 'ok',
          text:
            lang === 'UK'
              ? `Створено новий файл у Drive: ${created.name}`
              : `Created new Drive file: ${created.name}`,
          url: created.webViewLink,
        });
      }

      const refreshed = await listRecentAuditDriveFiles(accessToken).catch(() => recentDriveFiles);
      setRecentDriveFiles(refreshed);
      setPendingCreate(null);
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Workspace creation failed.',
      });
    } finally {
      setIsBusy(false);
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
            className="fixed inset-0 bg-[#07161B]/80 backdrop-blur-sm z-40 no-print"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-dossier-title"
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-16px)] max-w-6xl bg-[var(--surface-elevated)] text-[var(--text-main)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-4 sm:p-7 z-50 max-h-[92vh] overflow-y-auto print-audit-dossier"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'UK' ? 'Закрити аудит' : 'Close audit'}
              className="no-print absolute right-4 top-4 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-sec)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Dossier Header */}
            <div className="pr-12 pb-4 border-b border-[var(--border-subtle)]">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--gold)]">
                ANTIHALTURA AUDIT DOSSIER · {AUDIT_METADATA.registrySnapshotDate}
              </div>
              <h2
                id="audit-dossier-title"
                className="text-xl sm:text-2xl font-display font-bold text-[var(--text-main)] mt-1"
              >
                {lang === 'UK'
                  ? 'Файл аудиту даних, першоджерела та експорт (PDF / Drive / Sheets)'
                  : 'Data Audit Dossier, Sources & Exports (PDF / Drive / Sheets)'}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5 text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[#1C5A52] dark:text-[#4CC9B8] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {AUDIT_METADATA.gateCompliance}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] font-bold">
                  {lang === 'UK' ? 'Вплив непідтверджених:' : 'Unverified impact:'}{' '}
                  {AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}% (≤ {AUDIT_METADATA.allowedUnverifiedThresholdPct}%)
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-sec)]">
                  {lang === 'UK'
                    ? 'Реєстри: ТІЛЬКИ ЧИТАННЯ · Експорт: ЛИШЕ СТВОРЕННЯ НОВИХ'
                    : 'Registries: READ-ONLY · Exports: CREATE-NEW-ONLY'}
                </span>
              </div>
            </div>

            {/* Action Toolbar (Hidden on PDF Print) */}
            <div className="no-print my-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Local Print & Download Card */}
              <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--gold)]">
                  {lang === 'UK' ? 'Локальний PDF та завантаження нових файлів' : 'Local PDF Print & New File Downloads'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#071921] text-[#F2EADB] dark:bg-[#2C6E64] font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'UK' ? 'Друкувати / Зберегти PDF (A4)' : 'Print / Save PDF (A4)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        `MHPSS_Audit_Dossier_${stamp}.html`,
                        'text/html;charset=utf-8',
                        buildStandaloneHtmlReport(lang),
                        'LOCAL_HTML'
                      )
                    }
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] hover:border-[var(--text-main)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>HTML</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        `MHPSS_Audit_Passports_${stamp}.csv`,
                        'text/csv;charset=utf-8',
                        buildCsvString(),
                        'LOCAL_CSV'
                      )
                    }
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] hover:border-[var(--text-main)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        `MHPSS_Audit_Bundle_${stamp}.json`,
                        'application/json;charset=utf-8',
                        JSON.stringify(
                          {
                            metadata: AUDIT_METADATA,
                            l2Context: L2_CONTEXT_VERIFIED,
                            heroMetrics,
                            blocks: blocksData,
                            verifiedPassports,
                            conflictRegistry,
                            excludedLiteralsRegistry,
                          },
                          null,
                          2
                        ),
                        'LOCAL_JSON'
                      )
                    }
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] hover:border-[var(--text-main)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>JSON</span>
                  </button>
                </div>
              </div>

              {/* Google Drive, Sheets & Picker Hub */}
              <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0E4D63] dark:text-[#58B7D4]">
                    Google Drive · Sheets · Picker ({lang === 'UK' ? 'Лише нові / Читання' : 'Create-Only / Read-Only'})
                  </span>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void onSignOut()}
                      className="text-[11px] font-mono text-[var(--text-sec)] hover:text-[var(--text-main)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'UK' ? 'Вийти' : 'Sign out'}</span>
                    </button>
                  )}
                </div>

                {!user || !accessToken ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[var(--text-sec)] max-w-sm">
                      {lang === 'UK'
                        ? 'Авторизуйтесь через Google для читання таблиць через Picker та створення нових файлів аудиту у вашому Drive/Sheets.'
                        : 'Sign in with Google to inspect sheets via Picker and create new audit files in your Drive/Sheets.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => void onSignIn()}
                      className="gsi-material-button"
                    >
                      <span className="gsi-material-button-icon" aria-hidden="true">
                        <svg viewBox="0 0 48 48" className="w-full h-full block">
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                      </span>
                      <span>{lang === 'UK' ? 'Увійти через Google' : 'Sign in with Google'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-mono text-[var(--text-sec)] flex flex-wrap items-center gap-2">
                      <span>{user.email}</span>
                      {selectedFolder && (
                        <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--text-main)]">
                          {lang === 'UK' ? 'Папка:' : 'Folder:'} {selectedFolder.name}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handlePickSheetReadOnly()}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#1C5A52] dark:text-[#4CC9B8]" />
                        <span>{lang === 'UK' ? 'Читати таблицю (Picker)' : 'Read Sheet (Picker)'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handlePickTargetFolder()}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-[#0E4D63] dark:text-[#58B7D4]" />
                        <span>{lang === 'UK' ? 'Вибрати папку (Picker)' : 'Pick Folder (Picker)'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setPendingCreate({
                            kind: 'sheet',
                            title: `MHPSS_Audit_Dossier_${stamp}`,
                          })
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0E4D63] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>{lang === 'UK' ? 'Нова Google Таблиця' : 'New Google Sheet'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setPendingCreate({
                            kind: 'drive-html',
                            fileName: `MHPSS_Audit_Dossier_${stamp}.html`,
                          })
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#1C5A52] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{lang === 'UK' ? 'Новий HTML у Drive' : 'New Drive HTML'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setPendingCreate({
                            kind: 'drive-csv',
                            fileName: `MHPSS_Audit_Passports_${stamp}.csv`,
                          })
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#8B7332] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{lang === 'UK' ? 'Новий CSV у Drive' : 'New Drive CSV'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Explicit Create-Only Confirmation Prompt (Before any Drive/Sheets creation) */}
            {pendingCreate && (
              <div className="no-print mb-5 p-4 rounded-xl bg-[#FAB007]/15 border border-[#FAB007] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-mono text-xs font-bold text-[var(--text-main)] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#C8901A]" aria-hidden="true" />
                    <span>
                      {lang === 'UK'
                        ? 'Підтвердження створення НОВОГО документа'
                        : 'Confirm Creating BRAND NEW Document'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-main)]">
                    {pendingCreate.kind === 'sheet'
                      ? lang === 'UK'
                        ? `Буде створено нову Google Таблицю «${pendingCreate.title}» із 4 аркушами (Audit_Passports, Blocks_2024_2026, Conflict_Log, Forbidden_Literals). Існуючі таблиці та реєстри НЕ змінюються і НЕ видаляються.`
                        : `Creates a new Google Sheet "${pendingCreate.title}" with 4 tabs. Existing spreadsheets and registries are never modified or deleted.`
                      : lang === 'UK'
                        ? `Буде створено новий файл «${pendingCreate.fileName}» у папці: ${selectedFolder?.name || 'Мій диск (корінь)'}. Існуючі файли НЕ перезаписуються.`
                        : `Creates a new file "${pendingCreate.fileName}" in: ${selectedFolder?.name || 'My Drive root'}. Existing files are never overwritten.`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setPendingCreate(null)}
                    className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-bold cursor-pointer"
                  >
                    {lang === 'UK' ? 'Скасувати' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void executeConfirmedCreate()}
                    className="px-3.5 py-2 rounded-lg bg-[#071921] text-[#F2EADB] dark:bg-[#2C6E64] text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isBusy
                      ? lang === 'UK'
                        ? 'Створення...'
                        : 'Creating...'
                      : lang === 'UK'
                        ? 'Підтвердити створення'
                        : 'Confirm Create New'}
                  </button>
                </div>
              </div>
            )}

            {/* Status / Result Banner */}
            {statusMessage && (
              <div
                className={cn(
                  'no-print mb-5 p-3.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2',
                  statusMessage.type === 'ok'
                    ? 'bg-[#1C5A52]/10 border-[#2C6E64]/40 text-[var(--text-main)]'
                    : 'bg-[#C0391A]/10 border-[#C0391A]/40 text-[#C0391A] dark:text-[#FF5C63]'
                )}
              >
                <span>{statusMessage.text}</span>
                {statusMessage.url && (
                  <a
                    href={statusMessage.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-bold underline"
                  >
                    <span>{lang === 'UK' ? 'Відкрити у Google' : 'Open in Google'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {/* Read-Only Google Sheet Preview (When picked) */}
            {sheetPreview && (
              <div className="no-print mb-6 p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1C5A52] dark:text-[#4CC9B8]">
                      {lang === 'UK' ? 'Попередній перегляд Google Sheet (Тільки читання)' : 'Google Sheet Preview (Read-Only)'}
                    </div>
                    <div className="text-sm font-bold text-[var(--text-main)]">{sheetPreview.title}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sheetPreview.sheetNames.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => void handleSwitchPreviewTab(tab)}
                        className={cn(
                          'px-2.5 py-1 rounded-md font-mono text-[11px] border cursor-pointer',
                          tab === sheetPreview.activeSheet
                            ? 'bg-[#071921] text-[#F2EADB] border-[#071921]'
                            : 'bg-[var(--surface)] text-[var(--text-sec)] border-[var(--border-subtle)]'
                        )}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto max-h-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)]">
                  <table className="w-full text-left border-collapse text-[11px] font-mono">
                    <tbody>
                      {sheetPreview.rows.length > 0 ? (
                        sheetPreview.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-[var(--border-subtle)]">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-2.5 py-1.5 whitespace-nowrap">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td className="p-3 text-[var(--text-sec)]">
                            {lang === 'UK' ? 'Аркуш порожній.' : 'Empty sheet range.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Recent Workspace Files & Append-Only Export History */}
            {(recentDriveFiles.length > 0 || exportHistory.length > 0) && (
              <div className="no-print mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentDriveFiles.length > 0 && (
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                        {lang === 'UK' ? 'Останні файли аудиту в Drive (Читання)' : 'Recent Drive Audit Files (Read-Only)'}
                      </span>
                      {accessToken && (
                        <button
                          type="button"
                          onClick={() => void listRecentAuditDriveFiles(accessToken).then(setRecentDriveFiles)}
                          aria-label="Refresh Drive list"
                          className="p-1 rounded hover:bg-[var(--surface)] cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[var(--text-sec)]" />
                        </button>
                      )}
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {recentDriveFiles.map((f) => (
                        <li key={f.id} className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[11px]">{f.name}</span>
                          {f.webViewLink && (
                            <a
                              href={f.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-[11px] text-[#0E4D63] dark:text-[#58B7D4] hover:underline shrink-0 inline-flex items-center gap-1"
                            >
                              <span>Drive</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exportHistory.length > 0 && (
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                      {lang === 'UK' ? 'Журнал створених експортів (лише додавання)' : 'Append-Only Export Log'}
                    </div>
                    <ul className="space-y-1.5 text-xs max-h-36 overflow-y-auto">
                      {exportHistory.slice(0, 8).map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <div className="truncate">
                            <span className="font-mono text-[10px] font-bold mr-1.5 text-[var(--text-sec)]">
                              [{item.exportType}]
                            </span>
                            <span>{item.title}</span>
                          </div>
                          {item.externalUrl && (
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-[11px] text-[#0E4D63] dark:text-[#58B7D4] hover:underline shrink-0"
                            >
                              URL
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* PRINTABLE AUDIT TABLES (Always visible & formatted cleanly in PDF Print) */}
            <div className="space-y-6">
              {/* L2 Context Summary */}
              <div className="print-break-avoid p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs space-y-1">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                  {lang === 'UK' ? 'Макроконтекст L2 (Відкриті джерела)' : 'L2 Macro Context (Open Sources)'}
                </div>
                <p>
                  <strong>World Bank WDI (NY.GDP.MKTP.CD):</strong> 2024 = {L2_CONTEXT_VERIFIED.gdp2024Usd} · 2025 ={' '}
                  {L2_CONTEXT_VERIFIED.gdp2025Usd} (2013 ref: {L2_CONTEXT_VERIFIED.gdp2013Usd}) ·{' '}
                  <strong>OECD EU-28 MH cost:</strong> {L2_CONTEXT_VERIFIED.eu28MhCostPctGdp} GDP (
                  {L2_CONTEXT_VERIFIED.eu28Breakdown}) · <strong>WHO SIMH pre-war context:</strong>{' '}
                  {L2_CONTEXT_VERIFIED.whoHistoricalShare}
                </p>
              </div>

              {/* Section 1: Verified Passports */}
              <div>
                <h3 className="text-sm sm:text-base font-display font-bold mb-2">
                  {lang === 'UK'
                    ? `1. Паспорти верифікованих даних (${verifiedPassports.length} кодів)`
                    : `1. Verified Registry Passports (${verifiedPassports.length} codes)`}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full text-left border-collapse text-xs print-table">
                    <thead>
                      <tr className="bg-[var(--bg-main)] border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase">
                        <th className="p-2.5">Код</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Показник' : 'Indicator'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Значення' : 'Value'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Період' : 'Period'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Формула та джерело' : 'Formula & Origin'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {verifiedPassports.map((p) => (
                        <tr key={p.code} className="print-break-avoid">
                          <td className="p-2.5 font-mono font-bold whitespace-nowrap">{p.code}</td>
                          <td className="p-2.5">{lang === 'UK' ? p.nameUK : p.nameEN}</td>
                          <td className="p-2.5 font-mono font-bold tabular-nums whitespace-nowrap">
                            {p.exactValue} {lang === 'UK' ? p.unitUK : p.unitEN}
                          </td>
                          <td className="p-2.5 whitespace-nowrap">{p.period}</td>
                          <td className="p-2.5">
                            <div className="font-mono text-[11px]">{p.formula}</div>
                            <div className="text-[11px] text-[var(--text-sec)] mt-0.5">
                              {lang === 'UK' ? p.originUK : p.originEN}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 2: Conflict Log */}
              <div>
                <h3 className="text-sm sm:text-base font-display font-bold mb-2">
                  {lang === 'UK'
                    ? `2. Розкриті конфлікти даних (${conflictRegistry.length})`
                    : `2. Disclosed Data Conflicts (${conflictRegistry.length})`}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full text-left border-collapse text-xs print-table">
                    <thead>
                      <tr className="bg-[var(--bg-main)] border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase">
                        <th className="p-2.5">ID</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Коди' : 'Codes'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Суть розбіжності' : 'Conflict Summary'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {conflictRegistry.map((c) => (
                        <tr key={c.conflictId} className="print-break-avoid">
                          <td className="p-2.5 font-mono font-bold whitespace-nowrap">{c.conflictId}</td>
                          <td className="p-2.5 font-mono whitespace-nowrap">{c.codes.join(', ')}</td>
                          <td className="p-2.5">
                            <div className="font-bold">{lang === 'UK' ? c.titleUK : c.titleEN}</div>
                            <div className="text-[var(--text-sec)] mt-0.5">
                              {lang === 'UK' ? c.summaryUK : c.summaryEN}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 3: Excluded & Forbidden Literals */}
              <div>
                <h3 className="text-sm sm:text-base font-display font-bold mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#C0391A] dark:text-[#FF5C63]" aria-hidden="true" />
                  <span>
                    {lang === 'UK'
                      ? `3. Виключені та заборонені величини (${excludedLiteralsRegistry.length})`
                      : `3. Excluded & Forbidden Literals (${excludedLiteralsRegistry.length})`}
                  </span>
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                  <table className="w-full text-left border-collapse text-xs print-table">
                    <thead>
                      <tr className="bg-[var(--bg-main)] border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase">
                        <th className="p-2.5">Код</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Вилучене число' : 'Excluded Value'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Підстава' : 'Reason'}</th>
                        <th className="p-2.5">{lang === 'UK' ? 'Замінено на' : 'Replaced By'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {excludedLiteralsRegistry.map((ex) => (
                        <tr key={ex.code} className="print-break-avoid">
                          <td className="p-2.5 font-mono font-bold whitespace-nowrap">{ex.code}</td>
                          <td className="p-2.5 font-mono font-bold text-[#C0391A] dark:text-[#FF5C63] whitespace-nowrap">
                            {ex.literalValue}
                          </td>
                          <td className="p-2.5">{lang === 'UK' ? ex.reasonUK : ex.reasonEN}</td>
                          <td className="p-2.5 font-mono text-[11px]">{ex.replacedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
