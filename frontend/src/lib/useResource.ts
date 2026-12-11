import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

/** Loads a GET endpoint and lets the caller reload it after a change. */
export function useResource<T>(path: string) {
  const { request } = useAuth();
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false; // ignore answers to superseded requests
    setError('');
    request<T>(path).then(
      (result) => !stale && setData(result),
      (cause: Error) => {
        if (stale) return;
        setData(undefined); // never show old results beside a new error
        setError(cause.message);
      },
    );
    return () => {
      stale = true;
    };
  }, [request, path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
