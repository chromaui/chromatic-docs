import { DropdownMenu } from './DropdownMenu';
import styled from '@emotion/styled';
import { minMd } from '@chromatic-com/tetra';
import type { TransformedNavGroup, TransformedItem } from '../types';

const NavDropdownMenu = styled(DropdownMenu)`
  display: flex;
  align-items: center;
  gap: 4px;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span:last-child {
    flex-shrink: 0;
    max-width: 75%;
  }

  ${minMd} {
    display: none;
  }
`;

interface CompactNavProps {
  groups: TransformedNavGroup[];
  activeItem?: TransformedItem;
  url: string;
}

export const CompactNav = ({ groups, activeItem, url }: CompactNavProps) => {
  const label = activeItem ? (
    <>
      <span>Docs » {activeItem.breadcrumb}</span> <span>» {activeItem.label}</span>
    </>
  ) : (
    'Docs'
  );

  return <NavDropdownMenu label={label} groups={groups} url={url} />;
};
