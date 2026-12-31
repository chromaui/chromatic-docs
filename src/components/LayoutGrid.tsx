import { minLg, minMd, spacing } from '@chromatic-com/tetra';
import styled from '@emotion/styled';
import { css } from '@emotion/react';

export const LayoutGrid = styled.div<{ showOnThisPage?: boolean }>`
  /* Leave room for the header, the initial grid inset and the bottom gutter. */
  --rail-height: calc(100dvh - 73px - ${spacing[8]} - ${spacing[6]});
  margin: ${spacing[6]} ${spacing[5]};
  display: flex;
  min-width: 0;
  gap: ${spacing[4]};
  flex-direction: column;
  margin-bottom: ${spacing[8]};

  /* In landscape windows too short for two sticky controls, scroll with the page. */
  @media (max-height: 359px) {
    --rail-height: none;
    > nav,
    > aside .on-this-page {
      position: static;
    }
  }

  ${minMd} {
    margin: ${spacing[8]} ${spacing[8]} ${spacing[16]};
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: ${spacing[5]};
  }

  ${minLg} {
    grid-template-columns: clamp(208px, 17vw, 320px) minmax(0, 64rem);
    gap: clamp(32px, 5vw - 32px, 64px);

    > nav,
    > aside {
      max-width: 320px;
    }
  }

  ${(props) =>
    props.showOnThisPage &&
    css`
      @media (min-width: 1100px) {
        .on-this-page {
          display: flex;
        }

        grid-template-columns: minmax(208px, 1fr) minmax(0, min(58vw, 64rem)) minmax(224px, 1fr);
      }
    `}
`;
