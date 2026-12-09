import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

for (const file of ['src/App.jsx', 'src/pages/Home.jsx', 'src/components/HomeHero.jsx']) {
  test(`${file} parses with every React component in scope`, () => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] });

    traverse(ast, {
      JSXOpeningElement(path) {
        const name = path.node.name;
        if (name.type === 'JSXIdentifier' && /^[A-Z]/.test(name.name)) {
          assert.ok(path.scope.hasBinding(name.name), `Undefined component: ${name.name}`);
        }
      },
    });
  });
}

test('bilingual content and editor handler parse without merged declarations', () => {
  for (const file of ['src/content/en.js', 'src/content/th.js', 'api/editor.ts']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotThrow(() => parse(source, { sourceType: 'module', plugins: ['typescript'] }), file);
  }
});
