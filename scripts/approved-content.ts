/** Local trusted-export boundary. Approval metadata is not an authentication mechanism. */
export function validateApprovedContent(input: any, dictionaries: Record<string, any>) {
  if (input?.schemaVersion !== 1 || !Array.isArray(input.records)) throw new Error('Expected schemaVersion 1 and records array');
  const text: Record<'en' | 'th', Record<string, string>> = { en: {}, th: {} };
  const excluded: string[] = [];
  const seen = new Set<string>();
  const forbidden = /\b(Creston Hills|Residences?|Type [ABCD]|UNESCO|lagoon|Banyan|Veya|prices?|sold|unsold)\b|เนิบช้า|In Search of Precious Perfection/i;
  for (const record of input.records) {
    const key = record?.key;
    if (typeof key !== 'string' || !/^[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*$/.test(key) || key.split('.').some((s: string) => ['__proto__', 'constructor', 'prototype'].includes(s))) throw new Error('Invalid content key');
    if (seen.has(key)) throw new Error(`Duplicate key: ${key}`);
    seen.add(key);
    if (record.status !== 'approved' || record.verification !== 'verified') { excluded.push(key); continue; }
    if (typeof record.source !== 'string' || !record.source.trim() || typeof record.reviewedBy !== 'string' || !record.reviewedBy.trim() || typeof record.reviewedAt !== 'string' || !Number.isFinite(Date.parse(record.reviewedAt))) throw new Error(`Missing review evidence: ${key}`);
    for (const lang of ['en', 'th'] as const) {
      let current = dictionaries[lang];
      for (const part of key.split('.')) current = current != null && Object.hasOwn(current, part) ? current[part] : undefined;
      if (typeof current !== 'string') throw new Error(`Unknown string key: ${lang}.${key}`);
      const value = record.value?.[lang];
      if (typeof value !== 'string' || !value.trim() || value.length > 20000) throw new Error(`Missing or invalid translation: ${lang}.${key}`);
      if (forbidden.test(value) || /<[^>]*>|javascript:|data:text\/html/i.test(value)) throw new Error(`Disallowed public content: ${lang}.${key}`);
      const tokens = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join('|');
      if (tokens(current) !== tokens(value)) throw new Error(`Interpolation tokens changed: ${lang}.${key}`);
      text[lang][key] = value;
    }
  }
  return { text, excluded };
}
