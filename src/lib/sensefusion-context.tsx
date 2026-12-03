import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type SelectionContextValue = {
  driveId: string;
  sampleId: string;
  runId: string;
  setDriveId: (driveId: string) => void;
  setSampleId: (sampleId: string) => void;
  setRunId: (runId: string) => void;
  clearSample: () => void;
};

const SelectionContext = createContext<SelectionContextValue | null>(null);
const STORAGE_KEY = "sensefusion.selection.v1";

export function SenseFusionProvider({ children }: { children: ReactNode }) {
  const [driveId, setDriveIdState] = useState("");
  const [sampleId, setSampleIdState] = useState("");
  const [runId, setRunId] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (typeof parsed === "object" && parsed !== null) {
          const selection = parsed as Record<string, unknown>;
          if (typeof selection["driveId"] === "string") setDriveIdState(selection["driveId"]);
          if (typeof selection["sampleId"] === "string") setSampleIdState(selection["sampleId"]);
          if (typeof selection["runId"] === "string") setRunId(selection["runId"]);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ driveId, sampleId, runId }));
  }, [driveId, hydrated, runId, sampleId]);

  const value = useMemo<SelectionContextValue>(
    () => ({
      driveId,
      sampleId,
      runId,
      setDriveId: (nextDriveId) => {
        setDriveIdState(nextDriveId);
        setSampleIdState("");
      },
      setSampleId: setSampleIdState,
      setRunId,
      clearSample: () => setSampleIdState(""),
    }),
    [driveId, runId, sampleId],
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSenseFusionSelection(): SelectionContextValue {
  const context = useContext(SelectionContext);
  if (!context) throw new Error("SenseFusionProvider is missing from the app root.");
  return context;
}