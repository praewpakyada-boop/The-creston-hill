import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  JOURNAL_ARTICLES,
  JOURNAL_CATEGORIES,
  JOURNAL_HERO,
  JOURNAL_MIN_PUBLISHED,
  buildArticleJsonLd,
  formatJournalDate,
  getAdjacentArticles,
  getJournalArticleBySlug,
  getPublishedArticles,
  isJournalLive,
  resolveJournalAuthor,
} from './journal.js';
import { validateEnquiryPayload } from '../utils/validation.ts';

test('Journal publish gate stays closed when fewer than 3 articles are published (A1 & A5)', () => {
  assert.equal(JOURNAL_MIN_PUBLISHED, 3);

  // Zero published articles must keep the gate closed
  const zeroPublished = JOURNAL_ARTICLES.map((a) => ({
    ...a,
    status: 'draft' as const,
  }));
  assert.equal(getPublishedArticles(zeroPublished).length, 0);
  assert.equal(isJournalLive(zeroPublished), false);
  assert.equal(getJournalArticleBySlug(zeroPublished[0].slug, zeroPublished), undefined);

  // Even 1 or 2 published articles must keep the gate closed
  const twoPublished = JOURNAL_ARTICLES.map((a, idx) => ({
    ...a,
    status: (idx < 2 ? 'published' : 'draft') as 'published' | 'draft',
  }));
  assert.equal(getPublishedArticles(twoPublished).length, 2);
  assert.equal(isJournalLive(twoPublished), false);
  assert.equal(getJournalArticleBySlug(twoPublished[0].slug, twoPublished), undefined);

  // Live catalog currently has 3 published bilingual articles and valid local assets
  assert.equal(getPublishedArticles().length, 3);
  assert.equal(isJournalLive(), true);
  for (const article of getPublishedArticles()) {
    assert.ok(getJournalArticleBySlug(article.slug));
    assert.ok(
      fs.existsSync(path.resolve(process.cwd(), 'public', article.hero_image.replace(/^\//, ''))),
      `Journal article hero asset missing: ${article.hero_image}`,
    );
  }

  // Clean journal hero asset exists on disk
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public', JOURNAL_HERO.jpg.replace(/^\//, ''))),
    `Journal hero asset missing: ${JOURNAL_HERO.jpg}`,
  );
});

test('Journal opens at >= 3 published articles with author fallback, adjacent nav and clean Article JSON-LD (A3 & A4)', () => {
  const threePublished = JOURNAL_ARTICLES.map((a, idx) => ({
    ...a,
    status: 'published' as const,
    published_date: `2026-10-0${idx + 1}`,
    body_en: ['First paragraph.', 'Second paragraph.'],
    body_th: ['ย่อหน้าแรก', 'ย่อหน้าที่สอง'],
  }));

  assert.equal(isJournalLive(threePublished), true);
  assert.deepEqual(JOURNAL_CATEGORIES, ['all', 'land', 'architecture', 'landscape', 'living']);

  const second = getJournalArticleBySlug(threePublished[1].slug, threePublished);
  assert.ok(second);
  assert.equal(resolveJournalAuthor(second, 'en'), 'The Creston Hill');
  assert.equal(resolveJournalAuthor(second, 'th'), 'เดอะ เครสตัน ฮิลล์');
  assert.equal(resolveJournalAuthor({ ...second, author: 'K. Somchai' }, 'en'), 'K. Somchai');
  assert.equal(formatJournalDate('2026-10-02', 'en'), '2 October 2026');

  const adj = getAdjacentArticles(second.slug, threePublished);
  assert.equal(adj.prev?.slug, threePublished[0].slug);
  assert.equal(adj.next?.slug, threePublished[2].slug);

  const jsonLd = buildArticleJsonLd(second, 'en');
  assert.equal(jsonLd?.['@type'], 'Article');
  assert.equal(jsonLd?.datePublished, '2026-10-02');
  assert.equal(jsonLd?.author.name, 'The Creston Hill');
  assert.equal('offers' in (jsonLd || {}), false);
  assert.equal('price' in (jsonLd || {}), false);
});

test('Enquiry payload stores separate PDPA consent flags and valid ISO timestamp (B4)', () => {
  const result = validateEnquiryPayload(
    {
      fullName: 'Narin S.',
      email: 'narin@example.com',
      phone: '',
      interest: 'ที่ดิน',
      message: 'สนใจข้อมูลที่ดินแปลงริมน้ำ',
      privacyAccepted: true,
      marketingConsent: false,
      consentTimestamp: '2026-11-20T16:40:00.000Z',
    },
    'th',
  );

  assert.equal(result.valid, true);
  assert.equal(result.normalized.privacyAccepted, true);
  assert.equal(result.normalized.marketingConsent, false);
  assert.equal(result.normalized.consentTimestamp, '2026-11-20T16:40:00.000Z');

  // Optional marketing consent can be enabled independently
  const withMarketing = validateEnquiryPayload(
    {
      fullName: 'Narin S.',
      email: 'narin@example.com',
      interest: 'Both',
      message: 'Please send details.',
      privacyAccepted: true,
      marketingConsent: true,
    },
    'en',
  );
  assert.equal(withMarketing.valid, true);
  assert.equal(withMarketing.normalized.marketingConsent, true);
  assert.ok(!Number.isNaN(Date.parse(withMarketing.normalized.consentTimestamp)));
});
