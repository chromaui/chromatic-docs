import React from 'react';
import {
  color,
  fontFamily,
  fontSize,
  HStack,
  spacing,
  Text as TetraText,
  VStack,
} from '@chromatic-com/tetra';
import styled from '@emotion/styled';
import type {
  ConfigOption as ConfigOptionType,
  SupportedType,
} from '../../../chromatic-config/generate-schema';
import { optionSlug } from './optionSlug';
import { shouldShowOptionKey } from './shouldShowOptionKey';

const Text = styled(TetraText)`
  color: inherit;
`;

const Name = styled.h3`
  font-family: ${fontFamily.mono};
  color: var(--heading);
  && {
    margin: 0 0 ${spacing[1]} 0;
  }

  & > a.anchorjs-link {
    width: 14px;
    height: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const FormattedType = ({ value }: { value: string | string[] }) => {
  if (value === 'array of glob') {
    return (
      <>
        <code>string | string[]</code>{' '}
        <Text as="span" variant="body14">
          (glob)
        </Text>
      </>
    );
  }

  if (Array.isArray(value)) {
    return (
      <code>
        {value.map((t, idx) => {
          return (
            <React.Fragment key={t}>
              {t}
              {idx < value.length - 1 && ' | '}
            </React.Fragment>
          );
        })}
      </code>
    );
  }

  return <code>{value}</code>;
};

const ConfigOptionContainer = styled(VStack)`
  margin-top: ${spacing[12]};
  margin-bottom: ${spacing[12]};

  /* A fragment link reveals just its destination without resetting the filter. */
  &[data-filtered]:not(:has(.config-option:target)) {
    display: none;
  }
`;

const Item = styled(HStack)``;

const Tag = styled.div<{ type: SupportedType }>`
  padding: ${spacing[1]} ${spacing[2]};
  font-size: ${fontSize[14]};
  font-family: ${fontFamily.mono};
  line-height: 1;
  border-radius: 4px;
  color: ${({ type }) => {
    if (type === 'GitHub Action') {
      return `light-dark(color-mix(in srgb, ${color.green600} 65%, black), ${color.green300})`;
    } else if (type === 'CLI') {
      return 'var(--link)';
    }

    return `light-dark(${color.purple600}, ${color.purple200})`;
  }};
  background-color: ${({ type }) => {
    if (type === 'GitHub Action') {
      return `light-dark(${color.green100}, color-mix(in srgb, ${color.green500} 12%, transparent))`;
    } else if (type === 'CLI') {
      return 'var(--selected)';
    }

    return `light-dark(${color.purple100}, color-mix(in srgb, ${color.purple300} 14%, transparent))`;
  }};
`;

export interface ConfigOptionProps extends ConfigOptionType {
  filtered?: boolean;
  supports: SupportedType[];
  // Render-time fields emitted by formatOption. Raw data (stories, direct
  // consumers) omits them: hasConfigKey defaults the Option row to showing,
  // and anchorId falls back to optionSlug(option).
  hasConfigKey?: boolean;
  anchorId?: string;
}

export const ConfigOption = ({
  name,
  option,
  shortFlag,
  flag,
  description,
  type,
  example,
  supports,
  hasConfigKey,
  anchorId,
  filtered,
  default: defaultValue,
}: ConfigOptionProps) => {
  const slug = anchorId ?? optionSlug(option);

  return (
    <ConfigOptionContainer data-filtered={filtered || undefined} gap={4} align="flex-start">
      <VStack gap={1} marginBottom={2}>
        <Name className="config-option" id={slug || undefined}>
          {name}
        </Name>
        {filtered && (
          <Text as="span" variant="body14">
            Outside your platform filter.{' '}
            <a
              href="#options"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLButtonElement>('#platform-filter button')
                    ?.focus({ preventScroll: true })
                );
              }}
            >
              Back to filters
            </a>
          </Text>
        )}
        <HStack align="center" gap={2}>
          {supports.map((type) => (
            <Tag key={type} type={type}>
              {type}
            </Tag>
          ))}
        </HStack>
      </VStack>
      <VStack gap={1} style={{ width: '100%' }}>
        {flag && (
          <HStack align="center">
            <Text fontWeight="bold" variant="body16">
              Flag:
            </Text>
            <div>
              <code>{flag}</code>{' '}
              {shortFlag && (
                <>
                  (<code>{shortFlag}</code>)
                </>
              )}
            </div>
          </HStack>
        )}
        {shouldShowOptionKey(supports) && hasConfigKey !== false && option && (
          <HStack align="center">
            <Text fontWeight="bold" variant="body16">
              Option:
            </Text>
            <code>{option}</code>
          </HStack>
        )}
        <HStack align="center">
          <Text fontWeight="bold" variant="body16">
            Type:
          </Text>
          <FormattedType value={type} />
        </HStack>
        {defaultValue && (
          <HStack align="center">
            <Text fontWeight="bold" variant="body16">
              Default:
            </Text>
            <div dangerouslySetInnerHTML={{ __html: defaultValue }} />
          </HStack>
        )}
        <Item align="center">
          <Text fontWeight="bold" variant="body16">
            Example:
          </Text>
          <div dangerouslySetInnerHTML={{ __html: example }} />
        </Item>
      </VStack>
      <div dangerouslySetInnerHTML={{ __html: description }} />
    </ConfigOptionContainer>
  );
};
