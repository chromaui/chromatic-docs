import { css } from '@emotion/react';

export const link = css`
  a,
  .link {
    text-decoration: none;

    &:hover {
      cursor: pointer;
    }

    &:link,
    &:visited {
      color: var(--article-link);
    }
  }

  a[href]:not([role='tab'], .autolink-header, .button, .anchorjs-link) {
    text-underline-offset: 3px;
    text-decoration-thickness: 1px;

    *:is(b, strong, code) {
      color: inherit;
    }

    &:is(:hover, :focus-visible) {
      text-decoration-line: underline;
    }

    &:hover {
      color: var(--heading);
    }

    &:focus-visible {
      outline-offset: 4px;
      border-radius: 3px;
    }
  }

  .link {
    display: inline-block;

    &.primary {
      color: var(--article-link);
      &:link,
      &:visited {
        color: var(--article-link);
      }
      &:active {
        color: #059dfd;
      }
    }
    &.secondary {
      color: #fc521f;
      &:link,
      &:visited {
        color: #fc521f;
      }
      &:active {
        color: #fc3f06;
      }
    }
    &.tertiary {
      color: var(--muted);
      &:link,
      &:visited {
        color: var(--muted);
      }
      &:active {
        color: #595959;
      }
    }

    //When a link is on a dark background
    &.inverse {
      color: #fff;
      &:link,
      &:visited {
        color: #fff;
      }
      &:hover {
        color: #f8f8f8;
      }
      &:active {
        color: #ccc;
      }
    }

    &.inverse-alt {
      color: fade(#fff, 70%);
      &:link,
      &:visited {
        color: fade(#fff, 70%);
      }
      &:hover {
        color: fade(#fff, 100%);
      }
      &:active {
        color: #ccc;
      }
    }

    &.with-icon {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
    }

    > [class*='icon-'] {
      font-size: 80%;
      display: inline-block;
      margin-right: 0.25em;
      vertical-align: baseline;
    }
  }
`;
