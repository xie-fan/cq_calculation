import { ChangeEvent } from 'react';
import { Config, Inputs } from '../types';

function toNonNegInt(n: number, fallback = 0) {
  if (!Number.isFinite(n)) return fallback;
  n = Math.floor(n);
  return n < 0 ? 0 : n;
}

export default function TargetPanel({ config, inputs, onChange }: {
  config: Config;
  inputs: Inputs;
  onChange: (next: Partial<Inputs>) => void;
}) {
  const { maxLevel } = config;
  const { targetLevel, desired } = inputs;

  const handleTarget = (e: ChangeEvent<HTMLSelectElement>) => {
    const v = toNonNegInt(Number(e.target.value), 2);
    onChange({ targetLevel: Math.min(Math.max(2, v), maxLevel) });
  };
  const handleDesired = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.max(0, toNonNegInt(Number(e.target.value), 1));
    onChange({ desired: v });
  };

  return (
    <div>
      <h2>目标选择</h2>
      <div className="row mt8">
        <label className="label">最高级别</label>
        <span className="badge">{maxLevel}</span>
      </div>
      <div className="row mt8">
        <label className="label">目标级别</label>
        <select value={targetLevel} onChange={handleTarget}>
          {Array.from({ length: Math.max(1, maxLevel - 1) }).map((_, idx) => {
            const k = idx + 2;
            return <option key={k} value={k}>{k}</option>;
          })}
        </select>
      </div>
      <div className="row mt8">
        <label className="label">目标数量</label>
        <input type="number" min={0} value={desired} onChange={handleDesired} />
      </div>
    </div>
  );
}
