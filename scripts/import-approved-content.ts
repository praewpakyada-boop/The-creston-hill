import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import en from '../src/content/en.js';
import th from '../src/content/th.js';
import { validateApprovedContent } from './approved-content.ts';

const args = process.argv.slice(2);
const file = args.find(arg => !arg.startsWith('--'));
if (!file || args.some(arg => arg.startsWith('--') && arg !== '--write')) {
  throw new Error('Usage: npx tsx scripts/import-approved-content.ts export.json [--write]');
}
const { text, excluded } = validateApprovedContent(JSON.parse(readFileSync(file, 'utf8')), { en, th });
console.log(JSON.stringify({ approved: Object.keys(text.en).length, excluded, mode: args.includes('--write') ? 'write' : 'check' }, null, 2));
if (args.includes('--write')) {
  const target = fileURLToPath(new URL('../src/content/approved-content.ts', import.meta.url));
  const temporary = `${target}.tmp`;
  writeFileSync(temporary, `// Generated from a reviewed export. Do not edit manually.\nexport const approvedText: Record<'en' | 'th', Record<string, string>> = ${JSON.stringify(text, null, 2)};\n`, { flag: 'wx' });
  renameSync(temporary, target);
}
