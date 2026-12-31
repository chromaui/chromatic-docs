import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { minMd } from '@chromatic-com/tetra';
import { type TransformedNavGroup } from '../types';
import { withBase } from '../nav-utils';
import { CollapsibleGroup } from '../CollapsibleGroup';

const SidebarContainer = styled.div`
  display: none;
  width: 100%;

  ${minMd} {
    display: flex;
    flex-direction: column;
    /* Reserve 88px for controls and balance the two group gaps around a row boundary. */
    --group-gap: 6px;
    max-height: calc(
      round(down, var(--rail-height) - 88px - var(--group-gap), 28px) + var(--group-gap)
    );
    overflow-y: auto;
    scrollbar-width: thin;
    overscroll-behavior: contain;

    > [data-section-start] {
      margin-top: var(--group-gap);
    }
  }
`;

const homeUrl = withBase('');

interface SideNavProps {
  url: string;
  sidebarGroups?: TransformedNavGroup[];
}

export const SideNav = ({ url, sidebarGroups }: SideNavProps) => {
  const isHome = url === homeUrl;
  const nav = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = nav.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      const active = list.querySelector(':focus') ?? list.querySelector('[aria-current="page"]');
      if (!active) return;
      const bounds = list.getBoundingClientRect();
      if (!bounds.height) return;
      const row = active.getBoundingClientRect();
      // Only scroll this column. scrollIntoView would also move the article.
      if (row.bottom <= bounds.bottom) return;
      const group = Array.from(list.children).find((child) => child.contains(active));
      const top = group?.getBoundingClientRect().top ?? row.top;
      list.scrollTop +=
        (row.bottom - top <= bounds.height ? top : row.bottom - bounds.height) - bounds.top;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [url]);

  return (
    <SidebarContainer ref={nav}>
      {sidebarGroups &&
        sidebarGroups.map((group, i) => {
          return <CollapsibleGroup key={i} group={group} url={url} isHome={isHome} />;
        })}
    </SidebarContainer>
  );
};
