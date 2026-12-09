import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isEditorialSource} from '../scripts/editorial/source-policy.mjs';

test('editorial extraction excludes backend, authentication and server-only sources', () => {
  for (const file of ['api/_media/lib/auth.ts', 'api/editor.ts', 'server.ts', 'src/lib/auth.ts', 'src/server/store.ts', 'src/data/settings.server.ts', 'src/pages/Example.test.ts']) {
    assert.equal(isEditorialSource(file), false, file);
  }
  for (const file of ['src/pages/Home.jsx', 'src/components/editor/WorkbookImportPanel.jsx', 'src/data/estate.js']) {
    assert.equal(isEditorialSource(file), true, file);
  }
});

test('generated browser registry and workbook inventory contain only eligible editorial sources', () => {
  const inventory = JSON.parse(fs.readFileSync(new URL('../docs/renovation/content-inventory.json', import.meta.url), 'utf8'));
  const registry = JSON.parse(fs.readFileSync(new URL('../src/data/editorialRegistry.json', import.meta.url), 'utf8'));
  assert(inventory.rows.length > 0);
  for (const row of inventory.rows) {
    assert(isEditorialSource(row.source), `Unexpected inventory source: ${row.source}`);
    assert.notEqual(row.id, 'CH-b44f02c40abd6758');
  }
  for (const ref of inventory.sourceRefs) assert(isEditorialSource(ref.file), ref.file);
  assert.deepEqual(registry, inventory.rows.map(({id,source,key,locked,en,th}: any) => ({id,source,key,locked,en,th})));
});
