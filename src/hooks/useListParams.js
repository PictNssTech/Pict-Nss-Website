import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * The choices made on a list page, kept in the address: ?year=2025&page=2
 * Changing them replaces the address, and the page stays where it was scrolled to.
 */
const useListParams = () => {
  const [params, setParams] = useSearchParams();
  const change = useCallback(
    (values) => {
      const chosen = Object.entries(values).filter(([, value]) => value);
      setParams(chosen, { replace: true, state: { keepScroll: true } });
    },
    [setParams]
  );
  return [Object.fromEntries(params), change];
};

export default useListParams;
