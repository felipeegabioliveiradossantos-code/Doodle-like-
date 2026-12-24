export type MetaProgress = {
  ink: number;
  lifetimeKills: number;
  bestWave: number;
  unlocked: string[];
  completedRuns: number;
  purchases: string[];
};

export const DEFAULT_META: MetaProgress = {
  ink: 0,
  lifetimeKills: 0,
  bestWave: 0,
  unlocked: [],
  completedRuns: 0,
  purchases: [],
};

export const PERMANENT_UNLOCKS = [
  { id: "golden-margin", title: "Margem dourada", description: "Tema de caderno desbloqueado ao alcançar a etapa 3.", wave: 3 },
  { id: "star-stamp", title: "Carimbo de estrela", description: "Emblema desbloqueado após 50 rabiscos.", kills: 50 },
  { id: "ink-master", title: "Mestre da tinta", description: "Selo especial ao alcançar a etapa 5.", wave: 5 },
] as const;

const safeCount = (value: unknown) => { const number = Number(value); return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0; };

export function parseMeta(raw: string | null): MetaProgress {
  if (!raw) return { ...DEFAULT_META };
  try {
    const value = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      ink: safeCount(value.ink),
      lifetimeKills: safeCount(value.lifetimeKills),
      bestWave: safeCount(value.bestWave),
      unlocked: Array.isArray(value.unlocked) ? [...new Set(value.unlocked.filter((id): id is string => typeof id === "string" && PERMANENT_UNLOCKS.some(item => item.id === id)))] : [],
      completedRuns: safeCount(value.completedRuns),
      purchases: Array.isArray(value.purchases) ? [...new Set(value.purchases.filter((id): id is string => typeof id === 'string' && PERMANENT_SHOP.some(item => item.id === id)))] : [],
    };
  } catch {
    return { ...DEFAULT_META };
  }
}

export const PERMANENT_SHOP = [
  { id: 'reinforced-paper', title: 'Papel reforçado', description: '+15 de vida máxima no início de cada partida.', cost: 20 },
  { id: 'ink-magnet', title: 'Ímã de tinta', description: 'Atrai cristais de uma distância maior.', cost: 25 },
  { id: 'quick-sketch', title: 'Traço ligeiro', description: 'Movimento um pouco mais rápido desde o começo.', cost: 30 },
] as const;

export function purchaseUpgrade(meta: MetaProgress, id: string): MetaProgress {
  const item = PERMANENT_SHOP.find(entry => entry.id === id);
  if (!item || meta.purchases.includes(id) || meta.ink < item.cost) return meta;
  return { ...meta, ink: meta.ink - item.cost, purchases: [...meta.purchases, id] };
}

export function settleRun(meta: MetaProgress, run: { kills: number; wave: number }): MetaProgress {
  const runKills = Number.isFinite(run.kills) ? Math.max(0, Math.floor(run.kills)) : 0;
  const runWave = Number.isFinite(run.wave) ? Math.max(1, Math.floor(run.wave)) : 1;
  const lifetimeKills = meta.lifetimeKills + runKills;
  const bestWave = Math.max(meta.bestWave, runWave);
  const newlyUnlocked = PERMANENT_UNLOCKS
    .filter(item => !meta.unlocked.includes(item.id))
    .filter(item => ("kills" in item ? lifetimeKills >= item.kills : bestWave >= item.wave))
    .map(item => item.id);
  return {
    ink: meta.ink + Math.max(1, Math.floor(runKills / 5) + runWave * 2),
    lifetimeKills,
    bestWave,
    unlocked: [...meta.unlocked, ...newlyUnlocked],
    completedRuns: meta.completedRuns + 1,
    purchases: [...meta.purchases],
  };
}
