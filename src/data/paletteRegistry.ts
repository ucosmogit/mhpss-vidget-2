import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Landmark,
  Network,
  Flame,
  Award,
  Compass,
  HeartHandshake,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';

export type SemanticGroupId =
  | 'donors'
  | 'providers'
  | 'operational'
  | 'collision'
  | 'titleGold'
  | 'worldGold'
  | 'lightCare'
  | 'analytical';

export type StatusTier = 'good' | 'attention' | 'bad';

export interface StatusTierMeta {
  id: StatusTier;
  labelUK: string;
  labelEN: string;
  icon: LucideIcon;
  lightText: string;
  darkText: string;
  lightBarHex: string;
  darkBarHex: string;
  lightBg: string;
  darkBg: string;
  lightBorder: string;
  darkBorder: string;
}

/**
 * Strictly 3 Top-Surface Status States (OUT-6: color + icon + text label):
 * Добре (Teal) / Увага (Amber-Gold) / Погано (Red)
 */
export const statusTierPalette: Record<StatusTier, StatusTierMeta> = {
  good: {
    id: 'good',
    labelUK: 'Добре',
    labelEN: 'Good',
    icon: CheckCircle2,
    lightText: '#1C5A52',
    darkText: '#4CC9B8',
    lightBarHex: '#1C5A52',
    darkBarHex: '#4CC9B8',
    lightBg: 'rgba(28, 90, 82, 0.08)',
    darkBg: 'rgba(76, 201, 184, 0.12)',
    lightBorder: 'rgba(28, 90, 82, 0.25)',
    darkBorder: 'rgba(76, 201, 184, 0.32)',
  },
  attention: {
    id: 'attention',
    labelUK: 'Увага',
    labelEN: 'Attention',
    icon: AlertCircle,
    lightText: '#9B6E0A',
    darkText: '#FAB007',
    lightBarHex: '#C8901A',
    darkBarHex: '#FAB007',
    lightBg: 'rgba(200, 144, 26, 0.10)',
    darkBg: 'rgba(250, 176, 7, 0.13)',
    lightBorder: 'rgba(200, 144, 26, 0.30)',
    darkBorder: 'rgba(250, 176, 7, 0.35)',
  },
  bad: {
    id: 'bad',
    labelUK: 'Погано',
    labelEN: 'Critical',
    icon: AlertTriangle,
    lightText: '#C0391A',
    darkText: '#FF5C63',
    lightBarHex: '#C0391A',
    darkBarHex: '#FF5C63',
    lightBg: 'rgba(192, 57, 26, 0.09)',
    darkBg: 'rgba(255, 92, 99, 0.13)',
    lightBorder: 'rgba(192, 57, 26, 0.30)',
    darkBorder: 'rgba(255, 92, 99, 0.35)',
  },
};

export interface SemanticGroupMeta {
  id: SemanticGroupId;
  labelUK: string;
  labelEN: string;
  roleUK: string;
  roleEN: string;
  icon: LucideIcon;
  accentHex: string;
  barHex: string;
  textColorClass: string;
}

/**
 * Retained for Drill-Down audit attribution while L1/L2 top surface uses strictly 3 Status States.
 */
export const semanticPalette: Record<SemanticGroupId, SemanticGroupMeta> = {
  donors: {
    id: 'donors',
    labelUK: 'Міжнародне фінансування',
    labelEN: 'International Financing',
    roleUK: 'фінансування · донори',
    roleEN: 'financing · donors',
    icon: Landmark,
    accentHex: '#1C6E86',
    barHex: '#1C6E86',
    textColorClass: 'text-[#0E4D63] dark:text-[#58B7D4] high-contrast:text-[#072B3A]',
  },
  providers: {
    id: 'providers',
    labelUK: 'Доступність допомоги',
    labelEN: 'Care Capacity',
    roleUK: 'спроможність · сервіси',
    roleEN: 'capacity · providers',
    icon: Network,
    accentHex: '#2C6E64',
    barHex: '#2C6E64',
    textColorClass: 'text-[#1C5A52] dark:text-[#4CC9B8] high-contrast:text-[#0E4D45]',
  },
  operational: {
    id: 'operational',
    labelUK: 'Мережа надавачів',
    labelEN: 'Provider Network',
    roleUK: 'маршрути · контракти',
    roleEN: 'routing · contracts',
    icon: Flame,
    accentHex: '#D35F1E',
    barHex: '#FB9826',
    textColorClass: 'text-[#B5481A] dark:text-[#FB9826] high-contrast:text-[#902602]',
  },
  collision: {
    id: 'collision',
    labelUK: 'Критичний розрив маршруту',
    labelEN: 'Critical Routing Gap',
    roleUK: 'критичний розрив',
    roleEN: 'critical gap',
    icon: AlertTriangle,
    accentHex: '#C0391A',
    barHex: '#E50914',
    textColorClass: 'text-[#B8463C] dark:text-[#FF5C63] high-contrast:text-[#A30710]',
  },
  titleGold: {
    id: 'titleGold',
    labelUK: 'Гуманітарний контур і ЄС',
    labelEN: 'Humanitarian & EU Benchmark',
    roleUK: 'паспорти · джерела',
    roleEN: 'passports · citations',
    icon: ScrollText,
    accentHex: '#C9B36A',
    barHex: '#D8C57E',
    textColorClass: 'text-[#8B7332] dark:text-[#E8DCA8] high-contrast:text-[#6E540C]',
  },
  worldGold: {
    id: 'worldGold',
    labelUK: 'Якір результату',
    labelEN: 'Outcome Anchor',
    roleUK: 'головний важіль',
    roleEN: 'headline anchor',
    icon: Award,
    accentHex: '#FAB007',
    barHex: '#FAB007',
    textColorClass: 'text-[#9B6E0A] dark:text-[#FFCB4D] high-contrast:text-[#6E540C]',
  },
  lightCare: {
    id: 'lightCare',
    labelUK: 'Люди та охоплення',
    labelEN: 'Beneficiary Reach',
    roleUK: 'люди · охоплення',
    roleEN: 'people · care reach',
    icon: HeartHandshake,
    accentHex: '#C9B591',
    barHex: '#D9C9A8',
    textColorClass: 'text-[#6B5B3E] dark:text-[#F2EADB] high-contrast:text-[#0B2422]',
  },
  analytical: {
    id: 'analytical',
    labelUK: 'Кадри системи',
    labelEN: 'System Workforce',
    roleUK: 'фахівці · баланс',
    roleEN: 'specialists · balance',
    icon: Compass,
    accentHex: '#5C8C72',
    barHex: '#A7C4A0',
    textColorClass: 'text-[#1C4A42] dark:text-[#A7C4A0] high-contrast:text-[#1C4A42]',
  },
};

export type TrendDirection = 'up' | 'down' | 'flat';
export type TrendEvaluation = 'good' | 'attention' | 'bad';

export interface MetricTopography {
  weight: 1 | 2 | 3 | 4 | 5;
  direction: TrendDirection;
  evaluation: TrendEvaluation;
  deltaLabelUK: string;
  deltaLabelEN: string;
  weightLabelUK: string;
  weightLabelEN: string;
}

export interface HeroMetricItem {
  id: string;
  blockLinkId: string;
  group: SemanticGroupId;
  value: string;
  unitSuffix?: string;
  titleUK: string;
  titleEN: string;
  plainContextUK: string;
  plainContextEN: string;
  footnoteUK: string;
  footnoteEN: string;
  registryCodes: string[];
  formula: string;
  unverifiedImpactPct: number;
  isAlertNumber?: boolean;
  topography: MetricTopography;
}

/**
 * Bloomberg-style Top KPI Strip: 3 Verified Headline Facts + 1 Key Structural Alert Insight.
 * Top surface uses clean plain language; registry codes live in Drill-Down & Audit Dossier.
 */
export const heroMetrics: HeroMetricItem[] = [
  {
    id: 'heal-pbc-reach',
    blockLinkId: 'wb-capital',
    group: 'providers',
    value: '714,822',
    unitSuffix: ' осіб',
    titleUK: 'Людей уже отримали підтримку (HEAL СБ)',
    titleEN: 'People already reached (WB HEAL)',
    plainContextUK: 'План на 2026 рік перевиконано на 42.96%, попит реальний і зростає.',
    plainContextEN: '2026 target exceeded by 42.96%; verified demand is real and growing.',
    footnoteUK: 'R-208 (24.05.2026) · 714 822 / 500 000 = 142.96% (R-211) · World Bank ISR Seq. 8',
    footnoteEN: 'R-208 (24 May 2026) · 714,822 / 500,000 = 142.96% (R-211) · World Bank ISR Seq. 8',
    registryCodes: ['R-208', 'R-209', 'R-210', 'R-211', 'R-247', 'R-251'],
    formula: 'R-208 (714,822) ÷ R-210 (500,000) = 1.429644 (142.96%); Δ vs R-209 (655,146) = +59,676 (+9.11%)',
    unverifiedImpactPct: 0,
    topography: {
      weight: 5,
      direction: 'up',
      evaluation: 'good',
      deltaLabelUK: '+9.1% за пів року',
      deltaLabelEN: '+9.1% in 6 months',
      weightLabelUK: 'верифіковане охоплення',
      weightLabelEN: 'verified reach',
    },
  },
  {
    id: 'nhsu-ecoz-2025',
    blockLinkId: 'clinical-ecoz',
    group: 'donors',
    value: '854,004',
    unitSuffix: ' послуг',
    titleUK: 'Послуг зафіксовано в державній системі (2025)',
    titleEN: 'Services recorded in state eHealth (2025)',
    plainContextUK: 'За 8 міс. 2026 центри у громадах уже майже зрівнялися з усім 2025 роком.',
    plainContextEN: 'In 8M 2026 community centers already reached 92.16% of full-year 2025.',
    footnoteUK: 'R-160 (285 790) + R-161 (314 667) + R-162 (253 547) · Одиниця: запис ЕСОЗ',
    footnoteEN: 'R-160 (285,790) + R-161 (314,667) + R-162 (253,547) · Unit: eHealth record',
    registryCodes: ['R-160', 'R-161', 'R-162', 'R-163', 'R-164', 'R-165'],
    formula: '285,790 (CMHC+Mob) + 314,667 (Inpatient) + 253,547 (OST) = 854,004 (2025)',
    unverifiedImpactPct: 0,
    topography: {
      weight: 4,
      direction: 'up',
      evaluation: 'good',
      deltaLabelUK: '92.2% плану за 8 міс.',
      deltaLabelEN: '92.2% of FY in 8M',
      weightLabelUK: 'підтверджений обсяг',
      weightLabelEN: 'verified volume',
    },
  },
  {
    id: 'thrive-package',
    blockLinkId: 'wb-capital',
    group: 'worldGold',
    value: '$898.00M',
    titleUK: 'Міжнародний ресурс за результат (THRIVE СБ)',
    titleEN: 'Outcome-based WB financing (THRIVE)',
    plainContextUK: 'Гроші йдуть лише за підтверджені показники ($307.83M уже вибрано).',
    plainContextEN: 'Funding disburses strictly on verified results ($307.83M disbursed).',
    footnoteUK: 'R-203 = R-201 ($454M) + R-202 ($444M) · P-7: окремо від HEAL',
    footnoteEN: 'R-203 = R-201 ($454M) + R-202 ($444M) · P-7: separate from HEAL',
    registryCodes: ['R-201', 'R-202', 'R-203', 'R-236', 'R-237', 'R-238', 'R-240', 'R-260'],
    formula: 'R-203 = R-201 ($454,000,000) + R-202 ($444,000,000) = $898,000,000',
    unverifiedImpactPct: 0,
    topography: {
      weight: 4,
      direction: 'up',
      evaluation: 'attention',
      deltaLabelUK: '67.8% першого траншу',
      deltaLabelEN: '67.8% initial tranche',
      weightLabelUK: 'потребує цифрової верифікації',
      weightLabelEN: 'needs digital verification',
    },
  },
  {
    id: 'ecoz-lockin-alert',
    blockLinkId: 'ecoz-referrals',
    group: 'collision',
    value: '96.24%',
    titleUK: 'Направлень замикаються всередині того ж закладу',
    titleEN: 'Referrals trapped inside the issuing facility',
    plainContextUK: 'Пацієнт майже не виходить до інших фахівців; 0 контрактів із приватними ФОП.',
    plainContextEN: 'Patients rarely reach external specialists; 0 solo practitioner contracts.',
    footnoteUK: 'R-064 = 216 238 / 224 684 · R-068 = 49.09% без психпакета · R-022 = 0 ФОП',
    footnoteEN: 'R-064 = 216,238 / 224,684 · R-068 = 49.09% no MH pkg · R-022 = 0 solo',
    registryCodes: ['R-060', 'R-061', 'R-062', 'R-063', 'R-064', 'R-067', 'R-068', 'R-022'],
    formula: 'R-064 = 216,238 ÷ 224,684 × 100 = 96.2409%',
    unverifiedImpactPct: 0,
    isAlertNumber: true,
    topography: {
      weight: 5,
      direction: 'up',
      evaluation: 'bad',
      deltaLabelUK: 'маршрут заблоковано',
      deltaLabelEN: 'routing bottleneck',
      weightLabelUK: 'критичний розрив',
      weightLabelEN: 'critical bottleneck',
    },
  },
];
