import type { HeaderProps } from '@chromatic-com/tetra';

// Overrides only: Tetra's Header supplies the titles, icons and destinations, so the docs header
// always matches chromatic.com. Don't copy Tetra's link data here, it goes stale.
export const links: HeaderProps['links'] = {
  signin: { href: '/start' },
  signup: { href: '/signup' },
};
