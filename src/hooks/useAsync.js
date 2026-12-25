import { useEffect, useState } from 'react';

// Runs load(key) whenever key changes, and ignores answers that arrive too late
const useAsync = (load, key) => {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true });
    load(key)
      .then((data) => !cancelled && setState({ loading: false, data }))
      .catch((error) => !cancelled && setState({ loading: false, error }));
    return () => {
      cancelled = true;
    };
  }, [load, key]);

  return state;
};

export default useAsync;
