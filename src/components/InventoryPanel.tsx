import { ChangeEvent, useMemo } from 'react';
import { Inputs } from '../types';

function toNonNegInt(n: number, fallback = 0) {
  if (!Number.isFinite(n)) return fallback;
  n = Math.floor(n);
  return n < 0 ? 0 : n;
}

export default function InventoryPanel({ inputs, onChange }: {
  inputs: Inputs;
  onChange: (next: Partial<Inputs>) => void;
}) {
  const { targetLevel, inventory } = inputs;
  const levels = useMemo(() => Array.from({ length: Math.max(1, targetLevel - 1) }).map((_, idx) => idx + 1), [targetLevel]);

  const handleInv = (lvl: number, e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const v = raw === '' ? 0 : toNonNegInt(Number(raw), 0);
    onChange({ inventory: { ...inventory, [lvl]: v } });
  };

  return (
    <div>
      <h2>库存输入</h2>
      <div className="small">请填写 1..{targetLevel - 1} 级的当前库存数量（非负整数）；目标级别 {targetLevel} 无需填写库存。</div>
      <div className="grid mt8">
        {levels.map(lvl => (
          <div key={lvl} style={{ gridColumn: 'span 2' }}>
            <div className="small">L{lvl}</div>
            <input type="number" min={0} value={inventory[lvl] ?? 0} onChange={(e) => handleInv(lvl, e)} />
          </div>
        ))}
      </div>
    </div>
  );
}
