import test from 'node:test';
import assert from 'node:assert/strict';
import { validateApprovedContent } from './approved-content.ts';
const dictionaries = { en: { home: { title: 'Original' } }, th: { home: { title: 'ต้นฉบับ' } } };
const record = { key: 'home.title', status: 'approved', verification: 'verified', source: 'Owner-approved copy', reviewedBy: 'Editor', reviewedAt: '2026-12-07T00:00:00Z', value: { en: 'The valley', th: 'หุบเขา' } };
const run = (records: any[]) => validateApprovedContent({ schemaVersion: 1, records }, dictionaries);
test('imports both languages and excludes unverified records', () => {
  assert.equal(run([record]).text.th['home.title'], 'หุบเขา');
  assert.deepEqual(run([{ ...record, verification: 'unverified' }]).text, { en: {}, th: {} });
  assert.deepEqual(run([{ ...record, status: 'draft' }]).excluded, ['home.title']);
});
test('rejects missing translation, evidence, unknown paths and duplicates', () => {
  for (const change of [{ value: { en: 'Hello' } }, { source: '' }, { key: 'home.unknown' }, { key: '__proto__.polluted' }]) assert.throws(() => run([{ ...record, ...change }]));
  assert.throws(() => run([record, record]));
});
test('rejects prohibited copy and markup', () => {
  for (const en of ['Residences for sale', '<img src=x onerror=alert(1)>', 'UNESCO affiliation']) assert.throws(() => run([{ ...record, value: { en, th: 'หุบเขา' } }]));
});
