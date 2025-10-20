import { ChangeEvent } from 'react';
import { Config } from '../types';

function toNonNegInt(n: number, fallback = 0) {
  if (!Number.isFinite(n)) return fallback;
  n = Math.floor(n);
  return n < 0 ? 0 : n;
}

export default function ConfigPanel({ config, onChange, onReset }: {
  config: Config;
  onChange: (next: Partial<Config>) => void;
  onReset: () => void;
}) {
  const { maxLevel, defaultRatio, perLevelRatio, perLevelCoin } = config;

  const handleMaxLevel = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.max(2, toNonNegInt(Number(e.target.value), 10));
    onChange({ maxLevel: v });
  };
  const handleDefaultRatio = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.max(1, toNonNegInt(Number(e.target.value), 3));
    onChange({ defaultRatio: v });
  };
  const handlePerLevelRatio = (i: number, e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const v = raw === '' ? undefined : Math.max(1, toNonNegInt(Number(raw), 1));
    onChange({ perLevelRatio: { ...perLevelRatio, [i]: v } });
  };
  const handlePerLevelCoin = (k: number, e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const v = raw === '' ? undefined : toNonNegInt(Number(raw), 0);
    onChange({ perLevelCoin: { ...perLevelCoin, [k]: v } });
  };

  return (
    <div>
      <h2>全局配置</h2>
      <div className="row mt8">
        <label className="label">最高级别</label>
        <input type="number" min={2} value={maxLevel} onChange={handleMaxLevel} />
        <span className="small">最少 2</span>
      </div>
      <div className="row mt8">
        <label className="label">默认合成比例</label>
        <input type="number" min={1} value={defaultRatio} onChange={handleDefaultRatio} />
        <span className="small">i→i+1，未填按默认</span>
      </div>

      <div className="mt16">
        <div className="small">按级别覆盖的合成比例（i→i+1），填在 i 的位置；留空表示使用默认比例。</div>
        <div className="grid mt8">
          {Array.from({ length: Math.max(1, maxLevel - 1) }).map((_, idx) => {
            const i = idx + 1;
            return (
              <div key={i} style={{ gridColumn: 'span 2' }}>
                <div className="small">级别 {i}→{i + 1}</div>
                <input type="number" min={1} value={perLevelRatio[i] ?? ''} placeholder={`${defaultRatio}`}
                  onChange={(e) => handlePerLevelRatio(i, e)} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt16">
        <div className="small">按级别金币消耗：填写在 目标级别 k 的位置，表示 (k-1)→k 的金币；留空按 0。</div>
        <div className="grid mt8">
          {Array.from({ length: Math.max(1, maxLevel - 1) }).map((_, idx) => {
            const k = idx + 2; // 2..maxLevel
            return (
              <div key={k} style={{ gridColumn: 'span 2' }}>
                <div className="small">到达 {k} 级</div>
                <input type="number" min={0} value={perLevelCoin[k] ?? ''} placeholder="0"
                  onChange={(e) => handlePerLevelCoin(k, e)} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="row mt16">
        <button className="ghost" onClick={onReset}>恢复默认</button>
      </div>
    </div>
  );
}
