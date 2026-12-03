import { BrainCircuit, CircleHelp, Eye, Minus } from "lucide-react";

export type EvidenceKind = "observed" | "inferred" | "uncertain" | "unavailable";

export function evidenceKind(value: unknown): EvidenceKind {
  const state = String(value ?? "").toLowerCase();
  if (state.includes("observ") || state.includes("direct") || state.includes("measured")) return "observed";
  if (state.includes("uncertain") || state.includes("uncalibrated")) return "uncertain";
  if (state.includes("infer") || state.includes("estimat") || state.includes("predict")) return "inferred";
  return "unavailable";
}

const LABELS: Record<EvidenceKind, string> = {
  observed: "Observed",
  inferred: "Inferred",
  uncertain: "Uncertain",
  unavailable: "Not classified",
};

export function EvidenceBadge({ kind, label }: { kind: EvidenceKind; label?: string }) {
  const Icon = kind === "observed" ? Eye : kind === "inferred" ? BrainCircuit : kind === "uncertain" ? CircleHelp : Minus;
  return (
    <span className="sf-evidence-badge" data-kind={kind}>
      <Icon size={12} aria-hidden="true" />
      {label ?? LABELS[kind]}
    </span>
  );
}
