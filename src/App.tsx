import { useMemo, useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Config, Inputs } from './types';
import { computeLevelDetails, computeSupplementSuggestions, computeUpgrades } from './utils/compute';
import ConfigPanel from './components/ConfigPanel';
import TargetPanel from './components/TargetPanel';
import InventoryPanel from './components/InventoryPanel';
import ResultsPanel from './components/ResultsPanel';

const DEFAULT_CONFIG: Config = {
  maxLevel: 10,
  defaultRatio: 3,
  perLevelRatio: {},
  perLevelCoin: {},
};

const DEFAULT_INPUTS: Inputs = {
  targetLevel: 4,
  desired: 1,
  inventory: {},
};

export default function App() {
  const [config, setConfig] = useLocalStorage<Config>('cq_config', DEFAULT_CONFIG);
  const [inputs, setInputs] = useLocalStorage<Inputs>('cq_inputs', DEFAULT_INPUTS);
  const [showDetails, setShowDetails] = useState(false);

  const safeTargetLevel = useMemo(() => {
    return Math.min(Math.max(2, inputs.targetLevel), config.maxLevel);
  }, [inputs.targetLevel, config.maxLevel]);

  const effectiveInputs = useMemo<Inputs>(() => ({
    targetLevel: safeTargetLevel,
    desired: Math.max(0, Math.floor(inputs.desired)),
    inventory: inputs.inventory,
  }), [inputs, safeTargetLevel]);

  const result = useMemo(() => computeUpgrades(config, effectiveInputs), [config, effectiveInputs]);
  const details = useMemo(() => computeLevelDetails(config, effectiveInputs), [config, effectiveInputs]);
  const suggestions = useMemo(() => !result.sufficient ? computeSupplementSuggestions(config, effectiveInputs) : [], [result.sufficient, config, effectiveInputs]);

  const handleConfigChange = (next: Partial<Config>) => {
    setConfig({ ...config, ...next });
  };

  const handleInputsChange = (next: Partial<Inputs>) => {
    setInputs({ ...inputs, ...next });
  };

  const resetConfig = () => setConfig(DEFAULT_CONFIG);
  const resetInputs = () => setInputs(DEFAULT_INPUTS);

  return (
    <div className="container">
      <div className="card">
        <h1>材料升级计算器</h1>
        <div className="small">React + TypeScript + Vite | 本地缓存配置与输入</div>
      </div>

      <div className="card">
        <ConfigPanel config={config} onChange={handleConfigChange} onReset={resetConfig} />
      </div>

      <div className="card">
        <TargetPanel config={config} inputs={effectiveInputs} onChange={handleInputsChange} />
      </div>

      <div className="card">
        <InventoryPanel inputs={effectiveInputs} onChange={handleInputsChange} />
      </div>

      <div className="card">
        <ResultsPanel
          config={config}
          inputs={effectiveInputs}
          result={result}
          details={details}
          suggestions={suggestions}
          showDetails={showDetails}
          onToggleDetails={() => setShowDetails(v => !v)}
        />
      </div>

      <div className="card">
        <h2>示例校验</h2>
        <div className="small">示例：targetLevel=4, desired=1, ratio=3，各级 coin 可自定；库存 L3=1, L2=1, L1=1000。期望升级次数：4级=1、3级=2、2级=5，总金币= coin[4]*1 + coin[3]*2 + coin[2]*5。</div>
        <div className="mt8">
          <button className="ghost" onClick={() => {
            setConfig({ ...config, defaultRatio: 3, maxLevel: Math.max(config.maxLevel, 4), perLevelRatio: {}, perLevelCoin: config.perLevelCoin });
            setInputs({ targetLevel: 4, desired: 1, inventory: { 3: 1, 2: 1, 1: 1000 } });
          }}>一键填充示例</button>
        </div>
      </div>

      <div className="card">
        <div className="small">开源仓库：cq_calculation | 本地运行：npm i && npm run dev</div>
      </div>
    </div>
  );
}
