'use client';

export { useCognitiveLoad } from './cognitive/useCognitiveLoad';

/**
 * Backwards-compatible barrel for modules importing from
 * `@/hooks/useCognitiveLoad`. The canonical implementation
 * lives in `hooks/cognitive/useCognitiveLoad`.
 */
const useCognitiveLoadDefault = () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { useCognitiveLoad } = require('./cognitive/useCognitiveLoad') as {
    useCognitiveLoad: () => unknown;
  };
  return useCognitiveLoad();
};

export default useCognitiveLoadDefault;
