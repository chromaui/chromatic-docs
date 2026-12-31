import { DropdownMenu, DropdownMenuCheckboxItem, Icon } from '@chromatic-com/tetra';
import styled from '@emotion/styled';
import { ConfigOption } from './ConfigOption';
import type {
  ConfigOption as ConfigOptionType,
  SupportedType,
} from '../../../chromatic-config/generate-schema';
import { useState } from 'react';
import { useOptionAnchors } from './useOptionAnchors';

// Tetra forwards the class to the portalled menu. Its variant only styles the trigger.
const PlatformMenu = styled(DropdownMenu)`
  && {
    background: light-dark(var(--canvas), var(--tetra-color-slate800));
    border: 1px solid var(--line);
    color: var(--heading);
  }

  [role='menuitemcheckbox'] {
    color: inherit;
    min-height: 36px;

    &[data-highlighted] {
      background: var(--subtle);
    }

    svg {
      color: var(--link);
    }
  }
`;

export interface FilterableConfigOptionsProps {
  options: ConfigOptionType[];
}

type Filters = {
  [key in SupportedType]: boolean;
};

export const FilterableConfigOptions = ({ options }: FilterableConfigOptionsProps) => {
  const [filters, setFilters] = useState<Filters>({
    CLI: true,
    'GitHub Action': true,
    'Config File': true,
  });

  const active = Object.keys(filters).filter((key) => filters[key as SupportedType]);
  const label =
    active.length === 3 ? 'Filter by platform' : active.join(' + ') || 'No platforms selected';

  const matchesPlatform = (option: ConfigOptionType) =>
    option.supports.some((type) => filters[type]);

  useOptionAnchors(options);

  return (
    <>
      <p id="platform-filter">
        <PlatformMenu
          variant="dark"
          label={
            <>
              {active.length !== 3 && (
                <span style={{ position: 'absolute', clipPath: 'inset(50%)' }}>
                  Filter by platform{' '}
                </span>
              )}
              {label}
              <Icon name="filter" aria-hidden size={12} />
            </>
          }
        >
          <DropdownMenuCheckboxItem
            checked={filters['CLI']}
            onCheckedChange={(checked: boolean) => setFilters({ ...filters, CLI: checked })}
          >
            CLI
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters['GitHub Action']}
            onCheckedChange={(checked: boolean) =>
              setFilters({ ...filters, 'GitHub Action': checked })
            }
          >
            GitHub Action
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters['Config File']}
            onCheckedChange={(checked: boolean) =>
              setFilters({ ...filters, 'Config File': checked })
            }
          >
            Config File
          </DropdownMenuCheckboxItem>
        </PlatformMenu>
      </p>
      {!options.some(matchesPlatform) && (
        <p className="callout">
          {active.length
            ? 'No options match this filter.'
            : 'Select a platform above to see its options.'}
        </p>
      )}
      {options.map((option) => (
        <ConfigOption key={option.option} {...option} filtered={!matchesPlatform(option)} />
      ))}
    </>
  );
};
