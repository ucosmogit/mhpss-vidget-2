import type { MetricTopography, SemanticGroupId, StatusTier } from './paletteRegistry';

export type MHPSSState = 'asis' | 'tobe';

export type C2ChartVariant =
  | 'bar-gradient'
  | 'horizontal-gap'
  | 'donut-gap'
  | 'stacked-gradient';

export interface C2MiniBarItem {
  labelUK: string;
  labelEN: string;
  value: number;
  displayValue: string;
  secondaryValue?: number;
  tone: 'teal' | 'amber' | 'red' | 'blue';
  isProblemZone?: boolean;
}

export interface C2CardChartSpec {
  variant: C2ChartVariant;
  donutPercent?: number;
  donutCenterLabel?: string;
  captionUK: string;
  captionEN: string;
  legendItems: Array<{
    labelUK: string;
    labelEN: string;
    color: string;
  }>;
  items: C2MiniBarItem[];
}

export interface ChartSeriesMeta {
  key: string;
  labelUK: string;
  labelEN: string;
  color: string;
  unitUK: string;
  unitEN: string;
}

export interface ChartDataPoint {
  period: string;
  [key: string]: string | number;
}

export interface RegistryInputBreakdown {
  code: string;
  labelUK: string;
  labelEN: string;
  exactValue: string;
  unit: string;
  status: 'verified' | 'disputed' | 'assumption';
}

export interface CitationSource {
  titleUK: string;
  titleEN: string;
  locator: string;
  date: string;
  url?: string;
}

export interface BlockData {
  id: string;
  title: string;
  titleUK: string;
  statusTier: StatusTier;
  headlineValue: string;
  headlineUnitUK: string;
  headlineUnitEN: string;
  icon: string;
  semanticGroup: SemanticGroupId;
  isAlertNumber?: boolean;
  descriptionAsIs: string;
  descriptionAsIsUK: string;
  descriptionToBe: string;
  descriptionToBeUK: string;
  footnoteUK: string;
  footnoteEN: string;
  topography: MetricTopography;
  c2Chart: C2CardChartSpec;
  registryCodes: string[];
  formula: string;
  unverifiedImpactPct: number;
  inputsBreakdown: RegistryInputBreakdown[];
  citations: CitationSource[];
  conflictIds?: string[];
  nonAdditiveWarningUK?: string;
  nonAdditiveWarningEN?: string;
  chartConfig: {
    actionTitleUK: string;
    actionTitleEN: string;
    meaningUK: string;
    meaningEN: string;
    unitLabelUK: string;
    unitLabelEN: string;
    series: ChartSeriesMeta[];
    data: ChartDataPoint[];
  };
  benchmarkNote: {
    worldBankStandardUK: string;
    worldBankStandardEN: string;
    mckinseyStandardUK: string;
    mckinseyStandardEN: string;
  };
}

/**
 * Verified + Explicitly Tagged Assumption Unit Economics Data (As-Is vs To-Be)
 * Displayed alongside the Two-Data-Lake Bridge ВКЛ / ВИКЛ toggle.
 */
export const UNIT_ECONOMICS_PROFILE = {
  perPerson: {
    healPbcRateUsd: 50, // R-251 verified ($50/person)
    inactionDisabilityRiskUsdYr: 2965, // R-079 assumption ($1,965 PFU + $1,000 NHSU)
    preservedGdpUsdYr: 5849.7, // R-086 assumption ($6,882 * 0.85)
  },
  perSession: {
    asIsCmhcServicesPerPatient: 2.4219, // R-199 verified (285,790 / 118,000)
    asIsImpliedCostPerRecordUsd: 20.64, // R-251 ($50) / R-199 (2.4219)
    toBeGoldenWindowSessions: 5, // R-008 assumption (5 sessions/person)
    toBeTargetCostPerSessionUsd: 10.0, // R-251 ($50) / R-008 (5 sessions)
    specialistAntiBurnoutCapMonth: 90, // R-033 assumption (90 sessions/month)
    manualVerificationCostEurMo: 3478.74, // R-262 verified Deloitte (€99,144 / 28.5 mo)
  },
};

/**
 * Explicitly Marked Assumption Parameters for 2026-2030 Forecast Calculator
 * Zero unverified values enter verified 2024-2026 totals.
 */
export const FORECAST_MODEL_PARAMS = {
  cohort2030ModSevere: 3094000, // R-232 assumption (9.1% * 34M IMF 2030 R-231; conflict К-22 vs 3.9M)
  gdp2025NominalUsdB: 214.23, // World Bank WDI 2025 verified
  gdp2024NominalUsdB: 190.83, // World Bank WDI 2024 verified
  eu28BenchmarkPctGdp: 4.1, // R-075 verified OECD EU-28
  chisholmRoiLow: 3.8, // R-088 (Lancet 2016, К-11)
  chisholmRoiHigh: 4.0, // R-089 (BJPsych Open 2025, К-11)
};

export const blocksData: BlockData[] = [
  {
    id: 'clinical-ecoz',
    title: 'How care is shifting from hospitals to local communities',
    titleUK: 'Як допомога переходить із лікарень у громади',
    statusTier: 'good',
    headlineValue: '263,392',
    headlineUnitUK: 'послуг у громадах за 8 міс. 2026',
    headlineUnitEN: 'community services in 8M 2026',
    icon: 'Stethoscope',
    semanticGroup: 'providers',
    descriptionAsIs:
      'Community mental health centers reached 92.16% of last year’s entire volume in just 8 months, moving care closer to home.',
    descriptionAsIsUK:
      'За 8 місяців 2026 року центри ментального здоров’я та мобільні команди виконали вже 92% обсягу всього попереднього року.',
    descriptionToBe:
      'Digital rails link 152 community centers and 412 mobile teams directly with humanitarian responders without duplicate visits.',
    descriptionToBeUK:
      'Цифровий міст об’єднує 152 центри в громадах та 412 мобільних команд із міжнародними партнерами без подвійного обліку.',
    footnoteUK: 'R-163 / R-160 = 92.16% · Дашборд НСЗУ (01.09.2026), табл. пакетів · Невідтв. = 0%',
    footnoteEN: 'R-163 / R-160 = 92.16% · NHSU Dashboard (01 Sep 2026) · Unverified = 0%',
    topography: {
      weight: 5,
      direction: 'up',
      evaluation: 'good',
      deltaLabelUK: '92.2% плану за 8 міс.',
      deltaLabelEN: '92.2% of FY in 8M',
      weightLabelUK: 'сильне зростання',
      weightLabelEN: 'strong shift',
    },
    c2Chart: {
      variant: 'bar-gradient',
      captionUK: 'Центри в громадах швидко наздоганяють і заміщують стаціонари',
      captionEN: 'Community centers are rapidly catching up and replacing inpatient stays',
      legendItems: [
        { labelUK: 'Центри МЗ у громадах', labelEN: 'Community CMHC', color: '#4CC9B8' },
        { labelUK: 'Психіатричні стаціонари', labelEN: 'Inpatient Care', color: '#E67E22' },
      ],
      items: [
        { labelUK: '2024', labelEN: '2024', value: 37030, secondaryValue: 287972, displayValue: '37K', tone: 'amber', isProblemZone: true },
        { labelUK: '2025', labelEN: '2025', value: 285790, secondaryValue: 314667, displayValue: '286K', tone: 'teal' },
        { labelUK: '8м 2026', labelEN: '8M 26', value: 263392, secondaryValue: 205458, displayValue: '263K', tone: 'teal' },
      ],
    },
    registryCodes: ['R-160', 'R-161', 'R-162', 'R-163', 'R-164', 'R-165', 'R-167', 'R-168', 'R-169', 'R-196', 'R-197', 'R-198', 'R-252'],
    formula: 'R-163 (263,392) ÷ R-160 (285,790) × 100 = 92.1628%; 2025 Сума = R-160+R-161+R-162 = 854,004',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-160', labelUK: 'ЦМЗ + мобільні команди (2025)', labelEN: 'CMHC + mobile teams (2025)', exactValue: '285,790', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-163', labelUK: 'ЦМЗ + мобільні команди (8м 2026)', labelEN: 'CMHC + mobile teams (8M 2026)', exactValue: '263,392', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-161', labelUK: 'Стаціонарна психіатрія (2025)', labelEN: 'Inpatient psychiatry (2025)', exactValue: '314,667', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-164', labelUK: 'Стаціонарна психіатрія (8м 2026)', labelEN: 'Inpatient psychiatry (8M 2026)', exactValue: '205,458', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-162', labelUK: 'Замісна терапія ЗПТ (2025)', labelEN: 'OST package (2025)', exactValue: '253,547', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-165', labelUK: 'Замісна терапія ЗПТ (8м 2026)', labelEN: 'OST package (8M 2026)', exactValue: '159,711', unit: 'записів ЕСОЗ', status: 'verified' },
      { code: 'R-252', labelUK: 'Мобільні команди (травень 2026)', labelEN: 'Deployed mobile teams (May 2026)', exactValue: '412', unit: 'команд (ціль 75)', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'Дашборд НСЗУ «Статистика наданих послуг за договорами із НСЗУ»',
        titleEN: 'NHSU Dashboard: Services Delivered under NHSU Contracts',
        locator: 'Сторінка «Аналітика», діаграма «Розподіл наданих послуг за пакетом послуг»',
        date: '01.09.2026',
        url: 'https://nszu.gov.ua/dashboards/statistika-nadanix-poslug-za-dogovorami-iz-nszu-pr',
      },
      {
        titleUK: 'МОЗ України: Розбудова системи підтримки ПЗ — підсумки 2025 року',
        titleEN: 'MoH Ukraine: Mental Health System Results 2025',
        locator: 'Розділи: ПМД (260K+), ЦМЗ (118K+ / 152 центри), Стаціонар (~192K / 136 закл.)',
        date: '05.01.2026',
        url: 'https://www.kmu.gov.ua/news/rozbudova-systemy-pidtrymky-psykhichnoho-zdorovia-v-ukraini-pidsumky-2025-roku',
      },
    ],
    conflictIds: ['К-14'],
    nonAdditiveWarningUK:
      'Заборонено додавати пацієнтів ПМД (260K+, R-196), ЦМЗ (118K+, R-197) та стаціонару (~192K, R-198) або ототожнювати записи ЕСОЗ із сесіями чи унікальними пацієнтами.',
    nonAdditiveWarningEN:
      'Do NOT sum PHC (260K+), CMHC (118K+), and Inpatient (~192K) patient counts across tiers, and do NOT equate eHealth records with sessions.',
    chartConfig: {
      actionTitleUK: 'Амбулаторні ЦМЗ за 8 міс. 2026 сягнули 92.16% обсягу всього 2025 року',
      actionTitleEN: 'Outpatient CMHCs in 8M 2026 reached 92.16% of their entire 2025 service volume',
      meaningUK:
        'Кожен стовпець відображає фактичну кількість записів ЕСОЗ про надані спеціалізовані послуги за періодами 2024, 2025 та 8 міс. 2026.',
      meaningEN:
        'Each bar shows actual NHSU eHealth service records across 2024, 2025, and 8M 2026.',
      unitLabelUK: 'записів ЕСОЗ',
      unitLabelEN: 'eHealth records',
      series: [
        { key: 'cmhc', labelUK: 'ЦМЗ + мобільні команди', labelEN: 'CMHC + Mobile Teams', color: '#2C6E64', unitUK: 'записів', unitEN: 'records' },
        { key: 'inpatient', labelUK: 'Стаціонарна психіатрія', labelEN: 'Inpatient Psychiatry', color: '#D35F1E', unitUK: 'записів', unitEN: 'records' },
        { key: 'ost', labelUK: 'Замісна терапія (ЗПТ)', labelEN: 'OST Therapy', color: '#1C6E86', unitUK: 'записів', unitEN: 'records' },
      ],
      data: [
        { period: '2024 (повн.)', cmhc: 37030, inpatient: 287972, ost: 243629 },
        { period: '2025 (повн.)', cmhc: 285790, inpatient: 314667, ost: 253547 },
        { period: '8м 2026', cmhc: 263392, inpatient: 205458, ost: 159711 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Відповідає HEAL ISR Seq. 8: чітке розмежування осіб за PBC 1.1 та транзакційних записів ЕСОЗ.',
      worldBankStandardEN: 'Aligned with HEAL ISR Seq. 8: strictly separates PBC 1.1 unique beneficiaries from eHealth service records.',
      mckinseyStandardUK: 'Застосовано принцип McKinsey: заголовок-висновок + прямі категорії без інтерпольованих рядів.',
      mckinseyStandardEN: 'Applies McKinsey visual standard: action title + factual period comparisons without interpolated series.',
    },
  },
  {
    id: 'provider-network',
    title: 'Why private and community psychologists stay outside contracts',
    titleUK: 'Хто має контракти та чому приватні психологи поза системою',
    statusTier: 'bad',
    isAlertNumber: true,
    headlineValue: '54.93%',
    headlineUnitUK: 'лікарень тримають і амбулаторний пакет',
    headlineUnitEN: 'hospitals also hold outpatient package',
    icon: 'Network',
    semanticGroup: 'operational',
    descriptionAsIs:
      'Individual psychologists hold 0 active NHSU contracts and private companies make up only 1.83%, leaving capacity fragmented.',
    descriptionAsIsUK:
      'Понад половина лікарень суміщає стаціонар з амбулаторією, приватні центри складають лише 1.83%, а ФОП-психологи мають 0 контрактів.',
    descriptionToBe:
      'Stepped-care routing unlocks accredited private providers and Community Care workers under corporate EAP and donor grants.',
    descriptionToBeUK:
      'Ступенева модель («Community Care» + EAP) підключає акредитованих приватних і неклінічних фахівців до прозорого фінансування.',
    footnoteUK: 'R-045 = 78/142 (54.93%) · Пакет 51 = 0 (R-022/059) · НСЗУ pmg_contracts_info.csv · Невідтв. = 0%',
    footnoteEN: 'R-045 = 78/142 (54.93%) · Pkg 51 = 0 (R-022/059) · NHSU Contracts · Unverified = 0%',
    topography: {
      weight: 5,
      direction: 'flat',
      evaluation: 'bad',
      deltaLabelUK: '0 контрактів ФОП · 1.8% приватні',
      deltaLabelEN: '0 solo contracts · 1.8% private',
      weightLabelUK: 'доступ заблоковано',
      weightLabelEN: 'private pool locked out',
    },
    c2Chart: {
      variant: 'horizontal-gap',
      captionUK: 'Ринок майже повністю замкнений у комунальних закладах без ФОП',
      captionEN: 'Contracted supply stays locked in public institutions with zero solo practitioners',
      legendItems: [
        { labelUK: 'Держ/комун. заклади', labelEN: 'Public Entities', color: '#4CC9B8' },
        { labelUK: 'Вузьке місце (приватні / ФОП)', labelEN: 'Market Bottleneck', color: '#E04832' },
      ],
      items: [
        { labelUK: 'Усі заклади контуру', labelEN: 'Total entities', value: 382, displayValue: '382', tone: 'teal' },
        { labelUK: 'Амбулаторні центри', labelEN: 'Outpatient CMHC', value: 196, displayValue: '196', tone: 'teal' },
        { labelUK: 'Приватні юрособи', labelEN: 'Private clinics', value: 7, displayValue: '7 (1.8%)', tone: 'red', isProblemZone: true },
        { labelUK: 'Індивід. психологи (П.51)', labelEN: 'Solo therapists', value: 0, displayValue: '0', tone: 'red', isProblemZone: true },
      ],
    },
    registryCodes: ['R-040', 'R-041', 'R-042', 'R-043', 'R-044', 'R-045', 'R-046', 'R-047', 'R-048', 'R-049', 'R-052', 'R-053', 'R-059'],
    formula: 'R-045 = R-044 (78) ÷ R-042 (142) × 100 = 54.9296%; R-049 = 7 ÷ 382 × 100 = 1.8325%; Пакет 51 = 0',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-040', labelUK: 'Юросіб у психконтурі (п.19 ∪ п.22 ∪ п.72)', labelEN: 'Legal entities in MH perimeter', exactValue: '382', unit: 'юросіб', status: 'verified' },
      { code: 'R-041', labelUK: 'Тримачі пакета 72 (ЦМЗ)', labelEN: 'Holders of Package 72 (CMHC)', exactValue: '196', unit: 'юросіб', status: 'verified' },
      { code: 'R-042', labelUK: 'Тримачі пакета 19 (Стаціонар)', labelEN: 'Holders of Package 19 (Inpatient)', exactValue: '142', unit: 'юросіб', status: 'verified' },
      { code: 'R-043', labelUK: 'Тримачі пакета 22 (ЗПТ)', labelEN: 'Holders of Package 22 (OST)', exactValue: '209', unit: 'юросіб', status: 'verified' },
      { code: 'R-044', labelUK: 'Суміщають п.19 + п.72', labelEN: 'Overlap Pkg 19 + Pkg 72', exactValue: '78', unit: 'юросіб (54.93%)', status: 'verified' },
      { code: 'R-046', labelUK: 'ЦМЗ без стаціонара (п.72 без п.19)', labelEN: 'CMHC without inpatient (Pkg 72 only)', exactValue: '118', unit: 'юросіб (60.20%)', status: 'verified' },
      { code: 'R-048', labelUK: 'Приватні юрособи (без ФОП)', labelEN: 'Private entities (excl. FOP)', exactValue: '7', unit: 'юросіб (1.83%)', status: 'verified' },
      { code: 'R-059', labelUK: 'Чинні договори за Пакетом 51', labelEN: 'Active Package 51 contracts', exactValue: '0', unit: 'юросіб', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'НСЗУ Відкриті дані (data.gov.ua): Реєстр договорів ПМГ',
        titleEN: 'NHSU Open Data (data.gov.ua): PMG Contracts Registry',
        locator: 'pmg_contracts_info.csv (17,407 рядків) × legal_entity.csv (4,217 записів)',
        date: '21.09.2026',
      },
      {
        titleUK: 'НСЗУ Набір a9287df0: Звіти ФОП надавачів за 1-ше півріччя 2026',
        titleEN: 'NHSU Financial Reports Dataset a9287df0 (H1 2026)',
        locator: 'fop_6M_2026.csv — підтверджено 103 багатопрофільні тримачі п.72 (R-052)',
        date: '1П 2026',
      },
    ],
    nonAdditiveWarningUK: 'Пакети п.19, п.22 і п.72 перетинаються на рівні юросіб (сума > 382); використовуйте 382 (R-040) як єдиний знаменник контуру.',
    nonAdditiveWarningEN: 'Packages 19, 22, and 72 overlap at entity level (sum > 382); always use 382 (R-040) as perimeter denominator.',
    chartConfig: {
      actionTitleUK: 'Понад половина стаціонарів (54.93%) утримують п.72 ЦМЗ, тоді як приватний сектор = 1.83%',
      actionTitleEN: '54.93% of psychiatric hospitals hold Pkg 72 CMHC contracts while private entities represent 1.83%',
      meaningUK:
        'Графік порівнює реальну кількість законтрактованих юросіб за кожним пакетом НСЗУ. Показник «Пакет 51 = 0» документально спростовує завищені оцінки R-104 / R-132.',
      meaningEN:
        'Compares actual contracted legal entities across NHSU packages. Package 51 = 0 disproves unverified solo-practitioner claims.',
      unitLabelUK: 'юросіб',
      unitLabelEN: 'legal entities',
      series: [
        { key: 'entities', labelUK: 'Кількість юросіб НСЗУ (21.09.2026)', labelEN: 'NHSU Legal Entities (21 Sep 2026)', color: '#1C6E86', unitUK: 'юросіб', unitEN: 'entities' },
      ],
      data: [
        { period: 'Контур п.19∪22∪72', entities: 382 },
        { period: 'п.22 (ЗПТ)', entities: 209 },
        { period: 'п.72 (ЦМЗ)', entities: 196 },
        { period: 'п.19 (Стаціонар)', entities: 142 },
        { period: 'Лише п.72 (без п.19)', entities: 118 },
        { period: 'Перетин п.19+п.72', entities: 78 },
        { period: 'Приватні контуру', entities: 7 },
        { period: 'Пакет 51 (ФОП/ЮО)', entities: 0 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Аудитована дедуплікація юросіб (382) без подвійного рахунку між пакетами.',
      worldBankStandardEN: 'Audited entity deduplication (382) preventing cross-package double counting.',
      mckinseyStandardUK: 'Структурна декомпозиція ринку надавачів за формою власності та перетином контрактів.',
      mckinseyStandardEN: 'Market structure decomposition by ownership and contract overlap.',
    },
  },
  {
    id: 'workforce-positions',
    title: 'How many mental health specialists actually work in the system',
    titleUK: 'Скільки вузьких фахівців є в системі насправді',
    statusTier: 'attention',
    headlineValue: '5,519',
    headlineUnitUK: 'профільних посад (лише 1 090 клін. психологів)',
    headlineUnitEN: 'MH positions (only 1,090 clinical psychologists)',
    icon: 'Users',
    semanticGroup: 'analytical',
    descriptionAsIs:
      'Nearly 72% of roles on the MH dashboard are GPs or internists—meaning manual administration cannot scale to millions of visits.',
    descriptionAsIsUK:
      '71.55% лікарів у контурі — це сімейні лікарі та терапевти, тоді як клінічних психологів лише 1 090 посад на всю країну.',
    descriptionToBe:
      'Automated coordination frees clinicians from manual paperwork and routes mild cases to stepped Community Care specialists.',
    descriptionToBeUK:
      'Автоматизація звітності знімає рутинне навантаження з вузьких фахівців і розподіляє легкі звернення на ступеневу допомогу.',
    footnoteUK: 'R-186 (5 519) + R-187 (13 883) = R-188 (19 402) · Дашборд НСЗУ 23.09.2026 · Невідтв. = 0%',
    footnoteEN: 'R-186 (5,519) + R-187 (13,883) = R-188 (19,402) · NHSU Dashboard 23 Sep 2026 · Unverified = 0%',
    topography: {
      weight: 3,
      direction: 'flat',
      evaluation: 'attention',
      deltaLabelUK: 'лише 28.4% вузький профіль',
      deltaLabelEN: 'only 28.4% specialists',
      weightLabelUK: 'потребує розвантаження',
      weightLabelEN: 'needs workload balance',
    },
    c2Chart: {
      variant: 'donut-gap',
      donutPercent: 72,
      donutCenterLabel: '72%',
      captionUK: '71.55% посад — лікарі загального профілю, і тільки 28.45% — вузькі МЗ-фахівці',
      captionEN: '71.55% are general practitioners; only 28.45% hold dedicated mental health roles',
      legendItems: [
        { labelUK: 'Сімейні / терапевти (13 883)', labelEN: 'Generalist GPs (13,883)', color: '#FAB007' },
        { labelUK: 'Профіль МЗ (5 519)', labelEN: 'MH Specialists (5,519)', color: '#4CC9B8' },
      ],
      items: [
        { labelUK: 'Загальний профіль', labelEN: 'Generalist roles', value: 13883, displayValue: '71.55%', tone: 'amber', isProblemZone: true },
        { labelUK: 'Вузький МЗ профіль', labelEN: 'MH specialist roles', value: 5519, displayValue: '28.45%', tone: 'teal' },
      ],
    },
    registryCodes: ['R-170', 'R-171', 'R-172', 'R-173', 'R-174', 'R-175', 'R-176', 'R-177', 'R-178', 'R-179', 'R-180', 'R-181', 'R-182', 'R-183', 'R-184', 'R-185', 'R-186', 'R-187', 'R-188'],
    formula: 'R-186 (5,519) ÷ R-188 (19,402) × 100 = 28.4455% МЗ-профілю; R-187 (13,883) ÷ 19,402 = 71.5545% загального',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-173..178', labelUK: 'Сімейні, терапевти, педіатри (R-187)', labelEN: 'GP, internists, pediatricians (R-187)', exactValue: '13,883', unit: 'посад (71.55%)', status: 'verified' },
      { code: 'R-174', labelUK: 'Лікар-психіатр (+ 338 дит. + 2 підл.)', labelEN: 'Psychiatrists (+338 child +2 adol.)', exactValue: '3,011', unit: 'посад (2,671+338+2)', status: 'verified' },
      { code: 'R-177', labelUK: 'Клінічний психолог', labelEN: 'Clinical psychologist', exactValue: '1,090', unit: 'посад', status: 'verified' },
      { code: 'R-179', labelUK: 'Лікар-психолог', labelEN: 'Medical psychologist', exactValue: '563', unit: 'посад', status: 'verified' },
      { code: 'R-180+184', labelUK: 'Лікар-нарколог (+ 9 дільничних)', labelEN: 'Narcologists (+9 district)', exactValue: '530', unit: 'посад (521+9)', status: 'verified' },
      { code: 'R-182+183', labelUK: 'Психотерапевти (310 + 15)', labelEN: 'Psychotherapists (310 + 15)', exactValue: '325', unit: 'посад', status: 'verified' },
      { code: 'R-172', labelUK: 'Унікальні фізособи-лікарі (сума посад 19,402)', labelEN: 'Unique doctors (across 19,402 positions)', exactValue: '18,671', unit: 'осіб', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'Дашборд НСЗУ «Надавачі медичної допомоги за напрямом "Психологічна і психіатрична допомога"»',
        titleEN: 'NHSU Dashboard: MH Healthcare Providers & Staff',
        locator: 'Сторінка 2 з 2, діаграма «Розподіл лікарів за посадами», дані станом на 23.09.2026 08:05',
        date: '23.09.2026',
        url: 'https://nszu.gov.ua/dashboards/nadavaci-medicnoyi-dopomogi-za-napriamom-psixologic',
      },
    ],
    nonAdditiveWarningUK: 'Посади (19 402, R-188) більші за унікальних лікарів (18 671, R-172) на 731, оскільки одна особа може займати кілька посад.',
    nonAdditiveWarningEN: 'Positions (19,402) exceed unique doctors (18,671) by 731 due to multiple appointments per person.',
    chartConfig: {
      actionTitleUK: '71.55% посад у напрямі МЗ припадають на ПМД, тоді як клінічних психологів — лише 1 090',
      actionTitleEN: '71.55% of positions in the MH dashboard are generalists; clinical psychologists total only 1,090',
      meaningUK:
        'Показує, чому показник «18.6 тис. лікарів» на першому екрані НСЗУ не можна трактувати як «19 тисяч психотерапевтів»: ядро вузьких МЗ-посад становить 5 519 записів ЕСОЗ (28.45%).',
      meaningEN:
        'Explains why the 18,671 headline figure cannot be read as specialized therapists: true MH specialist positions total 5,519 (28.45%).',
      unitLabelUK: 'посад ЕСОЗ',
      unitLabelEN: 'eHealth positions',
      series: [
        { key: 'positions', labelUK: 'Записи посад ЕСОЗ (23.09.2026)', labelEN: 'eHealth Position Records (23 Sep 2026)', color: '#5C8C72', unitUK: 'посад', unitEN: 'positions' },
      ],
      data: [
        { period: 'Сімейні/Терап./Пед.', positions: 13883 },
        { period: 'Психіатри (усі)', positions: 3011 },
        { period: 'Клін. психологи', positions: 1090 },
        { period: 'Лікарі-психологи', positions: 563 },
        { period: 'Наркологи (усі)', positions: 530 },
        { period: 'Психотерапевти', positions: 325 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Уникає змішування кадрів ПМД та вузькоспеціалізованого психіатричного пулу.',
      worldBankStandardEN: 'Separates generalist primary care staff from specialized MH capacity.',
      mckinseyStandardUK: 'Виявляє вузьке місце капіталу: нестача клінічних психологів (1 090) порівняно із загальним контуром.',
      mckinseyStandardEN: 'Highlights structural capacity bottleneck: only 1,090 clinical psychologist positions.',
    },
  },
  {
    id: 'ecoz-referrals',
    title: 'Do patients with referrals actually reach an external specialist?',
    titleUK: 'Чи доходить пацієнт із направленням до іншого фахівця',
    statusTier: 'bad',
    headlineValue: '96.24%',
    headlineUnitUK: 'закрито всередині того ж закладу',
    headlineUnitEN: 'closed inside the same facility',
    icon: 'GitFork',
    semanticGroup: 'collision',
    isAlertNumber: true,
    descriptionAsIs:
      'Out of 502K mental health referrals, under half were closed—and 96.24% stayed locked inside the issuing facility.',
    descriptionAsIsUK:
      'Із пів мільйона направлень погашено менше половини, з них 96.24% лишилися в тому ж закладі, а майже половина — без профільного пакета.',
    descriptionToBe:
      'The Digital Bridge opens external routing so patients can reach accredited specialists across public, private, and donor networks.',
    descriptionToBeUK:
      'Цифровий міст відкриває прозорий маршрут до будь-якого акредитованого спеціаліста — державного, приватного чи гуманітарного.',
    footnoteUK: 'R-064 = 216 238 / 224 684 (96.24%) · R-068 = 49.09% · ЕСОЗ 1 кв. 2025 · Невідтв. = 0%',
    footnoteEN: 'R-064 = 216,238 / 224,684 (96.24%) · R-068 = 49.09% · eHealth 1Q 2025 · Unverified = 0%',
    topography: {
      weight: 5,
      direction: 'up',
      evaluation: 'bad',
      deltaLabelUK: 'лише 3.8% виходять назовні',
      deltaLabelEN: 'only 3.8% go outside',
      weightLabelUK: 'критичний розрив маршруту',
      weightLabelEN: 'critical routing gap',
    },
    c2Chart: {
      variant: 'donut-gap',
      donutPercent: 96,
      donutCenterLabel: '96%',
      captionUK: '96.24% погашених направлень замкнені всередині (лише 3.76% дійшли до іншого надавача)',
      captionEN: '96.24% of redeemed referrals stay trapped inside (only 3.76% reach an external provider)',
      legendItems: [
        { labelUK: 'Всередині закладу (96.24%)', labelEN: 'Trapped in-house (96.24%)', color: '#E04832' },
        { labelUK: 'До іншого закладу (3.76%)', labelEN: 'External routing (3.76%)', color: '#4CC9B8' },
      ],
      items: [
        { labelUK: 'У тому ж закладі', labelEN: 'In-house closure', value: 216238, displayValue: '96.24%', tone: 'red', isProblemZone: true },
        { labelUK: 'Зовнішні направлення', labelEN: 'External routing', value: 8446, displayValue: '3.76%', tone: 'teal' },
      ],
    },
    registryCodes: ['R-060', 'R-061', 'R-062', 'R-063', 'R-064', 'R-065', 'R-066', 'R-067', 'R-068', 'R-069'],
    formula: 'R-064 = R-063 (216,238) ÷ R-062 (224,684) × 100 = 96.2409%; R-068 = 110,306 ÷ 224,684 × 100 = 49.0938%',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-060', labelUK: 'Усі направлення ЕСОЗ (1 кв. 2025)', labelEN: 'All eHealth referrals (1Q 2025)', exactValue: '55,676,231', unit: 'направлень', status: 'verified' },
      { code: 'R-061', labelUK: 'Створено МЗ-направлень (0.902%)', labelEN: 'MH referrals created (0.902%)', exactValue: '502,340', unit: 'направлень', status: 'verified' },
      { code: 'R-062', labelUK: 'Погашено МЗ-направлень (44.73%)', labelEN: 'MH referrals redeemed (44.73%)', exactValue: '224,684', unit: 'направлень', status: 'verified' },
      { code: 'R-063', labelUK: 'Погашено тією самою юрособою', labelEN: 'Redeemed inside issuing entity', exactValue: '216,238', unit: 'направлень (96.24%)', status: 'verified' },
      { code: 'R-067', labelUK: 'Погашено приймачем без психпакета', labelEN: 'Redeemed without MH package', exactValue: '110,306', unit: 'направлень (49.09%)', status: 'verified' },
      { code: 'R-065', labelUK: 'Погашено приймачем із п.19 (стаціонар)', labelEN: 'Redeemed by Pkg 19 holder', exactValue: '44,659', unit: 'направлень (19.88%)', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'ЕСОЗ Відкриті дані: Деталі створених направлень за 1 кв. 2025 (d2128b01)',
        titleEN: 'eHealth Open Data: Service Request Details 1Q 2025 (d2128b01)',
        locator: 'created_service_request_details_1qrt_2025.csv (перетин із НСЗУ pmg_contracts_info.csv)',
        date: '1 кв. 2025',
      },
    ],
    nonAdditiveWarningUK: '«Погашено без психпакета» (110 306) та «Самопогашення» (216 238) — перехресні зрізи однієї бази 224 684 погашених направлень.',
    nonAdditiveWarningEN: 'Without-MH-package (110,306) and in-house redemption (216,238) are overlapping slices of the 224,684 redeemed base.',
    chartConfig: {
      actionTitleUK: '96.24% погашених МЗ-направлень закриваються всередині закладу-ініціатора',
      actionTitleEN: '96.24% of redeemed MH referrals never leave the issuing legal entity',
      meaningUK:
        'Воронка демонструє відсутність відкритої маршрутизації пацієнта в державному контурі: із 502 340 створених направлень до іншої юрособи потрапляє лише 8 446 (3.76% від погашених).',
      meaningEN:
        'Shows the lack of open patient routing: out of 502,340 MH referrals created in Q1 2025, only 8,446 (3.76% of redeemed) were fulfilled by an external provider.',
      unitLabelUK: 'направлень ЕСОЗ',
      unitLabelEN: 'eHealth referrals',
      series: [
        { key: 'referrals', labelUK: 'Кількість МЗ-направлень (1 кв. 2025)', labelEN: 'MH Referrals Count (1Q 2025)', color: '#C0391A', unitUK: 'направлень', unitEN: 'referrals' },
      ],
      data: [
        { period: 'Створено МЗ', referrals: 502340 },
        { period: 'Погашено всього', referrals: 224684 },
        { period: 'Всередині закладу', referrals: 216238 },
        { period: 'Без психпакета', referrals: 110306 },
        { period: 'Приймач із п.19', referrals: 44659 },
        { period: 'Зовнішні (між закл.)', referrals: 8446 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Повне дотримання ремарки G4: 44.73% — це частка закриття направлень закладом, не клінічне одужання пацієнта.',
      worldBankStandardEN: 'Explicitly clarifies that 44.73% reflects administrative referral closure, not patient clinical completion.',
      mckinseyStandardUK: 'Воронка витоків (leakage funnel) між створенням, погашенням і міжзакладовим переходом.',
      mckinseyStandardEN: 'Clear operational leakage funnel pinpointing where external market routing breaks down.',
    },
  },
  {
    id: 'wb-capital',
    title: 'How much donor funding is already allocated for digitalization and outcomes',
    titleUK: 'Скільки міжнародних ресурсів виділено на цифровізацію і результат',
    statusTier: 'good',
    headlineValue: '$33.90M',
    headlineUnitUK: 'відкритий бюджет на цифровізацію (СБ)',
    headlineUnitEN: 'open digitalization budget (WB)',
    icon: 'Landmark',
    semanticGroup: 'donors',
    descriptionAsIs:
      'International partners have already proved demand for result-based funding, yet $33.90M earmarked for digitalization remains unbridged.',
    descriptionAsIsUK:
      'Світовий банк уже платить за підтверджений результат ($220M виплачено), але вікно $33.90M на цифрові рішення досі лишається відкритим.',
    descriptionToBe:
      'Connecting the Digital Bridge unlocks this $33.90M digitalization window and replaces costly manual audits with live verification.',
    descriptionToBeUK:
      'Підключення Мосту напряму відкриває бюджет $33.90M для цифрових рейок та замінює ручний аудит автоматичною верифікацією.',
    footnoteUK: 'R-249 = $50M − $16.1M = $33.9M · WB Restructuring 05.06.2026 & THRIVE Dec 2025 · P-7: не сумувати',
    footnoteEN: 'R-249 = $50M − $16.1M = $33.9M · WB Restructuring 05 Jun 2026 · P-7: separate tools',
    topography: {
      weight: 5,
      direction: 'down',
      evaluation: 'good',
      deltaLabelUK: 'прямий вхід для рейок',
      deltaLabelEN: 'direct rails entry point',
      weightLabelUK: 'ресурс підтверджено',
      weightLabelEN: 'verified donor capital',
    },
    c2Chart: {
      variant: 'stacked-gradient',
      captionUK: 'Поєднані кошти вже працюють, а в цифровому компоненті відкрито $33.90M (68%)',
      captionEN: 'Mobilized funds are active, while 68% ($33.90M) of the digitalization line remains open',
      legendItems: [
        { labelUK: 'Вже мобілізовано / виплачено', labelEN: 'Mobilized / Disbursed', color: '#1C6E86' },
        { labelUK: 'Відкрите вікно / залишок', labelEN: 'Open Gap / Balance', color: '#FAB007' },
      ],
      items: [
        { labelUK: 'HEAL Усього ($500M)', labelEN: 'HEAL Total', value: 324, secondaryValue: 176, displayValue: '$324M / $176M', tone: 'teal' },
        { labelUK: 'Цифровізація ($50M)', labelEN: 'Digital C4', value: 16.1, secondaryValue: 33.9, displayValue: '$33.9M вікно', tone: 'amber', isProblemZone: true },
        { labelUK: 'THRIVE Старт ($454M)', labelEN: 'THRIVE Init', value: 307.83, secondaryValue: 146.17, displayValue: '$308M вибр.', tone: 'teal' },
      ],
    },
    registryCodes: ['R-201', 'R-202', 'R-203', 'R-220', 'R-221', 'R-224', 'R-225', 'R-236', 'R-237', 'R-238', 'R-240', 'R-247', 'R-248', 'R-249', 'R-250', 'R-260'],
    formula: 'HEAL C4: R-249 = R-221 ($50.0M) - R-248 ($16.1M) = $33.9M; THRIVE: R-240 = R-201 ($454M) - R-236 ($307.83M) = $146.17M',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-220 / R-224 / R-225', labelUK: 'HEAL (P180245): Всього / Мобіл. / Розрив', labelEN: 'HEAL Total / Mobilized / Gap', exactValue: '$500M / $324M / $176M', unit: 'USD', status: 'verified' },
      { code: 'R-221 / R-248 / R-249', labelUK: 'HEAL C4 Цифровізація (05.06.2026)', labelEN: 'HEAL C4 Digitalization (05 Jun 2026)', exactValue: '$50M / $16.1M / $33.9M', unit: 'USD', status: 'verified' },
      { code: 'R-247', labelUK: 'HEAL PBC 1.1 розрив після €28.5M CEB', labelEN: 'HEAL PBC 1.1 post-CEB gap', exactValue: '$0', unit: 'USD', status: 'verified' },
      { code: 'R-250', labelUK: 'HEAL невибрано за 3 інстр. СБ (08.08.2026)', labelEN: 'HEAL undisbursed 3 WB tools', exactValue: '$58.52M', unit: 'USD', status: 'verified' },
      { code: 'R-203 / R-236', labelUK: 'THRIVE (P506083): Пакет / Вибрано', labelEN: 'THRIVE Package / Disbursed', exactValue: '$898M / $307.83M', unit: 'USD', status: 'verified' },
      { code: 'R-260..262', labelUK: 'Deloitte верифікація DLI (28.5 міс.)', labelEN: 'Deloitte DLI verification contract', exactValue: '€99,144 (€3,478.74/міс)', unit: 'EUR', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'World Bank HEAL Ukraine (P180245): Restructuring Paper & ISR Seq. 8',
        titleEN: 'World Bank HEAL Ukraine (P180245): Restructuring Paper & ISR Seq. 8',
        locator: 'Restructuring 05.06.2026 (Табл. 4, п. 17) + ISR Seq. 8 (08.08.2026, с. 11, табл. 7.2)',
        date: '08.08.2026',
        url: 'https://documents.worldbank.org/curated/en/099060526163529702/pdf/P180245-aecac4eb-1e1c-4035-a8ee-f32e810400f5.pdf',
      },
      {
        titleUK: 'World Bank THRIVE (P506083): Restructuring Paper & PADHP00126',
        titleEN: 'World Bank THRIVE (P506083): Restructuring Paper & PADHP00126',
        locator: 'Restructuring Dec 2025 п. 6 + PAD Financing Data + OP00402975',
        date: '12.2025 / 07.2026',
        url: 'https://documents1.worldbank.org/curated/en/099121825164519939/pdf/P506083-8537ac44-a92e-4e41-beed-abbdcfb2613b.pdf',
      },
    ],
    conflictIds: ['К-19', 'К-20 / К-23'],
    nonAdditiveWarningUK:
      'Правило P-7: HEAL (IPF+PBCs) та THRIVE (PforR+DLIs) — різні фінансові інструменти; їхні суми не об’єднуються у єдиний кошик.',
    nonAdditiveWarningEN:
      'Rule P-7: HEAL (IPF+PBCs) and THRIVE (PforR+DLIs) are distinct WB instruments and must never be summed into one verification base.',
    chartConfig: {
      actionTitleUK: 'У HEAL та THRIVE гроші йдуть за результатом ($220M DLI), але цифровізація C4 має розрив $33.9M',
      actionTitleEN: 'WB delivers verified results ($220M DLI), while HEAL Component 4 Digitalization holds a $33.9M gap',
      meaningUK:
        'Графік порівнює затверджені, мобілізовані/вибрані та відкриті (нефінансовані) суми окремо по програмах HEAL і THRIVE у млн USD, не змішуючи інструменти.',
      meaningEN:
        'Compares approved, mobilized/disbursed, and remaining/gap volumes separately for HEAL and THRIVE in $M without commingling instruments.',
      unitLabelUK: 'млн USD',
      unitLabelEN: '$M USD',
      series: [
        { key: 'mobilized', labelUK: 'Мобілізовано / Вибрано ($M)', labelEN: 'Mobilized / Disbursed ($M)', color: '#2C6E64', unitUK: '$M', unitEN: '$M' },
        { key: 'gap', labelUK: 'Розрив / Невибраний залишок ($M)', labelEN: 'Gap / Undisbursed ($M)', color: '#1C6E86', unitUK: '$M', unitEN: '$M' },
      ],
      data: [
        { period: 'HEAL Усього ($500M)', mobilized: 324, gap: 176 },
        { period: 'HEAL C4 Цифра ($50M)', mobilized: 16.1, gap: 33.9 },
        { period: 'THRIVE Початк. ($454M)', mobilized: 307.83, gap: 146.17 },
        { period: 'THRIVE 1-ше АФ ($444M)', mobilized: 0, gap: 444 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Точне розведення IPF/PBC та PforR/DLI із фіксацією реструктуризації 05.06.2026 та контракту Deloitte.',
      worldBankStandardEN: 'Exact separation of IPF/PBC and PforR/DLI instruments including June 2026 restructuring.',
      mckinseyStandardUK: 'Стек-структура (фінансовано vs розрив) висвітлює доступний бюджет $33.9M для цифрової інфраструктури.',
      mckinseyStandardEN: 'Stacked mobilized-vs-gap bars pinpoint the actionable $33.9M C4 entry point.',
    },
  },
  {
    id: 'humanitarian-eu',
    title: 'What humanitarian tracking misses and the EU cost benchmark',
    titleUK: 'Сліпа зона гуманітарного обліку та ціна для економіки (ЄС)',
    statusTier: 'attention',
    headlineValue: '63.15%',
    headlineUnitUK: 'покриття гум. плану (MHPSS окремо не видно)',
    headlineUnitEN: 'HNRP funded (MHPSS untracked separately)',
    icon: 'Globe',
    semanticGroup: 'titleGold',
    descriptionAsIs:
      'Humanitarian tracking does not isolate mental health spending, while EU benchmarks show mental disorders cost 4.1% of GDP annually.',
    descriptionAsIsUK:
      'Міжнародний облік допомоги не виділяє витрати на ментальне здоров’я окремо, хоча в ЄС вони сягають 4.1% ВВП щороку.',
    descriptionToBe:
      'Standardized AAP feedback and session-level tracking eliminate blind spots for donors, clusters, and state planners.',
    descriptionToBeUK:
      'Єдина цифрова атрибуція (AAP + поточна звітність) усуває сліпу зону між гуманітарними кластерами та державним контуром.',
    footnoteUK: 'R-255 = 63.15% (OCHA FTS 1271) · ЗПТ R-191 = 19.57% (К-15) · ЄС-28 = 4.1% ВВП (R-075) · Невідтв. = 0%',
    footnoteEN: 'R-255 = 63.15% (OCHA FTS 1271) · OST R-191 = 19.57% (K-15) · EU-28 = 4.1% GDP (R-075) · Unverified = 0%',
    topography: {
      weight: 4,
      direction: 'down',
      evaluation: 'attention',
      deltaLabelUK: 'MHPSS не виділено в обліку',
      deltaLabelEN: 'MHPSS untracked in FTS',
      weightLabelUK: 'сліпа зона даних',
      weightLabelEN: 'reporting blind spot',
    },
    c2Chart: {
      variant: 'horizontal-gap',
      captionUK: 'Розподіл гуманітарного плану 2025 ($M) та сліпа зона без рядка ментального здоров’я',
      captionEN: '2025 humanitarian plan flows ($M) alongside the missing mental health budget line',
      legendItems: [
        { labelUK: 'Профінансовано', labelEN: 'Funded', color: '#4CC9B8' },
        { labelUK: 'Дефіцит / Не виділено', labelEN: 'Gap / Untracked', color: '#FAB007' },
      ],
      items: [
        { labelUK: 'Профінансовано план', labelEN: 'Funded HNRP', value: 1663, displayValue: '$1.66B', tone: 'teal' },
        { labelUK: 'Недофінансовано', labelEN: 'Unfunded gap', value: 970, displayValue: '$0.97B', tone: 'amber', isProblemZone: true },
        { labelUK: 'Кластер захисту', labelEN: 'Protection', value: 404, displayValue: '$404M', tone: 'blue' },
        { labelUK: 'Окремий рядок MHPSS', labelEN: 'MHPSS line', value: 0, displayValue: 'Не видно', tone: 'red', isProblemZone: true },
      ],
    },
    registryCodes: ['R-253', 'R-254', 'R-255', 'R-256', 'R-257', 'R-189', 'R-190', 'R-191', 'R-192', 'R-193', 'R-194', 'R-195', 'R-075', 'R-227', 'R-228', 'R-229', 'R-230'],
    formula: 'HNRP: R-254 ($1,663,063,744) ÷ R-253 ($2,633,534,010) = 63.1495%; ЗПТ: 39,279 ÷ 200,661 = 19.5748%; ЄС-28: 1.3+1.2+1.6 = 4.1% ВВП',
    unverifiedImpactPct: 0,
    inputsBreakdown: [
      { code: 'R-253 / R-254', labelUK: 'OCHA HNRP 2025: Вимога / Профінансовано', labelEN: 'OCHA HNRP 2025: Req / Funded', exactValue: '$2,633.53M / $1,663.06M', unit: 'USD (63.15%)', status: 'verified' },
      { code: 'R-256', labelUK: 'HNRP Кластер Health (увесь, не MHPSS)', labelEN: 'HNRP Health Cluster (total, not MHPSS)', exactValue: '$138,383,033', unit: 'USD', status: 'verified' },
      { code: 'R-257', labelUK: 'HNRP Кластер Protection (включно з AoR)', labelEN: 'HNRP Protection Cluster (incl. AoRs)', exactValue: '$404,286,118', unit: 'USD', status: 'verified' },
      { code: 'R-190 / R-189', labelUK: 'ЗПТ пацієнти (01.04.2026) / Оцінка ЛВІН', labelEN: 'OST patients / Estimated PWID', exactValue: '39,279 / 200,661', unit: 'осіб (19.57%, К-15)', status: 'verified' },
      { code: 'R-075', labelUK: 'Бенчмарк ЄС-28 OECD (1.3+1.2+1.6% ВВП)', labelEN: 'OECD EU-28 MH cost share', exactValue: '4.1%', unit: '% ВВП/рік', status: 'verified' },
      { code: 'R-227', labelUK: 'Конфліктна поширеність (Charlson Lancet 2019)', labelEN: 'Conflict MH prevalence (Lancet 2019)', exactValue: '22.1%', unit: 'частка (13%+4%+5.1%)', status: 'verified' },
    ],
    citations: [
      {
        titleUK: 'OCHA FTS: Ukraine HNRP 2025 (План 1271)',
        titleEN: 'OCHA FTS: Ukraine HNRP 2025 (Plan 1271)',
        locator: 'Totals & Cluster Summary API (MHPSS підсектор окремо не виділяється)',
        date: '26.09.2026',
        url: 'https://fts.unocha.org/plans/1271/summary',
      },
      {
        titleUK: 'ЦГЗ МОЗ України: Статистика ЗПТ · OECD Health at a Glance 2018 · Lancet 2019',
        titleEN: 'PHC MoH Ukraine OST Statistics · OECD Health at a Glance 2018 · Lancet 2019',
        locator: 'ЦГЗ абз. 2–4; OECD Ch. 1; Charlson et al. Lancet 2019; 394:240–248',
        date: '2018–2026',
        url: 'https://www.oecd.org/en/publications/health-at-a-glance-europe-2018_health_glance_eur-2018-en.html',
      },
    ],
    conflictIds: ['К-15', 'К-16', 'К-24'],
    nonAdditiveWarningUK:
      'OCHA FTS НЕ виділяє MHPSS окремо від Health ($138.38M) та Protection ($404.29M). Спростовану оцінку R-072 (К-16, RDNA3 с. 112) виключено.',
    nonAdditiveWarningEN:
      'OCHA FTS does not break out MHPSS from Health ($138.38M) or Protection ($404.29M). Disproved R-072 attribution (K-16, RDNA3 p. 112) is excluded.',
    chartConfig: {
      actionTitleUK: 'Кластери HNRP 2025 не виділяють MHPSS, а витрати ЄС-28 показують 4.1% ВВП (де 1.6% — ринок праці)',
      actionTitleEN: 'HNRP 2025 lacks MHPSS sub-tracking; EU-28 benchmark shows 4.1% GDP cost led by labor productivity (1.6%)',
      meaningUK:
        'Графік порівнює підтверджені обсяги ключових кластерів OCHA HNRP 2025 ($M) із загальним нефінансованим розривом ($970.47M = $2,633.53M − $1,663.06M), демонструючи масштаб сліпої зони без окремого рядка MHPSS.',
      meaningEN:
        'Compares verified OCHA HNRP 2025 funded clusters ($M) against the $970.47M overall unfunded gap, highlighting the absence of dedicated MHPSS sub-sector tracking.',
      unitLabelUK: 'млн USD',
      unitLabelEN: '$M USD',
      series: [
        { key: 'amount', labelUK: 'Обсяг OCHA HNRP 2025 ($M)', labelEN: 'OCHA HNRP 2025 Volume ($M)', color: '#8B7332', unitUK: '$M', unitEN: '$M' },
      ],
      data: [
        { period: 'Профінансовано всього', amount: 1663.06 },
        { period: 'Нефінансов. розрив HNRP', amount: 970.47 },
        { period: 'Кластер Protection (увесь)', amount: 404.29 },
        { period: 'Кластер Health (увесь)', amount: 138.38 },
        { period: 'MHPSS у FTS (Not Found)', amount: 0 },
      ],
    },
    benchmarkNote: {
      worldBankStandardUK: 'Явне маркування n/a (MHPSS NOT FOUND) замість непідтвердженої екстраполяції.',
      worldBankStandardEN: 'Explicitly marks MHPSS sub-sector as untracked instead of fabricating splits.',
      mckinseyStandardUK: 'Розклад витрат ЄС-28 (R-193..195) показує, що найбільша частка макроефекту (1.6% з 4.1% ВВП) лежить на ринку праці.',
      mckinseyStandardEN: 'EU-28 decomposition demonstrates that 1.6% of 4.1% GDP burden sits in labor productivity.',
    },
  },
];
