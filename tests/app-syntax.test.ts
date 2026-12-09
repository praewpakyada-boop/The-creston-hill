import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

test('application JSX parses with every React component in scope', () => {
  const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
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
