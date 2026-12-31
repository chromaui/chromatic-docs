import { typography, fontWeight } from '@chromatic-com/tetra';
import { css } from '@emotion/react';

export const formatting = css`
  ${typography.body16}
  color: var(--tetra-color-slate200);

  *:is(b, strong, dt) {
    color: var(--heading);
    font-weight: ${fontWeight.bold};
  }

  hr {
    margin: 32px 0;
  }

  h1 {
    font-size: 2rem;
    line-height: 2.5rem;
    margin-bottom: 0.75rem;
  }

  h2 {
    ${typography.heading24}
    line-height: 1.75rem;
    margin: 3rem 0 0.75rem;
  }

  h3 {
    ${typography.heading20}
    line-height: 1.75rem;
    margin: 2.5rem 0 0.5rem;
  }

  h4,
  h5,
  h6 {
    ${typography.heading16}
    line-height: 1.75rem;
    margin: 2rem 0 0.5rem;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: var(--heading);
    text-wrap: pretty;
    font-weight: ${fontWeight.bold};

    & + * {
      margin-top: 0 !important;
    }

    a.autolink-header {
      width: 14px;
      height: 14px;
      margin-left: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.2s ease-in-out;
      opacity: 0;
    }

    .visually-hidden {
      border: 0;
      clip: rect(0 0 0 0);
      height: auto;
      margin: 0;
      overflow: hidden;
      padding: 0;
      position: absolute;
      width: 1px;
      white-space: nowrap;
    }

    &:hover {
      a.autolink-header {
        opacity: 1;
      }
    }
  }

  h1 a.autolink-header {
    display: none;
  }

  /* The docs wrapper uses display: contents, so keep block margins collapsible. */
  [data-llms-article] {
    /* Leave code, tables and product screenshots the full workspace. */
    *:is(p, ul, ol, dl, blockquote, summary, .aside, .callout):not(
        :has(img, video, iframe, pre, table)
      ) {
      max-width: 44rem;
    }

    > p + p {
      margin-top: 20px;
    }

    > p:has(> img:only-child) {
      margin-block: 48px;
    }

    > :is(p, ol, ul) + :is(ol, ul, pre, table) {
      margin-top: 16px;
    }

    > :is(figure, table) + p {
      margin-top: 28px;
    }
  }

  *:is(p, li, dd, .aside) {
    text-wrap: pretty;
  }

  p {
    margin: 1rem 0;
    overflow-wrap: anywhere;
    position: relative;

    &:first-of-type:not(:only-of-type) {
      margin-top: 0;
    }
    &:only-of-type {
      margin: 0;
    }
  }

  /* In a tab panel, the paragraph after an aside is often the panel's first
     paragraph, so the first-of-type rule above zeroes its top margin. Keep the
     gap an aside gets outside tabs. */
  [role='tabpanel'] > .aside + p {
    margin-top: 1rem;
  }

  figure {
    clear: both;
    margin: 1em 0;

    figcaption {
      margin-top: 12px;
      font-size: 14px;
      line-height: 20px;
      text-align: center;
      color: var(--muted);
    }
  }

  img {
    display: inline-block;
    max-width: 100%;
    position: relative;
    vertical-align: top;
    height: auto;

    &.alignright {
      float: right;
      margin-right: 0;
    }

    &.alignleft {
      float: left;
      margin-left: 0;
    }

    &.aligncenter {
      display: block;
      margin-bottom: 1em;
      margin-left: auto;
      margin-right: auto;
      margin-top: 1em;
    }

    &.inline-icon {
      padding: 0;
      height: 1em;
      width: auto;
      align-self: center;
    }
  }

  img.zoomable {
    border-radius: 6px;

    &:hover {
      outline: 2px solid var(--link);
      outline-offset: 2px;
    }
  }

  img.diagram {
    display: block;
    background: #f8f8f8;
    padding: 1rem;
    width: 100%;
    height: auto;
  }

  p:has(> img.diagram) + .aside {
    margin-top: 1rem;
  }

  blockquote {
    border-left: 2px solid color-mix(in srgb, var(--muted) 65%, transparent);
    color: var(--heading);
    margin: 24px 0;
    padding-left: 18px;
    font-size: 18px;
    line-height: 28px;
  }

  ol,
  ul {
    list-style-position: outside;
    margin: 16px 0 24px;
    padding-left: 24px;
  }

  ol[type='a'] {
    list-style-type: lower-alpha;
  }

  li + li {
    margin-top: 8px;
  }

  li li + li {
    margin-top: 4px;
  }

  li:has(> :is(ul, ol, pre, p + p)) + li,
  li + li:has(> :is(pre, p + p)) {
    margin-top: 16px;
  }

  li > :is(ul, ol) {
    margin: 4px 0 0;
  }

  li > ul {
    list-style-type: circle;
  }

  li > p {
    margin: 0;
  }

  li > p + p,
  li > pre,
  li > :is(pre, ul, ol) + p {
    margin-top: 8px;
  }

  .table-scroll {
    overflow: auto;
  }

  dl {
    margin: 24px 0;
  }

  dt:not(:first-child) {
    margin-top: 24px;
  }

  dd {
    margin: 4px 0 0;
  }

  table {
    font-size: 14px;
    line-height: 22px;
    border-collapse: separate;
    border-spacing: 0;
    width: 100%;
    margin: 24px 0;
    overflow-wrap: break-word;
  }

  table :is(code, a) {
    overflow-wrap: anywhere;
  }

  table :is(th, td) {
    vertical-align: top;
    text-align: left;
    padding: 12px 16px;
  }

  table td {
    border-bottom: 1px solid var(--line);
  }

  table th {
    background: var(--subtle);
    color: var(--heading);
    font-weight: ${fontWeight.bold};
  }

  table > :is(thead, tbody:first-child) > tr:first-child {
    > th:first-child {
      border-start-start-radius: 6px;
    }

    > th:last-child {
      border-start-end-radius: 6px;
    }
  }

  #incompatible-option-combinations + p + table th:first-child {
    width: 34%;
  }

  td p + p {
    margin-top: 8px;
  }

  .aside,
  .callout {
    ${typography.body14}
    color: var(--text);
    line-height: 22px;
    margin: 24px 0;
  }

  .aside > p:has(> strong:first-child > code) {
    ${typography.body16}

    code {
      display: inline-block;
      max-width: 100%;
    }

    > strong:first-child::after {
      content: '';
      display: block;
      margin-bottom: 4px;
    }
  }

  .callout {
    border-left: 2px solid var(--link);
    padding-left: 12px;
  }

  video {
    max-width: 100%;
  }

  details {
    margin: 24px 0;

    h1,
    h2,
    h3,
    h4 {
      display: inline;
    }

    &:has(+ details) {
      margin-bottom: 0;
    }

    & + details {
      margin-top: 12px;
    }
  }

  details > summary {
    position: relative;
    list-style: none;
    padding-left: 20px;
    cursor: pointer;
    color: var(--link);

    &::before {
      content: '';
      position: absolute;
      top: 10px;
      left: 2px;
      width: 6px;
      height: 6px;
      border: solid var(--muted);
      border-width: 1px 1px 0 0;
      transform: rotate(45deg);
    }
  }

  details[open] {
    position: relative;

    &:before {
      border-left: 1px solid var(--line);
      content: '';
      height: 100%;
      left: 4px;
      position: absolute;
      top: calc(28px + 1em);
      height: calc(100% - 2.4rem);
    }

    > summary {
      margin-bottom: 1em;

      &::before {
        transform: rotate(135deg);
      }
    }
    > summary ~ * {
      margin-left: 20px;
    }
  }

  details > summary::-webkit-details-marker {
    display: none;
  }

  details > video,
  details > img,
  details > table {
    max-width: calc(100% - 20px);
  }

  // Highlight jump link when it's clicked
  *:target {
    animation: highlight 1.5s ease-out;
    border-radius: 5px;
  }

  @keyframes highlight {
    from {
      background-color: #1ea7fd30;
    }
    to {
      background-color: transparent;
    }
  }
`;
