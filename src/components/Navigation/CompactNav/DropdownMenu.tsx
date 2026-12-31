import styled from '@emotion/styled';
import * as Popover from '@radix-ui/react-popover';
import { spacing, minSm, minMd, VStack } from '@chromatic-com/tetra';
import { DropdownTrigger } from './DropdownTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import React from 'react';
import type { TransformedNavGroup } from '../types';
import { CollapsibleGroup } from '../CollapsibleGroup';

const NavigationMenu = styled(motion.div)`
  position: relative;
  background-color: var(--tetra-color-slate800);
  border: 1px solid var(--line);
  box-shadow:
    hsl(206 22% 7% / 35%) 0px 10px 38px -10px,
    hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
  border-radius: 6px;
  margin-top: ${spacing[2]};
  min-width: calc(100vw - 32px);
  margin-left: ${spacing[4]};
  margin-right: ${spacing[4]};
  padding: ${spacing[6]};
  z-index: 100;

  ${minSm} {
    margin-right: ${spacing[12]};
    min-width: 560px;
  }
`;

const NavMenuDropdownTrigger = styled(DropdownTrigger)`
  ${minMd} {
    display: none;
  }
`;

interface DropdownMenuProps {
  variant?: 'light' | 'dark';
  label: React.ReactNode;
  groups: TransformedNavGroup[];
  url: string;
}

const PopoverContent = styled(Popover.Content)`
  margin: 1rem;
  max-height: min(75dvh, calc(var(--radix-popover-content-available-height) - 32px));
  overscroll-behavior: contain;
  overflow: auto;
`;

export const DropdownMenu = ({ label, variant, groups, url, ...props }: DropdownMenuProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <Popover.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen} modal>
      <NavMenuDropdownTrigger {...props}>{label}</NavMenuDropdownTrigger>
      <AnimatePresence>
        {mobileMenuOpen && (
          <Popover.Portal forceMount>
            <PopoverContent asChild aria-label="Docs Menu">
              <NavigationMenu
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ ease: 'easeOut', duration: 0.14 }}
              >
                <VStack gap={4}>
                  {groups.map((group) => (
                    <CollapsibleGroup key={group.title} group={group} url={url} />
                  ))}
                </VStack>
              </NavigationMenu>
            </PopoverContent>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
};
