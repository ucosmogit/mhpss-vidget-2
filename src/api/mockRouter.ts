import { createHash } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import {
  AUDIT_METADATA,
  L2_CONTEXT_VERIFIED,
  conflictRegistry,
  excludedLiteralsRegistry,
  verifiedPassports,
} from '../data/verifiedRegistry.ts';

export const mockApiRouter = Router();

const MOCK_ENVELOPE_META = {
  mode: 'MOCKUP_SANDBOX',
  warningUK:
    'Демонстраційне підключення API (Мокап). Дані реєстру — незмінний верифікований знімок; фінансові та клінічні транзакції є симуляцією без реальних списань.',
  warningEN:
    'Mockup API Sandbox connection. Registry figures reflect the immutable verified snapshot; transaction simulations do not execute real financial or clinical writes.',
  registrySnapshotDate: AUDIT_METADATA.registrySnapshotDate,
  unverifiedSumImpactPct: AUDIT_METADATA.unverifiedSumImpactPct,
};

export const EXTERNAL_API_CONNECTORS = [
  {
    id: 'wb-open-data',
    name: 'World Bank Open Data (WDI)',
    tier: 'Tier 0',
    status: 'LIVE',
    endpoint: 'https://api.worldbank.org/v2/country/UKR/indicator/NY.GDP.MKTP.CD',
    auth: 'None (Public)',
    cadence: 'Annual',
    verifiedDataSummary: `GDP 2024 = ${L2_CONTEXT_VERIFIED.gdp2024Usd}; 2025 = ${L2_CONTEXT_VERIFIED.gdp2025Usd}`,
    potentialIfLicensed: 'Already connected for macro baseline L2 context.',
  },
  {
    id: 'ocha-fts',
    name: 'UN OCHA FTS (Ukraine HNRP Plan 1271)',
    tier: 'Tier 0',
    status: 'LIVE',
    endpoint: 'https://api.hpc.tools/v1/public/fts/flow?planId=1271',
    auth: 'None (Public)',
    cadence: 'Daily',
    verifiedDataSummary: 'HNRP 2025 Funded $1,663.06M / $2,633.53M (63.15%, R-255); MHPSS subsector not isolated.',
    potentialIfLicensed: 'Live cluster totals; requires standardized MHPSS tag adoption for subsector breakdown.',
  },
  {
    id: 'ecoz-ehealth',
    name: 'ЕСОЗ / НСЗУ (eHealth Apiary PROD)',
    tier: 'Tier 0–1',
    status: 'RESTRICTED',
    endpoint: 'https://ehealthmisapi1.docs.apiary.io',
    auth: 'OAuth2 + MIS Certificate + DP eHealth Agreement',
    cadence: 'Real-time (Snapshot via NHSU Open Data 01/23.09.2026)',
    verifiedDataSummary: '854,004 specialized records (2025), 502,340 Q1 referrals (96.24% self-redemption, R-064).',
    potentialIfLicensed:
      'Automated per-session encounter verification, cross-entity eReferral routing, and real-time DLI audit logs without manual CSV pulls.',
  },
  {
    id: 'helsi-kyivstar',
    name: 'Helsi / Kyivstar Digital Health',
    tier: 'Tier 1',
    status: 'RESTRICTED',
    endpoint: 'Private Commercial API (NDA Required)',
    auth: 'Commercial Partnership + NDA',
    cadence: 'Real-time',
    verifiedDataSummary: 'No public sandbox API available; excluded from aggregate figures until licensed.',
    potentialIfLicensed: 'Private outpatient scheduling demand, regional wait-time telemetry, and tele-MHPSS routing.',
  },
  {
    id: 'kobo-toolbox',
    name: 'KoBoToolbox (Humanitarian Field Forms)',
    tier: 'Tier 2',
    status: 'TOKEN_REQUIRED',
    endpoint: 'https://kf.kobotoolbox.org/api/v2/assets/',
    auth: 'Instance-Owner API Token (or self-hosted kobo-docker migration)',
    cadence: 'Every 5 min on submission',
    verifiedDataSummary: 'DATA GAP: Access restricted to implementing NGO instance owners.',
    potentialIfLicensed:
      'Harmonized AAP beneficiary feedback records mapped to HL7 FHIR R4 without exposing PII.',
  },
  {
    id: 'activity-info',
    name: 'ActivityInfo (OCHA Cluster 5W)',
    tier: 'Tier 2',
    status: 'UNAVAILABLE',
    endpoint: 'https://www.activityinfo.org/resources/databases',
    auth: 'Cluster Membership Credentials',
    cadence: 'Monthly 5W cycle',
    verifiedDataSummary: 'DATA GAP: API closed outside cluster membership.',
    potentialIfLicensed: 'Elimination of duplicate manual 5W reporting across humanitarian MHPSS actors.',
  },
  {
    id: 'nbu-open-banking',
    name: 'НБУ Open Banking & SEP ISO 20022',
    tier: 'Tier 1',
    status: 'SANDBOX_MOCKUP',
    endpoint: 'https://bank.gov.ua (Regulatory Sandbox)',
    auth: 'OAuth2 / Mutual TLS (PSD2-aligned)',
    cadence: 'Instant (<10s settlement)',
    verifiedDataSummary: 'Operational infrastructure since Jan 2024 (SEP ISO 20022) & Aug 2025 (Open Banking).',
    potentialIfLicensed: 'Automated multi-source waterfall clearing (community + CSR + donor escrow release).',
  },
];

export const OPENAPI_SPEC = {
  openapi: '3.1.0',
  info: {
    title: 'MHPSS Sphere · Digital & Financial Rails API (Mockup + Audit)',
    version: '1.0.0-mockup',
    description:
      'Read-Only verified registry API + Bus 1–2 Mockup Sandbox endpoints + Google Workspace & Cloud SQL Audit endpoints. Built under ANTIHALTURA v3.0 (0.00% unverified aggregate impact).',
  },
  servers: [{ url: '/' }],
  paths: {
    '/api/health': {
      get: {
        summary: 'Service health check',
        responses: { '200': { description: 'OK' } },
      },
    },
    '/api/v1/mock/sources': {
      get: {
        summary: 'External API readiness & Data Gap Advisory registry (Mockup)',
        responses: { '200': { description: 'Connector readiness statuses (LIVE / RESTRICTED / TOKEN_REQUIRED / UNAVAILABLE / SANDBOX_MOCKUP)' } },
      },
    },
    '/api/v1/mock/registry/passports': {
      get: {
        summary: 'Read-only verified registry passports (R-xxx)',
        parameters: [
          { name: 'code', in: 'query', schema: { type: 'string' }, description: 'Optional code filter e.g. R-208' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['verified', 'disputed', 'assumption'] } },
        ],
        responses: { '200': { description: 'Immutable registry passport snapshot with origins, formulas, and G1–G4 gates' } },
      },
    },
    '/api/v1/mock/ecoz/referrals': {
      get: {
        summary: 'Mockup Bus 1 Interoperability snapshot of Q1 2025 eHealth MH referrals',
        responses: { '200': { description: 'Verified eHealth d2128b01 routing telemetry' } },
      },
    },
    '/api/v1/mock/wb/instruments': {
      get: {
        summary: 'Mockup World Bank HEAL (IPF+PBC) & THRIVE (PforR+DLI) separated per Rule P-7',
        responses: { '200': { description: 'Non-commingled World Bank financing telemetry' } },
      },
    },
    '/api/v1/mock/handshake/verify': {
      post: {
        summary: 'Simulate Bus 2 Digital Handshake (AAP clinical scale delta + mockup escrow check)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['providerId', 'beneficiaryToken', 'clinicalScale', 'scorePre', 'scorePost'],
                properties: {
                  providerId: { type: 'string', example: 'FOP-UA-0412' },
                  beneficiaryToken: { type: 'string', example: 'SBT-ANON-8841' },
                  clinicalScale: { type: 'string', enum: ['PHQ-9', 'GAD-7', 'PCL-5'] },
                  scorePre: { type: 'number', example: 18 },
                  scorePost: { type: 'number', example: 11 },
                  sessionMinutes: { type: 'number', example: 60 },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Deterministic mockup handshake receipt (no real funds moved)' } },
      },
    },
    '/api/audit/history': {
      get: {
        summary: 'Fetch authenticated user append-only export history and verification notes (Firebase Bearer token required)',
        responses: { '200': { description: 'Cloud SQL audit history' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/audit/exports': {
      post: {
        summary: 'Record an append-only audit export event (PDF / Drive / Sheets / Local CSV-HTML-JSON)',
        responses: { '201': { description: 'Recorded' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/audit/annotations': {
      post: {
        summary: 'Append a verification note to a registry code R-xxx (Read-Only source remains untouched)',
        responses: { '201': { description: 'Appended' }, '401': { description: 'Unauthorized' } },
      },
    },
  },
};

mockApiRouter.get('/openapi.json', (_req: Request, res: Response) => {
  res.json(OPENAPI_SPEC);
});

mockApiRouter.get('/sources', (_req: Request, res: Response) => {
  res.json({
    meta: MOCK_ENVELOPE_META,
    connectors: EXTERNAL_API_CONNECTORS,
    summary: {
      total: EXTERNAL_API_CONNECTORS.length,
      live: EXTERNAL_API_CONNECTORS.filter((c) => c.status === 'LIVE').length,
      restrictedOrTokenGapped: EXTERNAL_API_CONNECTORS.filter((c) =>
        ['RESTRICTED', 'TOKEN_REQUIRED', 'UNAVAILABLE'].includes(c.status)
      ).length,
      sandboxMockup: EXTERNAL_API_CONNECTORS.filter((c) => c.status === 'SANDBOX_MOCKUP').length,
    },
  });
});

mockApiRouter.get('/registry/passports', (req: Request, res: Response) => {
  const codeQuery = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  const statusQuery = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';

  const filtered = verifiedPassports.filter((item) => {
    if (codeQuery && item.code.toUpperCase() !== codeQuery) return false;
    if (statusQuery && item.status.toLowerCase() !== statusQuery) return false;
    return true;
  });

  res.json({
    meta: MOCK_ENVELOPE_META,
    count: filtered.length,
    passports: filtered,
    conflicts: conflictRegistry,
    excludedCount: excludedLiteralsRegistry.length,
  });
});

mockApiRouter.get('/ecoz/referrals', (_req: Request, res: Response) => {
  res.json({
    meta: MOCK_ENVELOPE_META,
    dataset: 'eHealth d2128b01 × NHSU pmg_contracts_info.csv',
    period: '1Q 2025 (contracts snapshot 21.09.2026)',
    metrics: {
      totalAllReferrals: { code: 'R-060', value: 55676231, unit: 'referrals' },
      mhReferralsCreated: { code: 'R-061', value: 502340, unit: 'referrals', shareOfTotalPct: 0.902252 },
      mhReferralsRedeemed: { code: 'R-062', value: 224684, unit: 'referrals', closureSharePct: 44.7275 },
      inHouseSelfRedeemed: { code: 'R-063', value: 216238, unit: 'referrals', ratePct: 96.2409, codeRate: 'R-064' },
      redeemedWithoutMhPackage: { code: 'R-067', value: 110306, unit: 'referrals', ratePct: 49.0938, codeRate: 'R-068' },
      externalEntityFulfilled: { value: 8446, unit: 'referrals', formula: 'R-062 (224,684) - R-063 (216,238)' },
      activePackage51Contracts: { code: 'R-022/R-059', value: 0, unit: 'contracts' },
    },
    bus1ReadinessNote:
      'Mockup Bus 1 gateway simulates FHIR R4 ServiceRequest normalization to break the 96.24% intra-entity lock-in.',
  });
});

mockApiRouter.get('/wb/instruments', (_req: Request, res: Response) => {
  res.json({
    meta: MOCK_ENVELOPE_META,
    nonAggregationRule: 'Rule P-7 (CALC-2): IPF/PBCs (HEAL) and PforR/DLIs (THRIVE) are structurally separate and MUST NOT be summed into one verification base.',
    instruments: {
      healUkraine: {
        projectId: 'P180245',
        instrumentType: 'IPF + PBCs',
        totalPackageUsd: 500000000,
        mobilizedUsd: 324000000,
        totalGapUsd: 176000000,
        component4Digitalization: {
          allocatedUsd: 50000000,
          mobilizedUsd: 16100000,
          openGapUsd: 33900000,
          registryCode: 'R-249',
        },
        pbc11Reach: {
          actualPersons: 714822,
          priorPersons: 655146,
          targetPersons: 500000,
          attainmentRatio: 1.429644,
          postCebFinancingGapUsd: 0,
          registryCodes: ['R-208', 'R-209', 'R-210', 'R-211', 'R-247'],
        },
      },
      thriveUkraine: {
        projectId: 'P506083',
        instrumentType: 'PforR + DLIs (+ IPF component)',
        initialPackageUsd: 454000000,
        firstAdditionalFinancingUsd: 444000000,
        totalPackageUsd: 898000000,
        disbursedDec2025Para6Usd: 307830000,
        conflictNote: 'К-20 / К-23: Operation Status table shows $327.37M vs para 6 $307.83M (~$19.54M delta near $19.5M DLI advance).',
        ivaContractDeloitteEur: {
          totalEur: 99144,
          durationMonths: 28.5,
          monthlyRateEur: 3478.74,
          awardNotice: 'OP00402975',
          registryCodes: ['R-260', 'R-261', 'R-262'],
        },
      },
    },
  });
});

const SCALE_MAX_SCORE: Record<string, number> = {
  'PHQ-9': 27,
  'GAD-7': 21,
  'PCL-5': 80,
};

mockApiRouter.post('/handshake/verify', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const providerId = typeof body.providerId === 'string' ? body.providerId.trim() : '';
  const beneficiaryToken = typeof body.beneficiaryToken === 'string' ? body.beneficiaryToken.trim() : '';
  const clinicalScale = typeof body.clinicalScale === 'string' ? body.clinicalScale.trim().toUpperCase() : '';
  const scorePre = Number(body.scorePre);
  const scorePost = Number(body.scorePost);
  const sessionMinutes = body.sessionMinutes !== undefined ? Number(body.sessionMinutes) : 60;

  if (!providerId || providerId.length > 64) {
    return res.status(400).json({ error: 'Valid providerId (1..64 chars) is required.' });
  }
  if (!beneficiaryToken || beneficiaryToken.length > 64) {
    return res.status(400).json({ error: 'Valid beneficiaryToken (1..64 chars) is required.' });
  }
  const maxScore = SCALE_MAX_SCORE[clinicalScale];
  if (!maxScore) {
    return res.status(400).json({ error: 'clinicalScale must be one of PHQ-9, GAD-7, PCL-5.' });
  }
  if (!Number.isFinite(scorePre) || !Number.isFinite(scorePost) || scorePre < 0 || scorePre > maxScore || scorePost < 0 || scorePost > maxScore) {
    return res.status(400).json({
      error: `Scores for ${clinicalScale} must be within 0..${maxScore}.`,
    });
  }
  if (!Number.isFinite(sessionMinutes) || sessionMinutes < 15 || sessionMinutes > 180) {
    return res.status(400).json({ error: 'sessionMinutes must be between 15 and 180.' });
  }

  const reductionPct = scorePre > 0 ? Number((((scorePre - scorePost) / scorePre) * 100).toFixed(2)) : 0;
  const clinicalThresholdMet = reductionPct >= 30;
  const timestamp = new Date().toISOString();

  const receiptDigest = createHash('sha256')
    .update(`${providerId}|${beneficiaryToken}|${clinicalScale}|${scorePre}|${scorePost}|${sessionMinutes}|${timestamp}`)
    .digest('hex')
    .slice(0, 32);

  return res.status(200).json({
    meta: {
      ...MOCK_ENVELOPE_META,
      simulatedAction: 'BUS_2_DIGITAL_HANDSHAKE_DRY_RUN',
    },
    receipt: {
      receiptId: `MOCK-HS-${receiptDigest.slice(0, 12).toUpperCase()}`,
      auditTrailHashSha256Prefix: receiptDigest,
      timestampUtc: timestamp,
      providerId,
      beneficiaryToken,
      sessionMinutes,
      clinicalAssessment: {
        scale: clinicalScale,
        maxScaleScore: maxScore,
        scorePre,
        scorePost,
        symptomReductionPct: reductionPct,
        meets30PctImprovementCheck: clinicalThresholdMet,
      },
      aapHandshakeStatus: 'MOCK_CONFIRMED_BOTH_PARTIES',
      escrowSimulationStatus: clinicalThresholdMet
        ? 'MOCK_ELIGIBLE_FOR_RELEASE'
        : 'MOCK_SESSION_LOGGED_CONTINUE_CARE',
      note: 'Dry-run simulation only. No live eHealth write, blockchain transaction, or bank clearing was executed.',
    },
  });
});
