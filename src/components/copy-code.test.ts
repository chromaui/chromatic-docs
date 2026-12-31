// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import { copyableCode } from './copy-code';

test('copy skips diff deletions and their separators, preserving blank lines and indentation', () => {
  const code = document.createElement('code');
  code.innerHTML = [
    '<span class="line">run \\</span>',
    '<span class="line diff remove">  --old</span>',
    '<span class="line diff add">  <span>--new</span></span>',
    '<span class="line"></span>',
    '<span class="line">next</span>',
  ].join('\n');
  expect(copyableCode(code)).toBe('run \\\n  --new\n\nnext');
  expect(code.textContent).toContain('--old');
});

test('plain code loses only its final newline', () => {
  const code = document.createElement('code');
  code.textContent = '  first\n\n';
  expect(copyableCode(code)).toBe('  first\n');
});
