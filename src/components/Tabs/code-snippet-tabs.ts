import { installKey } from '../article-link';

const readStoredTab = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    // Storage may be unavailable (e.g. strict privacy settings).
    return null;
  }
};

const writeStoredTab = (key: string, label: string) => {
  try {
    localStorage.setItem(key, label);
  } catch {
    // Storage may be unavailable (e.g. strict privacy settings).
  }
};

export class CodeSnippetTabs extends HTMLElement {
  tabs: HTMLAnchorElement[] = [];
  panels: HTMLElement[] = [];
  storageKey: string | null = null;

  private hadOverride = false;

  connectedCallback() {
    this.storageKey = this.getAttribute('data-persist-key');

    const tablist = this.querySelector<HTMLUListElement>('[role="tablist"]')!;
    this.tabs = [...tablist.querySelectorAll<HTMLAnchorElement>('[role="tab"]')];
    this.panels = [...this.querySelectorAll<HTMLElement>(':scope > [role="tabpanel"]')];

    this.restoreSelection();

    this.tabs.forEach((tab, i) => {
      // Handle clicks for mouse users
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const currentTab = tablist.querySelector('[aria-selected="true"]');
        if (e.currentTarget !== currentTab) {
          this.switchTab(e.currentTarget as HTMLAnchorElement, i);
        }
      });

      // Handle keyboard input
      tab.addEventListener('keydown', (e) => {
        const index = this.tabs.indexOf(e.currentTarget as HTMLAnchorElement);
        // Work out which key the user is pressing and
        // Calculate the new tab's index where appropriate
        const nextIndex =
          e.key === 'ArrowLeft'
            ? index - 1
            : e.key === 'ArrowRight'
              ? index + 1
              : e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? this.tabs.length - 1
                  : null;
        if (nextIndex === null) return;
        if (this.tabs[nextIndex]) {
          e.preventDefault();
          this.switchTab(this.tabs[nextIndex], nextIndex);
        }
      });
    });
  }

  restoreSelection(fromHistory = false) {
    // A shared command applies only to this visit. Never save it on restoration.
    if (this.storageKey) {
      const shared =
        this.storageKey === installKey
          ? new URLSearchParams(location.search).get('package-manager')
          : null;
      // Hash-only navigation must not reset an unsaved choice when storage is blocked.
      if (fromHistory && shared === null && !this.hadOverride) return;
      this.hadOverride = shared !== null;
      const match = (label: string | null) =>
        this.tabs.findIndex((tab) => tab.textContent?.trim() === label);
      const override = match(shared);
      const index = override >= 0 ? override : Math.max(0, match(readStoredTab(this.storageKey)));
      if (this.tabs[index]?.getAttribute('aria-selected') !== 'true') {
        this.switchTab(this.tabs[index], index, false);
      }
    }
  }

  switchTab(newTab: HTMLAnchorElement | null | undefined, index: number, focus = true) {
    if (!newTab) return;

    // Mark all tabs as unselected and hide all tab panels.
    this.tabs.forEach((tab) => {
      tab.removeAttribute('aria-selected');
      tab.setAttribute('tabindex', '-1');
    });
    this.panels.forEach((oldPanel) => {
      oldPanel.hidden = true;
    });

    // Show new panel and mark new tab as selected.
    const newPanel = this.panels[index];
    if (newPanel) newPanel.hidden = false;
    // Restore active tab to the default tab order.
    newTab.removeAttribute('tabindex');
    newTab.setAttribute('aria-selected', 'true');
    if (focus) newTab.focus({ preventScroll: true });
    this.scrollTabIntoView(newTab);

    // Only the initiating tab moves focus and updates its peers.
    if (focus && this.storageKey && newTab.textContent) {
      const label = newTab.textContent.trim();
      writeStoredTab(this.storageKey, label);
      if (this.storageKey === installKey) {
        const url = new URL(location.href);
        if (url.searchParams.has('package-manager')) {
          url.searchParams.set('package-manager', label);
          history.replaceState(history.state, '', url);
        }
      }
      for (const group of document.querySelectorAll<CodeSnippetTabs>('code-snippet-tabs')) {
        if (group === this || group.storageKey !== this.storageKey) continue;
        const peer = group.tabs.findIndex((tab) => tab.textContent?.trim() === label);
        if (peer !== -1) group.switchTab(group.tabs[peer], peer, false);
      }
    }
  }

  // On narrow screens the tab list scrolls sideways. Bring the selected tab
  // fully into view without scrolling the page vertically.
  scrollTabIntoView(tab: HTMLElement) {
    const wrapper = tab.closest<HTMLElement>('.tablist-wrapper');
    if (!wrapper || wrapper.scrollWidth <= wrapper.clientWidth) return;
    // The wrapper is positioned, so offsetLeft is measured from its edge.
    const tabLeft = tab.offsetLeft;
    const tabRight = tabLeft + tab.offsetWidth;
    if (tabLeft < wrapper.scrollLeft) {
      wrapper.scrollLeft = tabLeft;
    } else if (tabRight > wrapper.scrollLeft + wrapper.clientWidth) {
      wrapper.scrollLeft = tabRight - wrapper.clientWidth;
    }
  }
}

if (!customElements.get('code-snippet-tabs')) {
  customElements.define('code-snippet-tabs', CodeSnippetTabs);
  window.addEventListener('popstate', () => {
    for (const group of document.querySelectorAll<CodeSnippetTabs>('code-snippet-tabs')) {
      if (group.storageKey === installKey) group.restoreSelection(true);
    }
  });
}
