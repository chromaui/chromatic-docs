import { css } from '@emotion/react';
import { fontFamily } from '@chromatic-com/tetra';

export const syntaxHighlighting = css`
  [data-remark-code-title] {
    margin-top: 1.5rem;
    border-bottom: 1px solid var(--line);
    padding: 0.75rem 1.5rem;
    font-size: 14px;
    font-family: ${fontFamily.mono};
    line-height: 1;
    background: var(--subtle);
    color: var(--muted);
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;

    & + pre {
      margin-top: 0;
      border-top-left-radius: 0;
      border-top-right-radius: 0;
    }
  }

  div[class*='language-'] {
    margin: 1.5em 0;

    & + .aside {
      margin-top: -0.5rem;
    }
  }

  pre {
    padding: 1.5em;
    margin: 1.5em 0;

    code {
      display: inline-block;
    }

    & + .aside {
      margin-top: -0.5rem;
    }
  }

  pre.astro-code {
    /* The local layer covers the edge cue when the last column is visible. */
    --code-bg: color-mix(in srgb, var(--canvas) 74%, black);
    background:
      linear-gradient(var(--code-bg), var(--code-bg)) right / 24px 100% no-repeat local,
      linear-gradient(to right, transparent, var(--line)) right / 20px 100% no-repeat scroll,
      var(--code-bg) !important;
    box-shadow: inset 0 0 0 1px var(--line);
    position: relative;
  }

  /* Give long lines a visible scroll thumb where custom scrollbars are supported. */
  .astro-code::-webkit-scrollbar {
    height: 8px;
  }

  .astro-code::-webkit-scrollbar-thumb {
    background: var(--muted);
    border-radius: 4px;
  }

  .astro-code code {
    --copy-space: 2rem;
    background-color: transparent;
    min-width: 100%;
    padding-right: var(--copy-space);
  }

  .astro-code:is([data-language='text'], [data-language='plaintext']) {
    grid-template-columns: minmax(0, 1fr);
    white-space: pre-wrap;
  }

  /* Carry the line color behind the copy control while keeping the text clear. */
  .astro-code code :is(.diff, .highlighted) {
    display: inline-block;
    width: calc(100% + 48px + var(--copy-space));
    padding: 0 calc(24px + var(--copy-space)) 0 24px;
    margin: 0 calc(-24px - var(--copy-space)) 0 -24px;
    transition: background-color 0.5s;
  }

  .astro-code code .diff::before {
    position: absolute;
    left: 12px;
  }

  .astro-code code .diff.remove {
    background-color: #d73a4922;
  }

  .astro-code code .diff.remove::before {
    color: light-dark(#b31d28, var(--tetra-color-pink300));
    content: '-';
    transform: translateX(-6px);
  }

  .astro-code code .diff.add {
    background-color: #34d05822;
  }

  .astro-code code .diff.add::before {
    color: light-dark(#22863a, var(--tetra-color-green400));
    content: '+';
    transform: translateX(-6px);
  }

  .astro-code code .highlighted {
    z-index: 2;
    background-color: var(--selected);
  }

  /* Code combination with asides */
  code-snippet-tabs {
    [role='tabpanel'] > [data-remark-code-title]:first-child {
      margin-top: 0;
      border-radius: 0;
    }

    pre {
      margin-top: 0;
      border-top-left-radius: 0;
      border-top-right-radius: 0;
    }

    & + .aside {
      margin-top: -0.5rem;
    }
  }

  .callout:has(+ pre.astro-code) {
    margin-bottom: -1.5rem;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border-bottom: none;
  }

  .callout + pre.astro-code {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
    border: 1px solid var(--line);
  }
`;
