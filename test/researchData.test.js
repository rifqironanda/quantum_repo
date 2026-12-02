import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('the bundled summary contains consistent data for all three charts', async () => {
  const data = JSON.parse(await readFile(new URL('../src/data/researchSummary.json', import.meta.url), 'utf8'));
  assert.ok(data.uniquePublications > 0);
  assert.ok(data.points.length > 1);
  assert.ok(data.categoryCounts.some(({ id, count }) => id === 'financial_and_banking' && count > 0));
  assert.ok(data.topKeywords.length > 0 && data.topKeywords.length <= 15);
  for (const { id, count } of data.categoryCounts) {
    assert.ok(data.points.every(point => Number.isInteger(point.counts[id])));
    assert.ok(data.points.reduce((sum, point) => sum + point.counts[id], 0) >= count);
  }
});

test('aggregation uses unique IDs for category charts and counts keyword occurrences', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'quantum-research-'));
  context.after(() => rm(directory, { recursive: true }));
  const csv = join(directory, 'quantum_research.csv');
  await writeFile(csv, [
    'openalex_id,year,categories,keywords',
    'a,2024, finance ; tech ; finance, Risk ; QUANTUM',
    'a,2024,finance,risk',
    'a,2025,finance,',
    'b,2025,tech,quantum',
    'c,invalid,finance, risk ',
    'd,2026,,quantum',
    ',2025,tech,',
  ].join('\n'));
  const summary = execFileSync('python3', ['-c',
    'import json, sys; from pathlib import Path; from scripts.build_research_summary import summarize; print(json.dumps(summarize(Path(sys.argv[1]))))',
    csv,
  ], { cwd: new URL('..', import.meta.url), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert.deepEqual(JSON.parse(summary), {
    uniquePublications: 4,
    categoryCounts: [{ id: 'tech', count: 2 }, { id: 'finance', count: 1 }],
    points: [{ year: 2024, counts: { finance: 1, tech: 1 } }, { year: 2025, counts: { finance: 1, tech: 1 } }],
    topKeywords: [{ label: 'risk', count: 3 }, { label: 'quantum', count: 3 }],
  });
});
