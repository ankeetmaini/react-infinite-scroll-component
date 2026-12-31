import { useCallback, useEffect, useRef, useState } from 'react';

type LoadState = 'idle' | 'loading' | 'failed';

export function useLoadMore(next: () => unknown, dataLength: number) {
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const activeLoad = useRef<object | null>(null);
  const nextRef = useRef(next);
  nextRef.current = next;

  useEffect(() => {
    setLoadState('idle');
    return () => {
      // Ignore rejections after new data arrives or the list unmounts.
      activeLoad.current = null;
    };
  }, [dataLength]);

  const loadMore = useCallback(() => {
    if (activeLoad.current) return;
    const load = {};
    activeLoad.current = load;
    setLoadState('loading');

    const onFailure = () => {
      if (activeLoad.current !== load) return;
      activeLoad.current = null;
      setLoadState('failed');
    };

    try {
      // Success still waits for dataLength to change before accepting a new load.
      const result = nextRef.current();
      if (result != null) Promise.resolve(result).catch(onFailure);
    } catch (error) {
      onFailure();
      throw error;
    }
  }, []);

  return { loadState, loadMore };
}
