import styled from '@emotion/styled';
import { Support } from '../Support';
import { minMd, spacing } from '@chromatic-com/tetra';

export const Container = styled.nav`
  display: flex;
  min-width: 0;
  gap: ${spacing[4]};
  align-items: center;

  ${minMd} {
    position: sticky;
    top: ${spacing[6]};
    align-self: start;
    max-height: var(--rail-height);
    gap: ${spacing[4]};
    align-items: flex-start;
    flex-direction: column;
    flex-shrink: 0;
  }
`;

export const SupportButton = styled(Support)`
  display: none;

  ${minMd} {
    display: block;
  }
`;
