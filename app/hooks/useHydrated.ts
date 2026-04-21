import { useEffect, useState } from "react";

/**
 * `true` only after the first client effect — avoids SSR/hydration mismatch where
 * `useSyncExternalStore` server snapshots (e.g. no JWT) differ from `localStorage`.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      setHydrated(true);
    }, 0);
    return () => {
      clearTimeout(id);
    };
  }, []);
  return hydrated;
}
