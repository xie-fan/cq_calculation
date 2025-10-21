export type Config = {
  maxLevel: number;
  defaultRatio: number;
  perLevelRatio: Record<number, number | undefined>;
  perLevelCoin: Record<number, number | undefined>;
};

export type Inputs = {
  targetLevel: number;
  desired: number;
  inventory: Record<number, number>;
};

export type Result = {
  sufficient: boolean;
  upgrades: Record<number, number>;
  totalCoins: number;
  needAtLevel1: number;
};

export type LevelDetail = {
  level: number;
  need: number;
  inventory: number;
  upgrades: number; // for level >= 2, number of (level-1)->level upgrades; 0 for level 1
  leftover: number; // inventory - used
  shortfall: number; // max(0, need - inventory)
};

export type SupplementSuggestion = {
  level: number;
  add: number; // how many to add at this level
  attainable: boolean; // true if adding this much meets target, false if even adding all possible at this level alone won't suffice
};
