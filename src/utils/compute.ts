import { Config, Inputs, LevelDetail, Result, SupplementSuggestion } from '../types';

function getRatio(config: Config, i: number): number {
  const r = config.perLevelRatio[i];
  const v = (r == null || r <= 0 || !Number.isFinite(r)) ? config.defaultRatio : r;
  return Math.max(1, Math.floor(v));
}

function getCoin(config: Config, k: number): number {
  const c = config.perLevelCoin[k];
  if (c == null || c < 0 || !Number.isFinite(c)) return 0;
  return Math.floor(c);
}

function clampInt(n: number) {
  if (!Number.isFinite(n)) return 0;
  n = Math.floor(n);
  return n < 0 ? 0 : n;
}

export function computeUpgrades(config: Config, inputs: Inputs): Result {
  const target = Math.min(Math.max(2, inputs.targetLevel), config.maxLevel);
  const inv = (lvl: number) => clampInt(inputs.inventory[lvl] ?? 0);

  const need: Record<number, number> = {};
  const upgrades: Record<number, number> = {};

  need[target] = clampInt(inputs.desired);
  for (let j = target; j >= 2; j--) {
    const invJ = j < target ? inv(j) : 0; // inventory only for 1..target-1
    const needJ = need[j] ?? 0;
    const up = Math.max(0, needJ - invJ);
    upgrades[j] = up;
    const r = getRatio(config, j - 1);
    need[j - 1] = up * r;
  }

  const sufficient = inv(1) >= (need[1] ?? 0);
  let totalCoins = 0;
  for (let k = 2; k <= target; k++) {
    totalCoins += upgrades[k] * getCoin(config, k);
  }

  return {
    sufficient,
    upgrades,
    totalCoins,
    needAtLevel1: need[1] ?? 0,
  };
}

export function computeLevelDetails(config: Config, inputs: Inputs): LevelDetail[] {
  const target = Math.min(Math.max(2, inputs.targetLevel), config.maxLevel);
  const inv = (lvl: number) => clampInt(inputs.inventory[lvl] ?? 0);

  const need: Record<number, number> = {};
  const upgrades: Record<number, number> = {};

  need[target] = clampInt(inputs.desired);
  for (let j = target; j >= 2; j--) {
    const invJ = j < target ? inv(j) : 0;
    const needJ = need[j] ?? 0;
    const up = Math.max(0, needJ - invJ);
    upgrades[j] = up;
    const r = getRatio(config, j - 1);
    need[j - 1] = up * r;
  }

  const details: LevelDetail[] = [];
  for (let j = 1; j <= target; j++) {
    const invJ = j < target ? inv(j) : 0;
    const needJ = need[j] ?? (j === target ? clampInt(inputs.desired) : 0);
    const used = Math.min(invJ, needJ);
    details.push({
      level: j,
      need: needJ,
      inventory: invJ,
      upgrades: j >= 2 ? (upgrades[j] ?? 0) : 0,
      leftover: invJ > used ? (invJ - used) : 0,
      shortfall: Math.max(0, needJ - invJ),
    });
  }
  return details;
}

export function computeSupplementSuggestions(config: Config, inputs: Inputs): SupplementSuggestion[] {
  const target = Math.min(Math.max(2, inputs.targetLevel), config.maxLevel);
  const inv = (lvl: number) => clampInt(inputs.inventory[lvl] ?? 0);

  // Baseline pass
  const need: Record<number, number> = {};
  const upgrades: Record<number, number> = {};
  need[target] = clampInt(inputs.desired);
  for (let j = target; j >= 2; j--) {
    const invJ = j < target ? inv(j) : 0;
    const needJ = need[j] ?? 0;
    const up = Math.max(0, needJ - invJ);
    upgrades[j] = up;
    const r = getRatio(config, j - 1);
    need[j - 1] = up * r;
  }

  const baseNeed1 = need[1] ?? 0;
  const inv1 = inv(1);
  const deficiency = Math.max(0, baseNeed1 - inv1);

  const suggestions: SupplementSuggestion[] = [];
  if (deficiency === 0) {
    for (let m = 1; m < target; m++) {
      suggestions.push({ level: m, add: 0, attainable: true });
    }
    return suggestions;
  }

  // Precompute prefix product P[m] = product_{t=1..m-1} ratio[t], with P[1]=1
  const prefixProd: number[] = [];
  prefixProd[1] = 1;
  for (let j = 2; j <= target; j++) {
    prefixProd[j] = prefixProd[j - 1] * getRatio(config, j - 1);
  }

  // need[m] was computed already
  for (let m = 1; m < target; m++) {
    if (m === 1) {
      suggestions.push({ level: 1, add: deficiency, attainable: true });
      continue;
    }
    const P = prefixProd[m];
    const needM = need[m] ?? 0; // demand at level m coming from higher levels
    const invM = inv(m);
    const dM = Math.max(0, needM - invM);
    const maxReductionAtL1 = dM * P;
    if (deficiency <= maxReductionAtL1) {
      const add = Math.ceil(deficiency / P);
      suggestions.push({ level: m, add, attainable: true });
    } else {
      // Even eliminating all upgrades at m is not enough
      suggestions.push({ level: m, add: dM, attainable: false });
    }
  }
  return suggestions;
}
