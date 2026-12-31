export function copyableCode(code: HTMLElement) {
  // Shiki puts separators between spans. Removing a span alone leaves a blank line.
  if (code.querySelector('.line.diff.remove')) {
    return Array.from(
      code.querySelectorAll(':scope > .line:not(.diff.remove)'),
      (line) => line.textContent
    ).join('\n');
  }
  return (code.textContent ?? '').replace(/\n$/, '');
}
