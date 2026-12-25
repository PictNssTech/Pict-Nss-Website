import { useCallback, useEffect, useRef, useState } from 'react';
import useAsync from './useAsync';
import useListParams from './useListParams';

/**
 * A list shown one group at a time.
 *   load(filters, page, perPage)  resolves to { items, total }
 * The number of the group is kept in the address (?page=2), so the Back button returns to it.
 * Groups already seen are kept, so going back to one loads nothing.
 */
const usePages = (load, filters, perPage) => {
  const [params, setParams] = useListParams();
  const page = Math.max(1, parseInt(params.page, 10) || 1);

  const seen = useRef(new Map());
  const loadGroup = useCallback(
    async (key) => {
      if (!seen.current.has(key)) seen.current.set(key, await load(...JSON.parse(key)));
      return seen.current.get(key);
    },
    [load]
  );
  const { loading, error, data } = useAsync(loadGroup, JSON.stringify([filters, page, perPage]));

  // The last group stays in view until the next one arrives
  const last = useRef({ items: [], total: 0, page, ready: false });
  if (data) last.current = { ...data, page, ready: true };

  const setPage = (number) => setParams({ ...params, page: number > 1 && number });

  // An address with a number that is too high opens the last group
  const lastPage = data ? Math.max(1, Math.ceil(data.total / perPage)) : page;
  useEffect(() => {
    if (page > lastPage) setPage(lastPage);
  });

  return { ...last.current, perPage, setPage, loading, error };
};

// Phones show fewer cards at a time than larger screens
export const useCardCount = (phone, larger) =>
  useState(() => (window.matchMedia('(min-width: 640px)').matches ? larger : phone))[0];

export default usePages;
