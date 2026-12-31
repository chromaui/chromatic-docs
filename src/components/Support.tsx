import { Button, fontWeight, minMd, typography } from '@chromatic-com/tetra';
import styled from '@emotion/styled';

const Trigger = styled(Button)`
  align-self: flex-start;

  && {
    color: var(--muted);
    box-shadow: none;
    padding: 0;
    ${typography.body14}
    height: 28px;
    font-weight: ${fontWeight.regular};

    &:hover {
      background: var(--subtle);
      color: var(--heading);
    }
  }
  flex: none;

  display: none;

  ${minMd} {
    display: inline-flex;
  }
`;

export function Support({ ...props }) {
  const openChat = () => {
    if (window.Plain?.isInitialized?.()) {
      window.Plain.open();
    }
  };

  return (
    <Trigger
      leftIcon="support"
      variant="outline"
      color="slate"
      size="sm"
      onClick={openChat}
      {...props}
    >
      Get support
    </Trigger>
  );
}
