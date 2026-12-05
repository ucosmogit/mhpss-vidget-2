import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  BookOpen,
  Layers,
  ShieldCheck,
  Compass,
  Scale,
  Code2,
  Play,
  Copy,
  Check,
  Download,
  Printer,
  FileCode2,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import {
  AUDIT_METADATA,
  L2_CONTEXT_VERIFIED,
  conflictRegistry,
  excludedLiteralsRegistry,
  verifiedPassports,
} from '../data/verifiedRegistry';
import { cn } from '../lib/utils';

interface DocsAndApiModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'UK' | 'EN';
  initialTab?: DocTabId;
  onOpenAudit?: () => void;
}

export type DocTabId =
  | 'overview'
  | 'methodology'
  | 'guide'
  | 'legal'
  | 'api-docs'
  | 'sandbox';

interface ConnectorStatusItem {
  id: string;
  name: string;
  tier: string;
  status: string;
  endpoint: string;
  auth: string;
  cadence: string;
  verifiedDataSummary: string;
  potentialIfLicensed: string;
}

type MockEndpointId =
  | 'sources'
  | 'passports'
  | 'referrals'
  | 'instruments'
  | 'handshake';

interface HandshakePayloadState {
  providerId: string;
  beneficiaryToken: string;
  clinicalScale: 'PHQ-9' | 'GAD-7' | 'PCL-5';
  scorePre: number;
  scorePost: number;
  sessionMinutes: number;
}

function generateMarkdownDocumentation(): string {
  const passportLines = verifiedPassports
    .map(
      (p) =>
        `| ${p.code} | ${p.nameUK} | ${p.exactValue} ${p.unitUK} | ${p.period} | \`${p.formula}\` | ${p.originUK} | ${p.status} |`
    )
    .join('\n');

  const conflictLines = conflictRegistry
    .map((c) => `- **${c.conflictId}** (${c.codes.join(', ')}): ${c.titleUK} — ${c.summaryUK}`)
    .join('\n');

  return `# MHPSS Sphere · Digital & Financial Rails — Повна документація системи та API (v1.0)
**Дата знімка реєстру:** ${AUDIT_METADATA.registrySnapshotDate}  
**Статус протоколу:** ANTIHALTURA Universal Protocol v3.0 · Невідтворений вплив = 0.00% (поріг ≤5%)  
**Режим API-підключення:** Mockup Sandbox (\`/api/v1/mock/*\`) + Live Audit Storage (Cloud SQL + Google Workspace Read-Only/Create-Only)

---

## 1. Архітектурна концепція (4BUS Infrastructure — «Рейки, а не потяг»)
MHPSS Sphere (інфраструктурний контур FEEL Again) — це не постачальник клінічних послуг і не заміна державним реєстрам або приватним МІС. Це нейтральний оркестраційний шар («Landscape of Integration»), що послідовно з'єднує чотири самодостатні цифрові та фінансові шини:

1. **Bus 1 — Interoperability Bus (Шина інтероперабельності):**  
   Нормалізація розрізнених гуманітарних та польових даних (KoBoToolbox, CommCare, ActivityInfo 5W) у профіль **HL7 FHIR R4** із маршрутизацією через **Трембіта 2.0** до **ЕСОЗ / НСЗУ** без подвійного білінгу (Shadow / Provenance тегування). Усуває ізольоване самопогашення направлень (нині **96.2409%**, \`R-064\`) та погашення без психіатричного пакета (**49.0938%**, \`R-068\`).
2. **Bus 2 — Verification Bus (Шина верифікації / Digital Handshake):**  
   Криптографічне підтвердження факту послуги між провайдером та бенефіціаром (без розкриття персональних медичних даних — анонімізовані токени + фіксація динаміки за шкалами **PHQ-9**, **GAD-7**, **PCL-5**) для автоматизації індикаторів результативності (PBC / DLI).
3. **Bus 3 — Assistance Bus (3 рольові кабінети):**  
   - *Кабінет бенефіціара:* первинний скринінг PHQ-9/GAD-7/PCL-5, маршрутизація до верифікованого надавача, AAP-зворотний зв'язок.  
   - *Кабінет вендора (провайдера):* прозора формалізація практики та підключення до легальних фінансових потоків (НСЗУ, донорські гранти, корпоративні EAP за Законом № 4223-IX).  
   - *Кабінет актора (донора / інституції):* по-сесійна атрибуція імпакту («Funded by Donor / Project ID») та аудит результатів.
4. **Bus 4 — Payment Bus (Мультиджерельний фінансовий водоспад):**  
   Маршрутизація транзакцій поверх інфраструктури **НБУ Open Banking** (діє з 01.08.2025) та **СЕП ISO 20022** (з 01.2024): змішане фінансування (грант + корпоративний EAP + ESG/SIB з орієнтиром 4.5% базовий купон + 3.5% outcome-премія ЄБРР = **8.0%** при >60% покращенні за PCL-5).

### Три рівні точності (L1 · L2 · L3)
- **L1 (Бізнес-обґрунтування / Sandbox):** допускається похибка ±30% для пілотування архітектури кожної шини; дані L1 **не** переносяться в L2 без верифікації.
- **L2 (Аналітичний дашборд для НБУ, Мінфіну, СБ, ВООЗ, OCHA):** похибка ≤5%, виключно верифіковані ряди з реєстру. На поточному екрані: **0.00%** невідтвореного впливу.
- **L3 (Законодавче та економічне обґрунтування):** академічна / RCT-точність із первинними таблицями та повним деревом формул.

---

## 2. Методологія ANTIHALTURA v3.0 та 4 Ворота верифікації
Кожна цифра у системі проходить механічні контролі перед потраплянням у UI чи API:

- **Ворота 1 (Заборона необґрунтованого негативу):** Не можна заявляти «не підтверджено», не вказавши вичерпне першоджерело, де факт мав би бути (наприклад, офіційний реєстр договорів НСЗУ \`pmg_contracts_info.csv\` підтверджує \`0\` активних контрактів за Пакетом 51, \`R-022\`).
- **Ворота 2 (Версія та дата зовнішнього документа):** Жодне посилання на звіт не приймається без серії та дати — напр. *World Bank HEAL ISR Seq. 8 (08.08.2026)*, *Restructuring Paper (05.06.2026)*, *THRIVE Restructuring Paper (груд. 2025)*.
- **Ворота 3 (Пряме читання рядка джерела):** Зміни чи виключення показника здійснюються лише після перевірки первинного рядка та приміток (наприклад, розмежування довоєнної частки бюджету WHO SIMH і реального зрізу ЕСОЗ 2025 року \`854,004\` записів).
- **Ворота 4 (Розділення спостереження та механізму):** Факт у даних і гіпотеза про його причину розділені; кореляція не подається як доведений механізм.
- **Реєстрові ворота G1–G4:** \`G1\` відтворюваність формули · \`G2\` однорідність одиниць (\`CALC-2\`: не сумуємо сесії з особами чи юрособами) · \`G3\` наявність усіх складників у реєстрі · \`G4\` перевірка на заборонені літерали (\`DATA-10\`).
- **Правило P-7 (Незмішуваність інструментів Світового банку):** **HEAL Ukraine** (\`P180245\`, IPF + PBCs, \`$500.00M\`) та **THRIVE Ukraine** (\`P506083\`, PforR + DLIs, \`$898.00M\`) мають різну юридичну базу верифікації й ніколи не сумуються в одну «базу верифікації».

---

## 3. Верифікований реєстр паспортів (Вибірка ключових рядків L2)
| Код | Показник | Значення | Період | Формула | Джерело | Статус |
|---|---|---|---|---|---|---|
${passportLines}

### Розкриті конфлікти даних (\`DATA-8\`)
${conflictLines}

---

## 4. Правовий та приватний контур
- **Закон України № 4223-IX** (*«Про систему охорони психічного здоров'я в Україні»*, набрання чинності **07.02.2026**):  
  - *Ст. 10, ч. 3:* закріплює право роботодавців забезпечувати психологічну допомогу працівникам через аутсорсинг зовнішніх сертифікованих провайдерів (правова база корпоративного EAP).  
  - *Ст. 24-1:* формує правове підґрунтя автоматизованого міжсистемного шлюзу інтероперабельності (ЕСОЗ ↔ Трембіта ↔ зовнішні платформи).
- **Політика незмінності та приватності даних (Zero-Delete / Zero-PHI):**  
  - Первинні файли реєстрів CSV/MD знаходяться у режимі **Strict Read-Only** (жодних DELETE/PATCH мутацій).  
  - Хмарне збереження у Cloud SQL PostgreSQL працює виключно у режимі **Append-Only** для історії експортів (\`audit_exports\`) та аудиторських нотаток (\`audit_annotations\`).  
  - Інтеграція з **Google Drive / Google Sheets / Google Picker** дозволяє лише читання обраного аркуша (Read-Only preview) і **створення нових** файлів/таблиць (Create-Only) з підтвердженням користувача; OAuth-токен утримується лише в пам'яті сесії.  
  - API-пісочниця \`/api/v1/mock/handshake/verify\` використовує виключно анонімізовані токени (\`SBT-ANON-*\`) і не приймає ПІБ чи медичні карти.

---

## 5. Специфікація API (Live Audit + Mockup Integration Gateway)
Базовий шлях: \`/\` (OpenAPI 3.1 доступний на \`GET /api/v1/mock/openapi.json\`).

### 5.1 Mockup Gateway Endpoints (\`/api/v1/mock/*\`)
| Метод | Шлях | Призначення | Статус |
|---|---|---|---|
| \`GET\` | \`/api/v1/mock/openapi.json\` | Машиночитна специфікація OpenAPI 3.1.0 | Mockup Ready |
| \`GET\` | \`/api/v1/mock/sources\` | Матриця готовності зовнішніх конекторів (WB, OCHA FTS, ЕСОЗ, Helsi, KoBo, ActivityInfo, НБУ) | Mockup Ready |
| \`GET\` | \`/api/v1/mock/registry/passports\` | Читання паспортів реєстру (фільтри \`?code=R-208&status=verified\`) + розкриття конфліктів | Mockup Ready |
| \`GET\` | \`/api/v1/mock/ecoz/referrals\` | Bus 1 зріз маршрутизації МЗ-направлень ЕСОЗ Q1 2025 (\`502,340\`, \`96.24%\` самопогашення) | Mockup Ready |
| \`GET\` | \`/api/v1/mock/wb/instruments\` | Дані Світового банку HEAL (\`P180245\`) та THRIVE (\`P506083\`), строго розділені за правилом \`P-7\` | Mockup Ready |
| \`POST\` | \`/api/v1/mock/handshake/verify\` | Dry-run симуляція Bus 2 Digital Handshake (PHQ-9/GAD-7/PCL-5 дельта + SHA-256 чек без реальних виплат) | Mockup Sandbox |

### 5.2 Live Audit Endpoints (Firebase Auth + Cloud SQL PostgreSQL)
| Метод | Шлях | Авторизація | Призначення |
|---|---|---|---|
| \`GET\` | \`/api/health\` | Public | Перевірка працездатності сервісу |
| \`GET\` | \`/api/audit/history\` | \`Authorization: Bearer <Firebase ID Token>\` | Читання власної історії експортів та нотаток верифікації |
| \`POST\` | \`/api/audit/exports\` | \`Authorization: Bearer <Firebase ID Token>\` | Запис (Append-Only) події експорту (PDF / Sheets / Drive / CSV) |
| \`POST\` | \`/api/audit/annotations\` | \`Authorization: Bearer <Firebase ID Token>\` | Додавання нотатки до коду \`R-xxx\` без зміни самого реєстру |
`;
}

export const DocsAndApiModal: React.FC<DocsAndApiModalProps> = ({
  isOpen,
  onClose,
  lang,
  initialTab = 'overview',
  onOpenAudit,
}) => {
  const [activeTab, setActiveTab] = useState<DocTabId>(initialTab);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dynamic connector matrix fetched from /api/v1/mock/sources
  const [connectors, setConnectors] = useState<ConnectorStatusItem[]>([]);
  const [loadingConnectors, setLoadingConnectors] = useState(false);

  // Interactive Sandbox state
  const [selectedEndpoint, setSelectedEndpoint] = useState<MockEndpointId>('sources');
  const [passportCodeFilter, setPassportCodeFilter] = useState('R-208');
  const [passportStatusFilter, setPassportStatusFilter] = useState<'all' | 'verified' | 'disputed'>('all');
  const [handshakeInput, setHandshakeInput] = useState<HandshakePayloadState>({
    providerId: 'FOP-UA-0412',
    beneficiaryToken: 'SBT-ANON-8841',
    clinicalScale: 'PHQ-9',
    scorePre: 19,
    scorePost: 11,
    sessionMinutes: 60,
  });
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [sandboxStatus, setSandboxStatus] = useState<number | null>(null);
  const [sandboxLatencyMs, setSandboxLatencyMs] = useState<number | null>(null);
  const [sandboxResponse, setSandboxResponse] = useState<string>('');
  const [sandboxError, setSandboxError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const loadConnectors = async () => {
    setLoadingConnectors(true);
    try {
      const res = await fetch('/api/v1/mock/sources');
      if (res.ok) {
        const data = (await res.json()) as { connectors?: ConnectorStatusItem[] };
        setConnectors(data.connectors ?? []);
      }
    } catch {
      /* fallback gracefully if network temporarily unavailable */
    } finally {
      setLoadingConnectors(false);
    }
  };

  useEffect(() => {
    if (isOpen && (activeTab === 'api-docs' || activeTab === 'sandbox') && connectors.length === 0) {
      void loadConnectors();
    }
  }, [isOpen, activeTab, connectors.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const sandboxTarget = useMemo(() => {
    if (selectedEndpoint === 'sources') {
      return { method: 'GET' as const, path: '/api/v1/mock/sources', body: null };
    }
    if (selectedEndpoint === 'passports') {
      const params = new URLSearchParams();
      if (passportCodeFilter.trim()) params.set('code', passportCodeFilter.trim());
      if (passportStatusFilter !== 'all') params.set('status', passportStatusFilter);
      const qs = params.toString();
      return {
        method: 'GET' as const,
        path: `/api/v1/mock/registry/passports${qs ? `?${qs}` : ''}`,
        body: null,
      };
    }
    if (selectedEndpoint === 'referrals') {
      return { method: 'GET' as const, path: '/api/v1/mock/ecoz/referrals', body: null };
    }
    if (selectedEndpoint === 'instruments') {
      return { method: 'GET' as const, path: '/api/v1/mock/wb/instruments', body: null };
    }
    return {
      method: 'POST' as const,
      path: '/api/v1/mock/handshake/verify',
      body: JSON.stringify(handshakeInput, null, 2),
    };
  }, [selectedEndpoint, passportCodeFilter, passportStatusFilter, handshakeInput]);

  const curlSnippet = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    if (sandboxTarget.method === 'GET') {
      return `curl -sS "${origin}${sandboxTarget.path}"`;
    }
    return `curl -sS -X POST "${origin}${sandboxTarget.path}" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(handshakeInput)}'`;
  }, [sandboxTarget, handshakeInput]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      /* clipboard blocked in restricted iframe */
    }
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdownDocumentation();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MHPSS_Sphere_Documentation_${AUDIT_METADATA.registrySnapshotDate}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadOpenApi = async () => {
    try {
      const res = await fetch('/api/v1/mock/openapi.json');
      if (!res.ok) return;
      const spec = await res.json();
      const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mhpss-sphere-openapi-v1-mockup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore network interruption */
    }
  };

  const handleExecuteSandbox = async () => {
    setSandboxRunning(true);
    setSandboxError(null);
    const t0 = performance.now();
    try {
      const res = await fetch(sandboxTarget.path, {
        method: sandboxTarget.method,
        headers: sandboxTarget.body ? { 'Content-Type': 'application/json' } : undefined,
        body: sandboxTarget.body ?? undefined,
      });
      const elapsed = Math.round(performance.now() - t0);
      setSandboxStatus(res.status);
      setSandboxLatencyMs(elapsed);
      const text = await res.text();
      try {
        const parsed = JSON.parse(text);
        setSandboxResponse(JSON.stringify(parsed, null, 2));
      } catch {
        setSandboxResponse(text);
      }
    } catch (err) {
      setSandboxError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setSandboxRunning(false);
    }
  };

  if (!isOpen) return null;

  const tabs: { id: DocTabId; labelUK: string; labelEN: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', labelUK: '4BUS Архітектура', labelEN: '4BUS Architecture', icon: Layers },
    { id: 'methodology', labelUK: 'Методологія і Ворота', labelEN: 'Methodology & Gates', icon: ShieldCheck },
    { id: 'guide', labelUK: 'Посібник користувача', labelEN: 'User Guide', icon: Compass },
    { id: 'legal', labelUK: 'Правовий контур', labelEN: 'Legal & Privacy', icon: Scale },
    { id: 'api-docs', labelUK: 'API Документація', labelEN: 'API Reference', icon: Code2 },
    { id: 'sandbox', labelUK: 'API Пісочниця (Мокап)', labelEN: 'API Sandbox (Mockup)', icon: Terminal },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#07161B]/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.99 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="docs-modal-title"
          className="print-audit-dossier w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-main)] shadow-2xl overflow-hidden"
        >
          {/* Sticky Top Bar (Hidden in Print) */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--gold)]">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="docs-modal-title" className="text-base sm:text-lg font-display font-bold leading-tight">
                  {lang === 'UK'
                    ? 'Документація системи, методологія та API (Мокап)'
                    : 'System Documentation, Methodology & API (Mockup)'}
                </h2>
                <p className="font-mono text-[10px] text-[var(--text-sec)] mt-0.5">
                  ANTIHALTURA v3.0 · 4BUS Architecture · OpenAPI 3.1 Sandbox · {AUDIT_METADATA.registrySnapshotDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] hover:bg-[var(--surface-elevated)] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[var(--teal)]" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Завантажити .MD' : 'Download .MD'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadOpenApi}
                className="min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] hover:bg-[var(--surface-elevated)] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <FileCode2 className="w-3.5 h-3.5 text-[var(--navy)]" aria-hidden="true" />
                <span>OpenAPI .JSON</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[36px] px-3 rounded-lg bg-[#0B2422] text-[#F2EADB] hover:bg-[#123C3A] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'UK' ? 'Друк / PDF' : 'Print / PDF'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'UK' ? 'Закрити документацію' : 'Close documentation'}
                className="min-h-[36px] min-w-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] hover:bg-[var(--surface-elevated)] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Print-only Header */}
          <div className="print-only p-4 border-b border-gray-300 mb-4">
            <h1 className="text-xl font-bold">
              MHPSS Sphere · Digital &amp; Financial Rails — {lang === 'UK' ? 'Повна документація' : 'System Documentation'}
            </h1>
            <p className="text-xs text-gray-600 mt-1">
              ANTIHALTURA v3.0 · Snapshot {AUDIT_METADATA.registrySnapshotDate} · Unverified Impact = 0.00% · Mockup API v1.0
            </p>
          </div>

          {/* Horizontal Tab Switcher (Hidden in Print) */}
          <div className="no-print px-4 sm:px-6 pt-3 pb-2 border-b border-[var(--border-subtle)] bg-[var(--surface)] flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors cursor-pointer',
                    active
                      ? 'bg-[#0B2422] text-[#F2EADB] border-[#2C6E64]'
                      : 'bg-[var(--bg-main)] text-[var(--text-sec)] border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lang === 'UK' ? tab.labelUK : tab.labelEN}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* TAB 1: 4BUS ARCHITECTURE & OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                  <div className="section-label mb-1.5">
                    {lang === 'UK' ? 'Позиціонування · Landscape of Integration' : 'Positioning · Landscape of Integration'}
                  </div>
                  <h3 className="text-lg font-display font-bold mb-2">
                    {lang === 'UK'
                      ? '«Рейки, а не потяг» — оркестраційна інфраструктура, а не ще один надавач'
                      : '"Rails, Not the Train" — Orchestration Infrastructure, Not Another Provider'}
                  </h3>
                  <p className="text-sm text-[var(--text-sec)] leading-relaxed">
                    {lang === 'UK'
                      ? 'Система MHPSS Sphere не конкурує з державним контуром ЕСОЗ/НСЗУ, приватними МІС чи гуманітарними місіями. Вона з’єднує чотири послідовні шини, які усувають розрив між первинним попитом, клінічною верифікацією та мультиджерельними розрахунками.'
                      : 'MHPSS Sphere never competes with NHSU/eHealth, private MIS platforms, or NGO delivery teams. It links four modular buses bridging field demand, clinical outcome verification, and multi-source settlement.'}
                  </p>
                </div>

                {/* 4 Buses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-break-avoid">
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--navy)]">
                      BUS 1 · Interoperability Bus
                    </div>
                    <h4 className="font-display font-bold text-base">
                      {lang === 'UK' ? 'Шлюз інтероперабельності (ст. 24-1)' : 'Interoperability Gateway (Art. 24-1)'}
                    </h4>
                    <p className="text-xs text-[var(--text-sec)] leading-relaxed">
                      {lang === 'UK'
                        ? 'Конвертує гуманітарні поля (KoBoToolbox, CommCare, 5W) у профіль HL7 FHIR R4 із маршрутизацією через Трембіта 2.0 до ЕСОЗ (Shadow & Provenance теги без подвійного білінгу). Виправляє аномалію 96.24% самопогашення всередині однієї юрособи (R-064) та 49.09% погашення без психпакета (R-068).'
                        : 'Normalizes humanitarian field forms (KoBoToolbox, CommCare, 5W) into HL7 FHIR R4 routed via Trembita 2.0 to eHealth with non-billing Shadow/Provenance tags—addressing 96.24% intra-entity lock-in (R-064).'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--teal)]">
                      BUS 2 · Verification Bus (IVA / Digital Handshake)
                    </div>
                    <h4 className="font-display font-bold text-base">
                      {lang === 'UK' ? 'Цифровий потиск рук і клінічний результат' : 'Digital Handshake & Outcome Metering'}
                    </h4>
                    <p className="text-xs text-[var(--text-sec)] leading-relaxed">
                      {lang === 'UK'
                        ? 'Фіксує підтвердження сесії двома сторонами (анонімізований токен пацієнта + W3C Verifiable Credentials фахівця) разом із динамікою шкал PHQ-9, GAD-7 та PCL-5. Автоматизує доказову базу для THRIVE DLI (де поточний ручний IVA-контракт Deloitte становить €99,144, R-260).'
                        : 'Captures dual-party cryptographic confirmation (anonymous beneficiary token + W3C VC provider ID) alongside PHQ-9, GAD-7, and PCL-5 deltas, automating DLI verification evidence (benchmark: Deloitte THRIVE IVA OP00402975, €99,144, R-260).'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                      BUS 3 · Assistance Bus (3 кабінети)
                    </div>
                    <h4 className="font-display font-bold text-base">
                      {lang === 'UK' ? 'Три рольові кабінети та смарт-контракти' : 'Three Role Cabinets & Smart Contracts'}
                    </h4>
                    <p className="text-xs text-[var(--text-sec)] leading-relaxed">
                      {lang === 'UK'
                        ? 'Об’єднує кабінет бенефіціара (вхідний скринінг і AAP-фідбек), кабінет вендора/провайдера (легальний доступ до корпоративного EAP, грантів і ДМС поверх нинішніх 1.83% приватних юросіб R-049) та кабінет актора/донора (по-сесійна атрибуція гранту).'
                        : 'Unifies Beneficiary Cabinet (screening + AAP feedback), Provider/Vendor Cabinet (bridging formal streams beyond current 1.83% private share R-049), and Actor/Donor Cabinet (per-session impact attribution).'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-2">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--operational-700)]">
                      BUS 4 · Payment Bus (Waterfall Clearing)
                    </div>
                    <h4 className="font-display font-bold text-base">
                      {lang === 'UK' ? 'Змішане фінансування поверх НБУ Open Banking' : 'Blended Settlement over NBU Open Banking'}
                    </h4>
                    <p className="text-xs text-[var(--text-sec)] leading-relaxed">
                      {lang === 'UK'
                        ? 'Маршрутизація оплат через НБУ Open Banking (чинний з 01.08.2025) та СЕП ISO 20022 (з 01.2024): грантове співфінансування + корпоративний EAP + SIB (цільова модель: 4.5% базовий купон + 3.5% outcome-премія ЄБРР = 8.0% USD при >60% одужанні за PCL-5).'
                        : 'Routes conditional disbursements over NBU Open Banking (live Aug 2025) and SEP ISO 20022: donor co-financing, corporate EAP, and target 8.0% SIB structure (4.5% base + 3.5% EBRD outcome premium on >60% PCL-5 recovery).'}
                    </p>
                  </div>
                </div>

                {/* 3 Precision Levels */}
                <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden print-break-avoid">
                  <div className="px-4 py-3 bg-[var(--bg-main)] border-b border-[var(--border-subtle)] font-display font-bold text-sm">
                    {lang === 'UK' ? 'Три рівні точності даних (L1 · L2 · L3)' : 'Three Precision Tiers (L1 · L2 · L3)'}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface)] font-mono text-[10px] uppercase text-[var(--text-sec)]">
                          <th className="p-3">{lang === 'UK' ? 'Рівень' : 'Tier'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Аудиторія' : 'Audience'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Допустима похибка' : 'Tolerance'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Правило допуску' : 'Governance Rule'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        <tr>
                          <td className="p-3 font-mono font-bold">L1 · Sandbox</td>
                          <td className="p-3">NBU Sandbox, WB Procurement, Консорціум</td>
                          <td className="p-3 font-mono">±30%</td>
                          <td className="p-3 text-[var(--text-sec)]">
                            {lang === 'UK'
                              ? 'Пілотне обґрунтування архітектури; числа L1 не переносяться в L2 без верифікації.'
                              : 'Architecture scoping only; L1 projections never enter L2 without verification.'}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-mono font-bold text-[var(--teal)]">L2 · Dashboard (Active)</td>
                          <td className="p-3">НБУ, Мінфін, World Bank, WHO, OCHA</td>
                          <td className="p-3 font-mono font-bold">≤5% (Факт: 0.00%)</td>
                          <td className="p-3 text-[var(--text-sec)]">
                            {lang === 'UK'
                              ? 'Виключно верифіковані ряди з паспортом R-xxx; усі розбіжності розкрито в конфлікт-лозі.'
                              : 'Strictly verified R-xxx passports; every discrepancy disclosed in the conflict log.'}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-mono font-bold">L3 · Policy &amp; Law</td>
                          <td className="p-3">ВРУ, КМУ, ЄС-гармонізація, Академія</td>
                          <td className="p-3 font-mono">RCT / Статистична</td>
                          <td className="p-3 text-[var(--text-sec)]">
                            {lang === 'UK'
                              ? 'Спирається лише на первинні таблиці, рецензовані публікації (Tier 1–3) і перевірені формули.'
                              : 'Primary official datasets and peer-reviewed evidence (Tier 1–3) with explicit confidence bounds.'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: METHODOLOGY & QUALITY GATES */}
            {activeTab === 'methodology' && (
              <div className="space-y-6">
                {/* Summary KPI Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print-break-avoid">
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                    <div className="font-mono text-[10px] uppercase text-[var(--text-sec)]">
                      {lang === 'UK' ? 'Невідтворений вплив на суму' : 'Unverified Aggregate Impact'}
                    </div>
                    <div className="font-mono text-2xl font-bold tabular-nums mt-1">
                      {AUDIT_METADATA.unverifiedSumImpactPct.toFixed(2)}%
                    </div>
                    <div className="text-[11px] text-[var(--teal)] font-mono mt-1">
                      {lang === 'UK'
                        ? `Поріг прийнятності ≤${AUDIT_METADATA.allowedUnverifiedThresholdPct}% (відмова >${AUDIT_METADATA.rejectionThresholdPct}%)`
                        : `Threshold ≤${AUDIT_METADATA.allowedUnverifiedThresholdPct}% (rejected >${AUDIT_METADATA.rejectionThresholdPct}%)`}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                    <div className="font-mono text-[10px] uppercase text-[var(--text-sec)]">
                      {lang === 'UK' ? 'Реєстрові ворота G1–G4' : 'Registry Gates G1–G4'}
                    </div>
                    <div className="font-mono text-2xl font-bold tabular-nums mt-1">100% PASS</div>
                    <div className="text-[11px] text-[var(--text-sec)] font-mono mt-1">
                      G1 Formula · G2 Units · G3 Trace · G4 Clean
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                    <div className="font-mono text-[10px] uppercase text-[var(--text-sec)]">
                      {lang === 'UK' ? 'Правило P-7 (Інструменти СБ)' : 'Rule P-7 (WB Instruments)'}
                    </div>
                    <div className="font-mono text-2xl font-bold tabular-nums mt-1">HEAL ≠ THRIVE</div>
                    <div className="text-[11px] text-[var(--text-sec)] font-mono mt-1">
                      IPF+PBCs ($500M) | PforR+DLIs ($898M)
                    </div>
                  </div>
                </div>

                {/* 4 Procedural Quality Gates */}
                <div className="space-y-3 print-break-avoid">
                  <h3 className="text-base font-display font-bold">
                    {lang === 'UK'
                      ? 'Чотири механічні ворота верифікації (Процедура контролю якості)'
                      : 'Four Mechanical Verification Gates (Quality Control Procedure)'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      {
                        gate: 'GATE 1',
                        titleUK: 'Негативне твердження вимагає вичерпного джерела',
                        titleEN: 'Negative Claims Require an Exhaustive Source',
                        descUK:
                          'Перед твердженням «не підтверджено» або «відсутнє» обов’язково перевіряється вичерпний реєстр класу фактів. Наприклад, 0 договорів за Пакетом 51 доведено прямим підрахунком усіх 17,407 рядків pmg_contracts_info.csv НСЗУ.',
                        descEN:
                          'Claiming absence requires checking the exhaustive registry for that fact class (e.g., 0 Package 51 contracts verified directly across all 17,407 rows of NHSU pmg_contracts_info.csv).',
                      },
                      {
                        gate: 'GATE 2',
                        titleUK: 'Кожне посилання несе версію, серію та дату',
                        titleEN: 'Every External Citation Carries Version & Date',
                        descUK:
                          'Недостатньо послатися «за даними Світового банку». Потрібен точний реліз: «HEAL ISR Seq. 8 (08.08.2026)» або «Restructuring Paper (05.06.2026), табл. 4» з перевіркою наявності новіших релізів серії.',
                        descEN:
                          'Citations must identify exact document series and date (e.g., HEAL ISR Seq. 8 dated 08 Aug 2026 or Restructuring Paper Table 4 dated 05 Jun 2026), never undated summaries.',
                      },
                      {
                        gate: 'GATE 3',
                        titleUK: 'Зміна показника лише після прочитання рядка в першоджерелі',
                        titleEN: 'Inspect Original Source Row & Notes Before Editing',
                        descUK:
                          'Похідна копія може втратити кваліфікатор (наприклад, історичну дату довоєнного зрізу WHO SIMH vs поточний зріз ЕСОЗ 2025–2026). Редагування чи заміна значення заборонені без звірки з приміткою першоджерела.',
                        descEN:
                          'Derived copies often lose qualifiers (such as pre-war WHO SIMH timestamps). No value is altered or flagged without reading the defining row and its notes column.',
                      },
                      {
                        gate: 'GATE 4',
                        titleUK: 'Спостереження та механізм — строго окремо',
                        titleEN: 'Separate Empirical Observation from Causal Mechanism',
                        descUK:
                          'Статистична розбіжність (напр., 96.24% самопогашення або відмінність ставок PBC реабілітації та МЗ) не подається як доведена причина, доки механізм не підтверджено в PAD/POM чи нормативному акті.',
                        descEN:
                          'Observed correlations (e.g., 96.24% intra-entity redemption or PBC rate differences) are kept separate from mechanism hypotheses unless proven in PAD/POM.',
                      },
                    ].map((g) => (
                      <div key={g.gate} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                        <div className="font-mono text-[10px] font-bold text-[var(--gold)] mb-1">{g.gate}</div>
                        <div className="font-semibold text-sm mb-1.5">{lang === 'UK' ? g.titleUK : g.titleEN}</div>
                        <p className="text-xs text-[var(--text-sec)] leading-relaxed">{lang === 'UK' ? g.descUK : g.descEN}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Disclosed Conflicts & Exclusions */}
                <div className="space-y-3 print-break-avoid">
                  <h3 className="text-base font-display font-bold">
                    {lang === 'UK' ? 'Розкриті конфлікти (DATA-8) та вилучені літерали (DATA-10)' : 'Disclosed Conflicts (DATA-8) & Excluded Literals (DATA-10)'}
                  </h3>
                  <div className="space-y-2">
                    {conflictRegistry.map((c) => (
                      <div key={c.conflictId} className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--red)]">{c.conflictId}</span>
                          <span className="font-mono text-[10px] text-[var(--text-sec)]">({c.codes.join(', ')})</span>
                          <span className="text-xs font-semibold">{lang === 'UK' ? c.titleUK : c.titleEN}</span>
                        </div>
                        <p className="text-xs text-[var(--text-sec)] leading-relaxed">{lang === 'UK' ? c.summaryUK : c.summaryEN}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                    <div className="font-mono text-[10px] font-bold uppercase text-[var(--text-sec)] mb-2">
                      {lang === 'UK'
                        ? `Заблоковані в моделі позиції реєстру (${excludedLiteralsRegistry.length} груп)`
                        : `Blocked Legacy Entries (${excludedLiteralsRegistry.length} Groups)`}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {excludedLiteralsRegistry.map((ex) => (
                        <div key={ex.code} className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs">
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold">
                            <span>{ex.code}</span>
                            <span className="text-[var(--red)] uppercase">{ex.status}</span>
                          </div>
                          <div className="text-[var(--text-sec)] mt-1">{lang === 'UK' ? ex.reasonUK : ex.reasonEN}</div>
                          <div className="font-mono text-[10px] text-[var(--teal)] mt-1">
                            → {ex.replacedBy}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: USER GUIDE */}
            {activeTab === 'guide' && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                  <h3 className="text-base font-display font-bold mb-2">
                    {lang === 'UK' ? '1. Як читати візуальні сигнали та числа на панелі' : '1. Reading Data Topography & Visual Signals'}
                  </h3>
                  <ul className="space-y-2 text-xs text-[var(--text-sec)] leading-relaxed">
                    <li>
                      • <strong className="text-[var(--text-main)]">Єдиний стиль цифр (Monospace Tabular):</strong>{' '}
                      {lang === 'UK'
                        ? 'Усі числа на картках мають однакову моноширинну типографіку нейтрального кольору поверхні; червоний колір зарезервовано виключно для критичних алертів (напр., 96.24% самопогашення або 0 договорів Пакету 51).'
                        : 'All non-alert metrics share neutral tabular monospace ink; Collision Red appears solely on actual operational alerts.'}
                    </li>
                    <li>
                      • <strong className="text-[var(--text-main)]">N/5 палички та стрілки (OUT-6 без дальтонічної сліпоти):</strong>{' '}
                      {lang === 'UK'
                        ? 'Кожен індикатор супроводжується шкалою ваги N/5 ліворуч, направленою стрілкою (▲ / ▼ / →) у кольорі семантичного контексту та текстовим тегом оцінки. Для максимального контрасту використовуйте перемикач «Контраст» у шапці.'
                        : 'Every metric pairs N/5 weight bars on the left with directional arrows (▲ / ▼ / →) and explicit text status tags so color is never the sole carrier of meaning.'}
                    </li>
                    <li>
                      • <strong className="text-[var(--text-main)]">Режими «Як є» (As-Is) vs «Майбутнє · TechBridge» (To-Be):</strong>{' '}
                      {lang === 'UK'
                        ? 'Перемикач у шапці відкриває цільову архітектуру TechBridge (подолання 96.24% замкнутості направлень та відкриття 4BUS потоків фінансування).'
                        : 'Toggling To-Be TechBridge reveals target bus interventions addressing intra-entity referral lock-in and financing bottlenecks.'}
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                  <h3 className="text-base font-display font-bold mb-2">
                    {lang === 'UK' ? '2. Детальний розбір картки (Drill-Down, 3 вкладки)' : '2. Card Drill-Down Workflow (3 Tabs)'}
                  </h3>
                  <p className="text-xs text-[var(--text-sec)] leading-relaxed mb-2">
                    {lang === 'UK'
                      ? 'Натисніть будь-яку з 3 карток Hero або 6 аналітичних блоків, щоб перейти до першоджерел:'
                      : 'Select any Hero card or analytical block to open primary-source evidence:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                      <div className="font-mono font-bold text-[var(--gold)] mb-1">01 · Графік 2024–2026</div>
                      <p className="text-[var(--text-sec)]">
                        {lang === 'UK'
                          ? 'Лише реальні зрізи НСЗУ, ЕСОЗ, HEAL та THRIVE із повною легендою та поясненням неадитивності.'
                          : 'Verified 2024–2026 NHSU, eHealth, HEAL & THRIVE snapshots with full legend and non-additivity notes.'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                      <div className="font-mono font-bold text-[var(--teal)] mb-1">02 · Паспорт і Формула</div>
                      <p className="text-[var(--text-sec)]">
                        {lang === 'UK'
                          ? 'Первинні вхідні операнди, точна формула, лінк на документ та можливість додати нотатку верифікатора у Cloud SQL.'
                          : 'Primary inputs, exact mathematical formula, official URLs, and append-only Cloud SQL verifier annotations.'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                      <div className="font-mono font-bold text-[var(--navy)] mb-1">03 · Бенчмарк СБ/McKinsey</div>
                      <p className="text-[var(--text-sec)]">
                        {lang === 'UK'
                          ? 'Порівняння з міжнародними орієнтирами (OECD 4.1% ВВП, Chisholm ROI 3.8–4.0×) і журнал конфліктів К-11..К-23.'
                          : 'World Bank / OECD benchmarks (4.1% GDP, 3.8–4.0× ROI) and conflict disclosure entries.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-display font-bold mb-1">
                      {lang === 'UK' ? '3. Файл аудиту даних (PDF / CSV / HTML / JSON / Google Drive & Sheets)' : '3. Data Audit Dossier (PDF / CSV / Google Drive & Sheets)'}
                    </h3>
                    <p className="text-xs text-[var(--text-sec)] leading-relaxed max-w-2xl">
                      {lang === 'UK'
                        ? 'Експортуйте повний реєстр паспортів у форматі A4 PDF, завантажуйте локальні CSV/HTML/JSON або авторизуйтесь через Google для попереднього читання (Google Picker Read-Only) та створення нової таблиці Google Sheets чи документа Google Drive.'
                        : 'Print A4 PDF audit reports, download CSV/HTML/JSON bundles, or use Google Sign-In + Picker (Read-Only preview & Create-New-Only Sheets/Drive exports).'}
                    </p>
                  </div>
                  {onOpenAudit && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAudit();
                      }}
                      className="min-h-[38px] px-4 rounded-lg bg-[#0B2422] text-[#F2EADB] hover:bg-[#123C3A] text-xs font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'UK' ? 'Відкрити Аудит / PDF →' : 'Open Audit / PDF →'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: LEGAL & PRIVACY */}
            {activeTab === 'legal' && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[var(--gold)]">
                    {lang === 'UK' ? 'Нормативно-правова база України' : 'Ukrainian Statutory Framework'}
                  </div>
                  <h3 className="text-base font-display font-bold">
                    {lang === 'UK'
                      ? 'Закон України № 4223-IX «Про систему охорони психічного здоров’я в Україні» (чинний з 07.02.2026)'
                      : 'Law of Ukraine No. 4223-IX "On the Mental Health Care System" (effective 07 Feb 2026)'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                      <div className="font-mono font-bold text-[var(--teal)] mb-1">Ст. 10, ч. 3 · Корпоративний EAP</div>
                      <p className="text-[var(--text-sec)] leading-relaxed">
                        {lang === 'UK'
                          ? 'Встановлює право роботодавців забезпечувати психологічну підтримку працівників шляхом залучення зовнішніх ліцензованих/сертифікованих провайдерів за договорами надання послуг — створює легальний потік приватного фінансування (Bus 3/4).'
                          : 'Establishes employers’ right to procure psychological support via outsourced external providers, unlocking formal corporate EAP financing streams.'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
                      <div className="font-mono font-bold text-[var(--navy)] mb-1">Ст. 24-1 · Автоматизований шлюз</div>
                      <p className="text-[var(--text-sec)] leading-relaxed">
                        {lang === 'UK'
                          ? 'Визначає архітектуру міжсекторної інтероперабельності між ЕСОЗ, системою Трембіта 2.0 та зовнішніми інформаційними платформами за умови дотримання стандартів безпеки та нерозголошення діагнозу.'
                          : 'Provides the statutory mandate for automated interoperability between eHealth, Trembita 2.0, and external MHPSS platforms without clinical stigma exposure.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[var(--teal)]">
                    {lang === 'UK' ? 'Політика безпеки даних, Zero-Delete & Zero-PHI' : 'Data Security, Zero-Delete & Zero-PHI Policy'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                      <div className="font-semibold mb-1">
                        {lang === 'UK' ? '1. Незмінні реєстри (Read-Only)' : '1. Immutable Registries'}
                      </div>
                      <p className="text-[var(--text-sec)] leading-relaxed">
                        {lang === 'UK'
                          ? 'Первинні CSV/MD-реєстри у системі недоступні для модифікації або видалення. Будь-які зауваження верифікатора записуються окремо (Append-Only).'
                          : 'Source CSV/MD registries are strictly read-only. Verifier remarks are written strictly to separate append-only records.'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                      <div className="font-semibold mb-1">
                        {lang === 'UK' ? '2. Google OAuth Create-Only' : '2. Google OAuth Create-Only'}
                      </div>
                      <p className="text-[var(--text-sec)] leading-relaxed">
                        {lang === 'UK'
                          ? 'Доступ Google Picker/Drive обмежується вибором папки чи читанням існуючої таблиці; експорт створює виключно новий файл/таблицю без перезапису існуючих файлів.'
                          : 'Google Picker/Drive reads selected sheets cleanly and only creates new documents or spreadsheets—never overwriting or deleting user assets.'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)]">
                      <div className="font-semibold mb-1">
                        {lang === 'UK' ? '3. Деперсоналізовані токени (Zero-PHI)' : '3. Tokenized Bus 2 (Zero-PHI)'}
                      </div>
                      <p className="text-[var(--text-sec)] leading-relaxed">
                        {lang === 'UK'
                          ? 'API верифікації Digital Handshake приймає лише псевдонімізовані токени бенефіціарів (напр., SBT-ANON-8841) та числові бали шкал без ПІБ чи історії хвороби.'
                          : 'The Digital Handshake verification bus accepts only pseudonymous tokens (e.g., SBT-ANON-8841) and numeric symptom scores—never patient PII or EHR notes.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: API REFERENCE */}
            {activeTab === 'api-docs' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-[#FAB007]/45 bg-[#FAB007]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs leading-relaxed">
                      <strong className="font-mono uppercase mr-1.5">[MOCKUP SANDBOX]</strong>
                      {lang === 'UK'
                        ? 'Ендпоїнти /api/v1/mock/* віддають незмінний верифікований знімок реєстру та виконують dry-run симуляції Bus 1–2 без записів у бойову ЕСОЗ або реальних банківських переказів.'
                        : '/api/v1/mock/* endpoints serve the immutable verified registry snapshot and execute Bus 1–2 dry-run simulations without touching production eHealth or bank rails.'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sandbox')}
                    className="min-h-[34px] px-3 rounded-lg bg-[#0B2422] text-[#F2EADB] text-xs font-mono font-bold cursor-pointer"
                  >
                    {lang === 'UK' ? 'Перейти у Sandbox →' : 'Open Sandbox →'}
                  </button>
                </div>

                {/* Internal Mockup & Audit Endpoints */}
                <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden print-break-avoid">
                  <div className="px-4 py-3 bg-[var(--bg-main)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="font-display font-bold text-sm">
                      {lang === 'UK' ? 'Внутрішні ендпоїнти платформи (OpenAPI 3.1.0)' : 'Platform API Endpoints (OpenAPI 3.1.0)'}
                    </span>
                    <button
                      type="button"
                      onClick={handleDownloadOpenApi}
                      className="text-xs font-mono underline text-[var(--teal)] cursor-pointer"
                    >
                      GET /api/v1/mock/openapi.json
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface)] font-mono text-[10px] uppercase text-[var(--text-sec)]">
                          <th className="p-3">{lang === 'UK' ? 'Метод' : 'Method'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Шлях' : 'Endpoint'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Контур' : 'Layer'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Опис та параметри' : 'Description'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {[
                          {
                            m: 'GET',
                            p: '/api/v1/mock/sources',
                            layer: 'MOCKUP',
                            dUK: 'Повертає актуальну матрицю готовності 7 зовнішніх конекторів (LIVE / RESTRICTED / TOKEN_REQUIRED / SANDBOX_MOCKUP).',
                            dEN: 'Returns external connector readiness matrix (LIVE / RESTRICTED / TOKEN_REQUIRED / SANDBOX_MOCKUP).',
                          },
                          {
                            m: 'GET',
                            p: '/api/v1/mock/registry/passports',
                            layer: 'MOCKUP · L2',
                            dUK: 'Повертає верифіковані паспорти R-xxx (фільтри ?code=R-208&status=verified) разом із конфлікт-логом.',
                            dEN: 'Returns verified R-xxx passports (?code=R-208&status=verified) plus conflict registry.',
                          },
                          {
                            m: 'GET',
                            p: '/api/v1/mock/ecoz/referrals',
                            layer: 'MOCKUP · BUS 1',
                            dUK: 'Зріз 1 кв. 2025 ЕСОЗ × НСЗУ (502,340 МЗ-направлень, 96.24% самопогашення, 0 контрактів Пакету 51).',
                            dEN: 'Q1 2025 eHealth × NHSU slice (502,340 referrals, 96.24% self-redemption, 0 Package 51 contracts).',
                          },
                          {
                            m: 'GET',
                            p: '/api/v1/mock/wb/instruments',
                            layer: 'MOCKUP · P-7',
                            dUK: 'Розділені дані World Bank HEAL (P180245, IPF+PBC) та THRIVE (P506083, PforR+DLI) відповідно до правила P-7.',
                            dEN: 'Separated World Bank HEAL (P180245) and THRIVE (P506083) telemetry honoring Rule P-7.',
                          },
                          {
                            m: 'POST',
                            p: '/api/v1/mock/handshake/verify',
                            layer: 'MOCKUP · BUS 2',
                            dUK: 'Dry-run симулятор Digital Handshake: приймає { providerId, beneficiaryToken, clinicalScale, scorePre, scorePost, sessionMinutes }, повертає SHA-256 чек.',
                            dEN: 'Dry-run Bus 2 Digital Handshake simulator validating PHQ-9/GAD-7/PCL-5 deltas and returning SHA-256 receipt.',
                          },
                          {
                            m: 'GET',
                            p: '/api/audit/history',
                            layer: 'LIVE · Cloud SQL',
                            dUK: 'Історія експортів та нотаток аудитора (потрібен Authorization: Bearer <Firebase ID Token>).',
                            dEN: 'Authenticated user append-only export history & verifier notes (Firebase Bearer token required).',
                          },
                          {
                            m: 'POST',
                            p: '/api/audit/exports',
                            layer: 'LIVE · Cloud SQL',
                            dUK: 'Append-Only фіксація згенерованого звіту PDF, Google Sheets, Google Drive або CSV.',
                            dEN: 'Append-only logging of PDF, Google Sheets, Google Drive, or CSV exports.',
                          },
                          {
                            m: 'POST',
                            p: '/api/audit/annotations',
                            layer: 'LIVE · Cloud SQL',
                            dUK: 'Append-Only додавання нотатки до коду R-xxx без редагування вихідного реєстру.',
                            dEN: 'Append-only annotation attached to registry code R-xxx without altering source registries.',
                          },
                        ].map((row) => (
                          <tr key={row.p}>
                            <td className="p-3 font-mono font-bold">
                              <span
                                className={cn(
                                  'px-1.5 py-0.5 rounded text-[10px]',
                                  row.m === 'POST' ? 'bg-[#C8901A]/20 text-[var(--gold)]' : 'bg-[#1C5A52]/20 text-[var(--teal)]'
                                )}
                              >
                                {row.m}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px]">{row.p}</td>
                            <td className="p-3 font-mono text-[10px] text-[var(--text-sec)]">{row.layer}</td>
                            <td className="p-3 text-[var(--text-sec)]">{lang === 'UK' ? row.dUK : row.dEN}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* External Connector Readiness Matrix */}
                <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden print-break-avoid">
                  <div className="px-4 py-3 bg-[var(--bg-main)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm">
                      {lang === 'UK'
                        ? 'Матриця готовності зовнішніх API-конекторів (Tier 0–2)'
                        : 'External API Connector Readiness Matrix (Tier 0–2)'}
                    </span>
                    <button
                      type="button"
                      onClick={loadConnectors}
                      disabled={loadingConnectors}
                      className="no-print text-xs font-mono flex items-center gap-1 text-[var(--teal)] hover:underline cursor-pointer"
                    >
                      <RefreshCw className={cn('w-3 h-3', loadingConnectors && 'animate-spin')} aria-hidden="true" />
                      <span>{lang === 'UK' ? 'Оновити з /sources' : 'Refresh'}</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface)] font-mono text-[10px] uppercase text-[var(--text-sec)]">
                          <th className="p-3">{lang === 'UK' ? 'Джерело' : 'Connector'}</th>
                          <th className="p-3">Tier / Auth</th>
                          <th className="p-3">{lang === 'UK' ? 'Статус доступу' : 'Status'}</th>
                          <th className="p-3">{lang === 'UK' ? 'Покриття та ліцензійний потенціал' : 'Coverage & Potential'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {connectors.map((c) => (
                          <tr key={c.id}>
                            <td className="p-3">
                              <div className="font-semibold">{c.name}</div>
                              <div className="font-mono text-[10px] text-[var(--text-sec)] break-all mt-0.5">{c.endpoint}</div>
                            </td>
                            <td className="p-3 font-mono text-[11px] text-[var(--text-sec)]">
                              <div>{c.tier}</div>
                              <div className="text-[10px] mt-0.5">{c.auth}</div>
                            </td>
                            <td className="p-3 font-mono text-[10px] font-bold">
                              <span
                                className={cn(
                                  'px-2 py-0.5 rounded border inline-block',
                                  c.status === 'LIVE'
                                    ? 'border-[#1C5A52]/40 bg-[#1C5A52]/15 text-[var(--teal)]'
                                    : c.status === 'SANDBOX_MOCKUP'
                                      ? 'border-[#C8901A]/40 bg-[#C8901A]/15 text-[var(--gold)]'
                                      : 'border-[#B8463C]/40 bg-[#B8463C]/10 text-[var(--red)]'
                                )}
                              >
                                {c.status}
                              </span>
                            </td>
                            <td className="p-3 text-[var(--text-sec)]">
                              <div className="text-[var(--text-main)]">{c.verifiedDataSummary}</div>
                              <div className="text-[11px] mt-0.5 opacity-85">{c.potentialIfLicensed}</div>
                            </td>
                          </tr>
                        ))}
                        {connectors.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center font-mono text-[var(--text-sec)]">
                              {loadingConnectors
                                ? lang === 'UK'
                                  ? 'Завантаження з /api/v1/mock/sources…'
                                  : 'Loading from /api/v1/mock/sources…'
                                : `WDI (${L2_CONTEXT_VERIFIED.gdp2024Usd}) · OCHA FTS (Plan 1271) · ЕСОЗ/НСЗУ`}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: INTERACTIVE MOCK API SANDBOX */}
            {activeTab === 'sandbox' && (
              <div className="space-y-5 no-print">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                      [MOCKUP SANDBOX] · LIVE LOCAL EXPRESS GATEWAY
                    </div>
                    <h3 className="text-base font-display font-bold mt-0.5">
                      {lang === 'UK'
                        ? 'Тестування API-підключення в реальному часі (Мокап)'
                        : 'Interactive Mockup API Explorer'}
                    </h3>
                    <p className="text-xs text-[var(--text-sec)] mt-0.5">
                      {lang === 'UK'
                        ? 'Надсилає реальні HTTP-запити до /api/v1/mock/* на сервері додатку без модифікації реєстрів та без бойових виплат.'
                        : 'Sends live HTTP requests to server /api/v1/mock/* routes without mutating registries or triggering live settlements.'}
                    </p>
                  </div>
                </div>

                {/* Endpoint Selector Buttons */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'sources' as const, label: 'GET /sources' },
                    { id: 'passports' as const, label: 'GET /registry/passports' },
                    { id: 'referrals' as const, label: 'GET /ecoz/referrals' },
                    { id: 'instruments' as const, label: 'GET /wb/instruments' },
                    { id: 'handshake' as const, label: 'POST /handshake/verify' },
                  ].map((ep) => (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => {
                        setSelectedEndpoint(ep.id);
                        setSandboxStatus(null);
                        setSandboxResponse('');
                        setSandboxError(null);
                      }}
                      className={cn(
                        'min-h-[36px] px-3 rounded-lg font-mono text-xs font-bold border transition-colors cursor-pointer',
                        selectedEndpoint === ep.id
                          ? 'bg-[#0B2422] text-[#F2EADB] border-[#2C6E64]'
                          : 'bg-[var(--bg-main)] text-[var(--text-sec)] border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                      )}
                    >
                      {ep.label}
                    </button>
                  ))}
                </div>

                {/* Conditional Inputs for Selected Endpoint */}
                {selectedEndpoint === 'passports' && (
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--text-sec)] mb-1">
                        {lang === 'UK' ? 'Код паспорта (напр. R-208, R-064, R-249 або порожньо)' : 'Passport code (e.g. R-208 or blank)'}
                      </label>
                      <input
                        type="text"
                        value={passportCodeFilter}
                        onChange={(e) => setPassportCodeFilter(e.target.value)}
                        placeholder="R-208"
                        className="w-full min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[var(--text-sec)] mb-1">
                        {lang === 'UK' ? 'Статус рядка' : 'Status filter'}
                      </label>
                      <select
                        value={passportStatusFilter}
                        onChange={(e) => setPassportStatusFilter(e.target.value as 'all' | 'verified' | 'disputed')}
                        className="w-full min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                      >
                        <option value="all">all</option>
                        <option value="verified">verified</option>
                        <option value="disputed">disputed</option>
                      </select>
                    </div>
                  </div>
                )}

                {selectedEndpoint === 'handshake' && (
                  <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold">
                        {lang === 'UK' ? 'Параметри Bus 2 Digital Handshake (JSON)' : 'Bus 2 Digital Handshake Payload (JSON)'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setHandshakeInput({
                              providerId: 'FOP-UA-0412',
                              beneficiaryToken: 'SBT-ANON-8841',
                              clinicalScale: 'PHQ-9',
                              scorePre: 19,
                              scorePost: 11,
                              sessionMinutes: 60,
                            })
                          }
                          className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-[10px] cursor-pointer hover:border-[var(--teal)]"
                        >
                          PHQ-9 (-42% Pass)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setHandshakeInput({
                              providerId: 'CMHC-KYIV-072',
                              beneficiaryToken: 'SBT-ANON-3109',
                              clinicalScale: 'PCL-5',
                              scorePre: 54,
                              scorePost: 20,
                              sessionMinutes: 75,
                            })
                          }
                          className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-[10px] cursor-pointer hover:border-[var(--teal)]"
                        >
                          PCL-5 (&gt;60% SIB Trigger)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">providerId</label>
                        <input
                          type="text"
                          value={handshakeInput.providerId}
                          onChange={(e) => setHandshakeInput((p) => ({ ...p, providerId: e.target.value }))}
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">beneficiaryToken</label>
                        <input
                          type="text"
                          value={handshakeInput.beneficiaryToken}
                          onChange={(e) => setHandshakeInput((p) => ({ ...p, beneficiaryToken: e.target.value }))}
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">clinicalScale</label>
                        <select
                          value={handshakeInput.clinicalScale}
                          onChange={(e) =>
                            setHandshakeInput((p) => ({
                              ...p,
                              clinicalScale: e.target.value as 'PHQ-9' | 'GAD-7' | 'PCL-5',
                            }))
                          }
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        >
                          <option value="PHQ-9">PHQ-9 (0–27)</option>
                          <option value="GAD-7">GAD-7 (0–21)</option>
                          <option value="PCL-5">PCL-5 (0–80)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">scorePre</label>
                        <input
                          type="number"
                          value={handshakeInput.scorePre}
                          onChange={(e) => setHandshakeInput((p) => ({ ...p, scorePre: Number(e.target.value) }))}
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">scorePost</label>
                        <input
                          type="number"
                          value={handshakeInput.scorePost}
                          onChange={(e) => setHandshakeInput((p) => ({ ...p, scorePost: Number(e.target.value) }))}
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-[var(--text-sec)] mb-1">sessionMinutes</label>
                        <input
                          type="number"
                          value={handshakeInput.sessionMinutes}
                          onChange={(e) => setHandshakeInput((p) => ({ ...p, sessionMinutes: Number(e.target.value) }))}
                          className="w-full min-h-[34px] px-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Request Preview & Execute Button */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[#07161B] text-[#E9DEC9] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-xs">
                      <span className="text-[#4CC9B8] font-bold mr-2">{sandboxTarget.method}</span>
                      <span>{sandboxTarget.path}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy('curl', curlSnippet)}
                        className="min-h-[32px] px-2.5 rounded border border-[#2C6E64]/60 text-[11px] font-mono flex items-center gap-1.5 hover:bg-white/10 cursor-pointer"
                      >
                        {copiedId === 'curl' ? <Check className="w-3.5 h-3.5 text-[#4CC9B8]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === 'curl' ? 'Copied' : 'Copy cURL'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExecuteSandbox}
                        disabled={sandboxRunning}
                        className="min-h-[32px] px-3.5 rounded bg-[#FAB007] text-[#07161B] hover:bg-[#FFCB4D] font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {sandboxRunning
                            ? lang === 'UK'
                              ? 'Виконується…'
                              : 'Running…'
                            : lang === 'UK'
                              ? 'Виконати Mock API запит'
                              : 'Execute Mock API Request'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <pre className="p-3 rounded-lg bg-[#040E12] border border-[#2C6E64]/35 font-mono text-[11px] text-[#E8DCA8] overflow-x-auto">
                    {curlSnippet}
                  </pre>

                  {(sandboxStatus !== null || sandboxError) && (
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <div className="flex items-center gap-2">
                          {sandboxStatus && sandboxStatus < 400 ? (
                            <CheckCircle2 className="w-4 h-4 text-[#4CC9B8]" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-[#FF5C63]" aria-hidden="true" />
                          )}
                          <span>HTTP {sandboxStatus ?? 'ERR'}</span>
                          {sandboxLatencyMs !== null && <span className="opacity-70">· {sandboxLatencyMs} ms</span>}
                        </div>
                        {sandboxResponse && (
                          <button
                            type="button"
                            onClick={() => handleCopy('json', sandboxResponse)}
                            className="underline text-[#E8DCA8] hover:text-white cursor-pointer"
                          >
                            {copiedId === 'json' ? 'Copied JSON' : 'Copy JSON'}
                          </button>
                        )}
                      </div>

                      {sandboxError && (
                        <div className="p-3 rounded bg-[#8A2018]/30 border border-[#E50914]/50 text-xs font-mono text-[#FFCB4D]">
                          {sandboxError}
                        </div>
                      )}

                      {sandboxResponse && (
                        <pre className="p-3 rounded-lg bg-[#040E12] border border-[#2C6E64]/45 font-mono text-[11px] text-[#E9DEC9] max-h-80 overflow-auto">
                          {sandboxResponse}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
