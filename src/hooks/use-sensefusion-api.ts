import { useCallback, useEffect, useState } from "react";

import { isApiConfigured, requestApiJson, SenseFusionApiError } from "@/lib/sensefusion-api";

export type ApiResource<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
};

type ResourceSnapshot<T> = {
  path: string | null;
  data: T | null;
  loading: boolean;
  error: string | null;
};

export function useSenseFusionApi<T>(path: string | null): ApiResource<T> {
  const [requestNumber, setRequestNumber] = useState(0);
  const [snapshot, setSnapshot] = useState<ResourceSnapshot<T>>({
    path: null,
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!path || !isApiConfigured) {
      setSnapshot({ path, data: null, loading: false, error: null });
      return;
    }

    const controller = new AbortController();
    let active = true;
    setSnapshot({ path, data: null, loading: true, error: null });

    void requestApiJson<T>(path, { signal: controller.signal })
      .then((data) => {
        if (active) setSnapshot({ path, data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        const message =
          error instanceof SenseFusionApiError
            ? error.message
            : "The requested service data could not be loaded.";
        setSnapshot({ path, data: null, loading: false, error: message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [path, requestNumber]);

  const retry = useCallback(() => setRequestNumber((current) => current + 1), []);
  const matchesPath = snapshot.path === path;

  return {
    data: matchesPath ? snapshot.data : null,
    loading: Boolean(path && isApiConfigured && (!matchesPath || snapshot.loading)),
    error: matchesPath ? snapshot.error : null,
    retry,
  };
}