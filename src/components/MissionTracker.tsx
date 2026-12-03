import { Check, Trophy } from "lucide-react";

export type Mission = { id: string; label: string; done: boolean; xp: number };

export function MissionTracker({ missions }: { missions: Mission[] }) {
  const total = missions.reduce((s, m) => s + m.xp, 0);
  const earned = missions.filter((m) => m.done).reduce((s, m) => s + m.xp, 0);
  const level = missions.filter((m) => m.done).length + 1;
  const pct = total ? Math.round((earned / total) * 100) : 0;
  return (
    <section className="sf-missions" aria-label="Inspection missions">
      <div className="sf-missions-head">
        <span className="sf-level"><Trophy aria-hidden="true" size={14} /> LVL {level}</span>
        <span className="sf-xp">{earned} / {total} XP</span>
      </div>
      <div className="sf-xp-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Mission progress">
        <span style={{ width: `${pct}%` }} />
      </div>
      <ul className="sf-mission-list">
        {missions.map((m) => (
          <li key={m.id} data-done={m.done}>
            <span className="sf-mission-check" aria-hidden="true">{m.done ? <Check size={11} /> : null}</span>
            <span className="sf-mission-label">{m.label}</span>
            <span className="sf-mission-xp">+{m.xp}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
