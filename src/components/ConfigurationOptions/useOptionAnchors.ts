import { useEffect } from 'react';

declare global {
  interface Window {
    anchors?: { add: (selector: string) => void };
  }
}

// Keep the server-rendered IDs when adding hover links to the generated headings.
export const useOptionAnchors = (renderedOptions: unknown[]) => {
  useEffect(() => {
    window.anchors?.add('.config-option');
  }, [renderedOptions]);
};
