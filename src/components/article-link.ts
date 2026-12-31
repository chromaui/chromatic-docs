export const installKey = 'chromatic-docs:install-snippets';

export function articleLink() {
  // Build from the visible selection so unrelated query parameters stay private.
  const url = new URL(location.origin);
  url.pathname = location.pathname;
  const choice = document
    .querySelector(
      `code-snippet-tabs[data-persist-key="${installKey}"] [role="tab"][aria-selected="true"]`
    )
    ?.textContent?.trim();
  if (choice) url.searchParams.set('package-manager', choice);

  // Only share stable article anchors. Generated tab IDs can change between builds.
  let id: string;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return url;
  }
  const target = document.getElementById(id);
  if (
    target?.closest('[data-llms-article]') &&
    target.matches('h1,h2,h3,h4,h5,h6,summary,a[id]:not([role="tab"])')
  ) {
    url.hash = location.hash;
  }
  return url;
}
