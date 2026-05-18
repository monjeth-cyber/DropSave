import { useEffect } from 'react';
import { pollProducts } from '../services/polling';

/**
 * Starts price polling immediately and then repeats every `intervalMs` ms.
 * Cleans up the interval when the component unmounts or `intervalMs` changes.
 */
export function usePolling(intervalMs: number) {
  useEffect(() => {
    pollProducts();
    const id = setInterval(pollProducts, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}
