import express, { type Request, type Response } from 'express';
import { promises as fs } from 'node:fs';
import path from 'node:path';

/**
 * Minimal Express file server: the server side of the FileAdrRepository adapter.
 * Its ONLY job is to read/write one Markdown file per ADR. It applies NO
 * business rules (transitions, deletability) — all that lives in the domain and
 * use cases. Each `.md` is human-readable Markdown with a machine-readable JSON
 * block embedded in an HTML comment (the source of truth for parsing).
 */

const PORT = Number(process.env.SERVER_PORT ?? 3001);
const DATA_DIR = path.resolve(process.env.ADR_DATA_DIR ?? './docs/adr-data');

interface AdrRecord {
  id: string;
  title: string;
  scope: string;
  context: string;
  decision: string;
  status: string;
  supersedes: string | null;
  supersededBy: string | null;
  createdAt: string;
  updatedAt: string;
}

const DATA_OPEN = '<!-- adr-data:';
const DATA_CLOSE = '-->';
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

function isSafeId(id: string): boolean {
  return SAFE_ID.test(id);
}

function fileFor(id: string): string {
  return path.join(DATA_DIR, `${id}.md`);
}

function render(adr: AdrRecord): string {
  const lines = [`# ${adr.title}`, '', `- **Status:** ${adr.status}`, `- **Scope:** ${adr.scope}`];
  if (adr.supersedes !== null) lines.push(`- **Supersedes:** ${adr.supersedes}`);
  if (adr.supersededBy !== null) lines.push(`- **Superseded by:** ${adr.supersededBy}`);
  lines.push(
    '',
    '## Context',
    '',
    adr.context.trim() === '' ? '_None_' : adr.context,
    '',
    '## Decision',
    '',
    adr.decision.trim() === '' ? '_None_' : adr.decision,
    '',
    DATA_OPEN,
    JSON.stringify(adr, null, 2),
    DATA_CLOSE,
    '',
  );
  return lines.join('\n');
}

function parse(content: string): AdrRecord {
  const start = content.indexOf(DATA_OPEN);
  const end = content.indexOf(DATA_CLOSE, start);
  if (start === -1 || end === -1) {
    throw new Error('Malformed ADR file: missing adr-data block.');
  }
  const json = content.slice(start + DATA_OPEN.length, end).trim();
  return JSON.parse(json) as AdrRecord;
}

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function writeRecord(adr: AdrRecord): Promise<void> {
  await ensureDir();
  await fs.writeFile(fileFor(adr.id), render(adr), 'utf8');
}

const app = express();
app.use(express.json());

app.get('/api/adrs', async (_req: Request, res: Response) => {
  await ensureDir();
  const files = (await fs.readdir(DATA_DIR)).filter((f) => f.endsWith('.md'));
  const adrs = await Promise.all(
    files.map(async (f) => parse(await fs.readFile(path.join(DATA_DIR, f), 'utf8'))),
  );
  res.json(adrs);
});

app.get('/api/adrs/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  if (id === undefined || !isSafeId(id)) {
    res.status(400).json({ error: 'Invalid id.' });
    return;
  }
  try {
    res.json(parse(await fs.readFile(fileFor(id), 'utf8')));
  } catch {
    res.status(404).json({ error: 'Not found.' });
  }
});

// Batch upsert (saveMany / two-step supersede). Declared before the :id route.
app.put('/api/adrs', async (req: Request, res: Response) => {
  const adrs = req.body as AdrRecord[];
  if (!Array.isArray(adrs) || adrs.some((a) => !isSafeId(a.id))) {
    res.status(400).json({ error: 'Invalid batch payload.' });
    return;
  }
  for (const adr of adrs) {
    await writeRecord(adr);
  }
  res.json(adrs);
});

app.put('/api/adrs/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  const adr = req.body as AdrRecord;
  if (id === undefined || !isSafeId(id) || adr.id !== id) {
    res.status(400).json({ error: 'Invalid id.' });
    return;
  }
  await writeRecord(adr);
  res.json(adr);
});

app.delete('/api/adrs/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  if (id === undefined || !isSafeId(id)) {
    res.status(400).json({ error: 'Invalid id.' });
    return;
  }
  try {
    await fs.unlink(fileFor(id));
  } catch {
    // Already gone — deletion is idempotent.
  }
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`[adr-server] file store listening on :${PORT} (data dir: ${DATA_DIR})`);
});
