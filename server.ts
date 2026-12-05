import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createAuditAnnotationRecord,
  createAuditExportRecord,
  listAuditAnnotationsByUid,
  listAuditExportsByUid,
} from './src/db/auditRepository.ts';
import { mockApiRouter } from './src/api/mockRouter.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/v1/mock', mockApiRouter);

app.get('/api/audit/history', requireAuth, async (req: AuthRequest, res) => {
  const uid = req.user?.uid;
  if (!uid) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [exportsList, annotationsList] = await Promise.all([
      listAuditExportsByUid(uid),
      listAuditAnnotationsByUid(uid),
    ]);
    return res.json({ exports: exportsList, annotations: annotationsList });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to load history.';
    return res.status(500).json({ error: message });
  }
});

app.post('/api/audit/exports', requireAuth, async (req: AuthRequest, res) => {
  const uid = req.user?.uid;
  const email = req.user?.email || 'unknown@user';
  const displayName = typeof req.user?.name === 'string' ? req.user.name : null;

  if (!uid) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const {
    exportType,
    title,
    registryCodeCount,
    unverifiedImpactPct,
    externalResourceId,
    externalUrl,
  } = req.body ?? {};

  if (
    typeof exportType !== 'string' ||
    !exportType.trim() ||
    typeof title !== 'string' ||
    !title.trim() ||
    typeof registryCodeCount !== 'number' ||
    !Number.isFinite(registryCodeCount) ||
    typeof unverifiedImpactPct !== 'string'
  ) {
    return res.status(400).json({ error: 'Invalid audit export payload.' });
  }

  try {
    const record = await createAuditExportRecord({
      uid,
      email,
      displayName,
      exportType: exportType.trim().slice(0, 64),
      title: title.trim().slice(0, 240),
      registryCodeCount: Math.max(0, Math.floor(registryCodeCount)),
      unverifiedImpactPct: unverifiedImpactPct.trim().slice(0, 32),
      externalResourceId:
        typeof externalResourceId === 'string' ? externalResourceId.trim().slice(0, 200) : null,
      externalUrl: typeof externalUrl === 'string' ? externalUrl.trim().slice(0, 500) : null,
    });
    return res.status(201).json({ record });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to save export.';
    return res.status(500).json({ error: message });
  }
});

app.post('/api/audit/annotations', requireAuth, async (req: AuthRequest, res) => {
  const uid = req.user?.uid;
  const email = req.user?.email || 'unknown@user';
  const displayName = typeof req.user?.name === 'string' ? req.user.name : null;

  if (!uid) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { registryCode, note } = req.body ?? {};
  if (
    typeof registryCode !== 'string' ||
    !/^R-\d{3}$/.test(registryCode.trim()) ||
    typeof note !== 'string' ||
    note.trim().length < 2 ||
    note.trim().length > 1000
  ) {
    return res.status(400).json({ error: 'Valid registry code (R-xxx) and note are required.' });
  }

  try {
    const record = await createAuditAnnotationRecord({
      uid,
      email,
      displayName,
      registryCode: registryCode.trim(),
      note: note.trim(),
    });
    return res.status(201).json({ record });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to save verification note.';
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
