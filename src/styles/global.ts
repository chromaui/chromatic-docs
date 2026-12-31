import { color, cssVariables } from '@chromatic-com/tetra';

export const globalStyles = /*css*/ `
  ${cssVariables}

  :root {
    --canvas: ${color.slate900};
    --heading: ${color.white};
    --text: ${color.slate300};
    --muted: ${color.slate400};
    --link: ${color.blue300};
    --article-link: ${color.blue400};
    --line: ${color.whiteTr10};
    --subtle: ${color.whiteTr05};
    --selected: ${color.blueTr10};
  }

  html {
    color-scheme: dark;
  }

  :focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
  }

  .skip-link {
    position: fixed;
    top: 12px;
    left: 32px;
    z-index: 100;
    padding: 8px 12px;
    background: var(--canvas);
    color: var(--heading);
    border-radius: 4px;
    transform: translateY(-200%);
  }

  .skip-link:focus {
    transform: none;
  }

  @media (width < 1100px) {
    .skip-outline { display: none; }
  }

  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    -webkit-tap-highlight-color: transparent; /* For some Androids */
  }

  html {
    scroll-padding-top: 2rem;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  html,
  body {
    font-family: "Nunito Sans", "Helvetica Neue", Helvetica, Arial,
      sans-serif;
    background: var(--canvas);
    color: var(--text);
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
`;
