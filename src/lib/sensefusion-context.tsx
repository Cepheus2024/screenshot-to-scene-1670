import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type SelectionContextValue = {
  driveId: string;
  sampleId: string;
  setDriveId: (driveId: string) => void;
  setSampleId: (sampleId: string) => void;
  clearSample: () => void;
};

const SelectionContext = createContext<SelectionContextValue | null>(null);
const STORAGE_KEY = "sensefusion.selection.v1";

export function SenseFusionProvider({ children }: { children: ReactNode }) {
  const [driveId, setDriveIdState] = useState("");
  const [sampleId, setSampleIdState] = useState("");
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
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ driveId, sampleId }));
  }, [driveId, hydrated, sampleId]);

  const value = useMemo<SelectionContextValue>(
    () => ({
      driveId,
      sampleId,
      setDriveId: (nextDriveId) => {
        setDriveIdState(nextDriveId);
        setSampleIdState("");
      },
      setSampleId: setSampleIdState,
      clearSample: () => setSampleIdState(""),
    }),
    [driveId, sampleId],
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSenseFusionSelection(): SelectionContextValue {
  const context = useContext(SelectionContext);
  if (!context) throw new Error("SenseFusionProvider is missing from the app root.");
  return context;
}