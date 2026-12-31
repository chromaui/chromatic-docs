// @vitest-environment happy-dom
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { articleLink, installKey } from '../article-link';
import { CodeSnippetTabs } from './code-snippet-tabs';

const KEY = 'chromatic-docs:test-tabs';

const createStorageMock = () => {
  const store = new Map<string, string>();
  return {
    store,
    getItem: vi.fn((key: string) => (store.has(key) ? store.get(key)! : null)),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, String(value));
    }),
  };
};

let storage: ReturnType<typeof createStorageMock>;

beforeEach(() => {
  history.replaceState(null, '', '/docs/quickstart');
  storage = createStorageMock();
  vi.stubGlobal('localStorage', storage);
  document.body.innerHTML = '';
});

const buildTabs = (labels: string[], persistKey?: string) => {
  const el = document.createElement('code-snippet-tabs');
  if (persistKey) el.setAttribute('data-persist-key', persistKey);
  el.innerHTML = `
    <ul role="tablist">
      ${labels
        .map(
          (label, i) =>
            `<li role="presentation"><a role="tab" href="#panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${label}</a></li>`
        )
        .join('')}
    </ul>
    ${labels
      .map(
        (label, i) =>
          `<div role="tabpanel" id="panel-${i}"${i === 0 ? '' : ' hidden'}>${label} panel</div>`
      )
      .join('')}
  `;
  document.body.appendChild(el);
  return el;
};

const selectedTab = (el: CodeSnippetTabs) =>
  el.querySelector('[aria-selected="true"]')?.textContent?.trim();

const visiblePanels = (el: CodeSnippetTabs) =>
  [...el.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
    .filter((panel) => !panel.hidden)
    .map((panel) => panel.textContent?.trim());

describe('CodeSnippetTabs persistence', () => {
  test('a shared install command is temporary until the reader changes it', () => {
    history.replaceState(null, '', '?package-manager=pnpm&other=private#2-install');
    document.body.innerHTML =
      '<article data-llms-article><h2 id="2-install">Install</h2></article>';
    storage.store.set(installKey, 'npm');
    const first = buildTabs(['npm', 'pnpm', 'yarn'], installKey);
    const second = buildTabs(['npm', 'yarn', 'pnpm'], installKey);
    const unrelated = buildTabs(['npm', 'pnpm'], KEY);
    expect([first, second, unrelated].map(selectedTab)).toEqual(['pnpm', 'pnpm', 'npm']);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(articleLink().search).toBe('?package-manager=pnpm');
    expect(articleLink().hash).toBe('#2-install');
    first.tabs[1].focus();
    first.tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect([first, second].map(selectedTab)).toEqual(['yarn', 'yarn']);
    expect(document.activeElement).toBe(first.tabs[2]);
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(storage.store.get(installKey)).toBe('yarn');
    expect(location.search).toContain('package-manager=yarn');
    expect(location.hash).toBe('#2-install');

    history.replaceState(null, '', '?package-manager=npm');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect([first, second].map(selectedTab)).toEqual(['npm', 'npm']);
    expect(storage.store.get(installKey)).toBe('yarn');
    expect(storage.setItem).toHaveBeenCalledTimes(1);
  });

  test('returning from a shared link without a saved choice restores the default', () => {
    history.replaceState(null, '', '?package-manager=pnpm');
    const el = buildTabs(['npm', 'pnpm'], installKey);
    expect(selectedTab(el)).toBe('pnpm');
    history.replaceState(null, '', '/docs/quickstart');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(selectedTab(el)).toBe('npm');
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  test('shares option anchors but never tabs, malformed escapes or controls outside the article', () => {
    document.body.innerHTML = `
      <h2 id="outside"></h2>
      <article data-llms-article>
        <a id="tab-1" role="tab"></a><a id="forcerebuild"></a>
      </article>`;
    for (const hash of ['#outside', '#tab-1', '#%zz', '#forcerebuild']) {
      history.replaceState(null, '', hash);
      expect(articleLink().hash).toBe(hash === '#forcerebuild' ? hash : '');
    }
  });

  test('invalid overrides fall back to storage and generated IDs are not shared', () => {
    history.replaceState(null, '', '?package-manager=bogus#tab-panel-1');
    document.body.innerHTML =
      '<article data-llms-article><section id="tab-panel-1"></section></article>';
    storage.store.set(installKey, 'yarn');
    expect(selectedTab(buildTabs(['npm', 'yarn'], installKey))).toBe('yarn');
    expect(articleLink().hash).toBe('');
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  test('restores the stored tab on connect without stealing focus', () => {
    storage.store.set(KEY, 'Playwright');
    const el = buildTabs(['Storybook', 'Vitest', 'Playwright'], KEY);

    expect(selectedTab(el)).toBe('Playwright');
    expect(visiblePanels(el)).toEqual(['Playwright panel']);
    // Restoration must not move keyboard focus to the restored tab.
    expect(document.activeElement).not.toBe(el.tabs[2]);
  });

  test('falls back to the first tab when the stored label is not in the group', () => {
    storage.store.set(KEY, 'GitHub');
    const el = buildTabs(['Storybook', 'Vitest', 'Playwright'], KEY);

    expect(selectedTab(el)).toBe('Storybook');
    expect(visiblePanels(el)).toEqual(['Storybook panel']);
  });

  test('writes the selected label on click', () => {
    const el = buildTabs(['Storybook', 'Vitest', 'Playwright'], KEY);

    el.tabs[1].click();

    expect(storage.setItem).toHaveBeenCalledWith(KEY, 'Vitest');
    expect(storage.store.get(KEY)).toBe('Vitest');
    expect(selectedTab(el)).toBe('Vitest');
    expect(visiblePanels(el)).toEqual(['Vitest panel']);

    // Clicking the already-selected tab must not rewrite storage.
    el.tabs[1].click();
    expect(storage.setItem).toHaveBeenCalledTimes(1);
  });

  test('never touches storage when no persistKey is set', () => {
    const el = buildTabs(['Storybook', 'Vitest', 'Playwright']);

    el.tabs[1].click();

    expect(selectedTab(el)).toBe('Vitest');
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  test('persists keyboard navigation', () => {
    const el = buildTabs(['Storybook', 'Vitest', 'Playwright'], KEY);

    el.tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(selectedTab(el)).toBe('Vitest');
    expect(storage.store.get(KEY)).toBe('Vitest');

    el.tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(selectedTab(el)).toBe('Playwright');
    expect(storage.store.get(KEY)).toBe('Playwright');
  });

  test('hash navigation keeps the selected install command when storage is blocked', () => {
    vi.stubGlobal('localStorage', null);
    const first = buildTabs(['npm', 'yarn'], installKey);
    const second = buildTabs(['npm', 'yarn'], installKey);
    first.tabs[1].click();
    history.replaceState(null, '', '#2-install');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect([first, second].map(selectedTab)).toEqual(['yarn', 'yarn']);
  });

  test('survives storage that throws (strict privacy modes)', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => {
        throw new Error('blocked');
      }),
      setItem: vi.fn(() => {
        throw new Error('blocked');
      }),
    });

    const el = buildTabs(['Storybook', 'Vitest', 'Playwright'], KEY);

    expect(selectedTab(el)).toBe('Storybook');
    expect(() => el.tabs[1].click()).not.toThrow();
    expect(selectedTab(el)).toBe('Vitest');
  });
});
