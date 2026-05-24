import {useCallback, useEffect, useRef, useState} from 'react';
import {loadJson, saveJson} from '../storage/jsonStorage';

type Setter<T> = T | ((previous: T) => T);

export function usePersistentState<T>(key: string, fallback: T) {
  const fallbackRef = useRef(fallback);
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;

    loadJson(key, fallbackRef.current).then(nextValue => {
      if (alive) {
        setValue(nextValue);
        setReady(true);
      }
    });

    return () => {
      alive = false;
    };
  }, [key]);

  const setPersistedValue = useCallback(
    (next: Setter<T>) => {
      setValue(previous => {
        const resolved =
          typeof next === 'function'
            ? (next as (value: T) => T)(previous)
            : next;
        saveJson(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, setPersistedValue, ready] as const;
}
