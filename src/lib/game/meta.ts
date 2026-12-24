export type MetaProgress = {
  ink: number;
  lifetimeKills: number;
  bestWave: number;
  unlocked: string[];
  completedRuns: number;
};

export const DEFAULT_META: MetaProgress = {
  ink: 0,
  lifetimeKills: 0,
  bestWave: 0,
  unlocked: [],
  completedRuns: 0,
};

export const PERMANENT_UNLOCKS = [
  { id: "golden-margin", title: "Margem dourada", description: "Tema de caderno desbloqueado ao alcançar a etapa 3.", wave: 3 },
  { id: "star-stamp", title: "Carimbo de estrela", description: "Emblema desbloqueado após 50 rabiscos.", kills: 50 },
  { id: "ink-master", title: "Mestre da tinta", description: "Selo especial ao alcançar a etapa 5.", wave: 5 },
] as const;

export function parseMeta(raw: string | null): MetaProgress {
  if (!raw) return { ...DEFAULT_META };
  try {
    const value = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      ink: Math.max(0, Number(value.ink) || 0),
      lifetimeKills: Math.max(0, Number(value.lifetimeKills) || 0),
      bestWave: Math.max(0, Number(value.bestWave) || 0),
      unlocked: Array.isArray(value.unlocked) ? value.unlocked.filter((id): id is string => typeof id === "string") : [],
      completedRuns: Math.max(0, Number(value.completedRuns) || 0),
    };
  } catch {
    return { ...DEFAULT_META };
  }
}

export function settleRun(meta: MetaProgress, run: { kills: number; wave: number }): MetaProgress {
  const lifetimeKills = meta.lifetimeKills + Math.max(0, Math.floor(run.kills));
  const bestWave = Math.max(meta.bestWave, Math.max(1, Math.floor(run.wave)));
  const newlyUnlocked = PERMANENT_UNLOCKS
    .filter(item => !meta.unlocked.includes(item.id))
    .filter(item => ("kills" in item ? lifetimeKills >= item.kills : bestWave >= item.wave))
    .map(item => item.id);
  return {
    ink: meta.ink + Math.max(1, Math.floor(run.kills / 5) + Math.max(1, Math.floor(run.wave)) * 2),
    lifetimeKills,
    bestWave,
    unlocked: [...meta.unlocked, ...newlyUnlocked],
    completedRuns: meta.completedRuns + 1,
  };
}
