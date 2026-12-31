import { getAllCollections } from '../../utils/collections';
import { transformNavGroups, flattenGroups } from './transform-nav-groups';

const {
  overview,
  visualTests,
  accessibilityTests,
  interactionTests,
  playwright,
  cypress,
  vitest,
  reactNative,
  configuration,
  modes,
  snapshot,
  turbosnap,
  collaborate,
  apiAndAgents,
  access,
  ci,
  account,
  guides,
  troubleshooting,
} = await getAllCollections();

const rawNavGroups = [
  {
    title: 'Overview',
    items: overview,
    defaultOpen: true,
  },
  {
    title: 'Visual Tests',
    items: [
      {
        title: 'Modes',
        items: modes,
      },
      {
        title: 'TurboSnap',
        items: turbosnap,
      },
      ...visualTests,
    ],
    defaultOpen: false,
  },
  {
    title: 'Accessibility Tests',
    items: accessibilityTests,
    defaultOpen: false,
  },
  {
    title: 'Interaction Tests',
    items: interactionTests,
    defaultOpen: false,
  },
  {
    title: 'CI',
    items: ci,
  },
  {
    title: 'Configuration',
    items: configuration,
  },
  {
    title: 'Snapshot',
    items: snapshot,
  },
  {
    title: 'Guides',
    items: guides,
  },
  {
    title: 'Collaborate',
    items: [
      {
        title: 'Access control',
        items: access,
        order: 0,
      },
      ...collaborate,
    ],
  },
  {
    title: 'MCP, Agents & API',
    items: apiAndAgents,
  },
  {
    title: 'Vitest',
    sectionStart: true,
    items: vitest,
  },
  {
    title: 'React Native',
    items: reactNative,
  },
  {
    title: 'Playwright',
    items: playwright,
  },
  {
    title: 'Cypress',
    items: cypress,
  },
  {
    title: 'Account',
    sectionStart: true,
    items: account,
  },
  {
    title: 'Troubleshooting',
    items: troubleshooting,
  },
];

export const navGroups = transformNavGroups(rawNavGroups);
export const flattenedNavItems = flattenGroups(navGroups);
