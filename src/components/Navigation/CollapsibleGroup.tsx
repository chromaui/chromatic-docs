import * as Collapsible from '@radix-ui/react-collapsible';
import styled from '@emotion/styled';
import { typography, Icon, fontWeight, spacing } from '@chromatic-com/tetra';
import { isNestedTransformedGroup, type TransformedItem, type TransformedNavGroup } from './types';
import { isChildActive, withBase } from './nav-utils';

const Trigger = styled(Collapsible.Trigger)`
  all: unset;
  box-sizing: border-box;
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  padding: ${spacing[1]} 0;
  ${typography.body14}
  color: var(--text);
  cursor: pointer;

  &:hover {
    background: var(--subtle);
  }

  &:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: -2px;
  }

  &[data-state='open'] {
    color: var(--heading);
    font-weight: ${fontWeight.bold};
  }

  svg {
    flex: none;
    color: var(--muted);
    transition: transform 150ms ease-out;
  }

  &[data-state='open'] svg {
    transform: rotate(90deg);
  }
`;

const ContentWrapper = styled.div`
  padding-left: 15px;
`;

const Link = styled.a`
  ${typography.body14}
  display: block;
  padding: ${spacing[1]} 0 ${spacing[1]} 20px;
  overflow-wrap: anywhere;
  color: var(--muted);
  text-decoration: none;
  position: relative;

  &:hover {
    background: var(--subtle);
    color: var(--heading);
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  &[aria-current] {
    color: var(--link);
    font-weight: ${fontWeight.bold};
  }
`;

const Bullet = styled.span`
  position: absolute;
  left: 2px;
  top: 14px;
  translate: 0 -50%;
  width: 7px;
  height: 7px;
  background: var(--muted);
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--canvas);

  [aria-current] & {
    background: currentColor;
  }
`;

const CollapsibleItem = ({
  item,
  url,
  timeline,
  isHome,
}: {
  item: TransformedItem;
  url?: string;
  timeline?: boolean;
  isHome?: boolean;
}) => {
  const isActive = isHome && item.isHome ? true : withBase(item.id) === url;

  return (
    <Collapsible.Content asChild>
      <Link href={withBase(item.id)} aria-current={isActive ? 'page' : undefined}>
        {timeline && <Bullet />}
        {item.label}
      </Link>
    </Collapsible.Content>
  );
};

export const CollapsibleGroup = ({
  group,
  url,
  isHome,
}: {
  group: TransformedNavGroup;
  url: string;
  isHome?: boolean;
  open?: boolean;
}) => {
  const isSomeActive = isChildActive(group, url);

  return (
    <Collapsible.Root
      defaultOpen={group.defaultOpen || isSomeActive}
      data-section-start={group.sectionStart || undefined}
    >
      <Trigger>
        <Icon size={10} name="arrowright" aria-hidden />
        {group.title}
      </Trigger>
      <ContentWrapper>
        {group.items.map((item, j) => {
          if (isNestedTransformedGroup(item)) {
            return (
              <Collapsible.Content key={j}>
                <CollapsibleGroup group={item} url={url} isHome={isHome} />
              </Collapsible.Content>
            );
          }
          return (
            <CollapsibleItem
              key={j}
              item={item}
              url={url}
              timeline={group.timeline}
              isHome={isHome}
            />
          );
        })}
      </ContentWrapper>
    </Collapsible.Root>
  );
};
