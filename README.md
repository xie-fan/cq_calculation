# 材料升级计算器（React + TypeScript + Vite）

一个基于 React + TypeScript + Vite 的单页应用：用于计算“材料升级”所需的升级次数与金币消耗，并支持本地缓存全局配置与用户输入。

## 功能概述

- 全局配置（localStorage 持久化）：
  - 最高级别 maxLevel（默认 10，可调整）。
  - 默认合成比例 defaultRatio（默认 3，可调整）。
  - 按级别覆盖的合成比例 perLevelRatio：i→i+1 所需下级材料数量（索引 i=1..maxLevel-1）。
  - 按级别金币消耗 perLevelCoin：填写在“目标级别 k”的位置，表示 (k-1)→k 的金币消耗；未填按 0。
- 输入区：
  - 选择目标级别 targetLevel（2..maxLevel）与目标数量 desired。
  - 输入 1..(targetLevel-1) 的库存数量（targetLevel 不填写）。
  - 任意变化自动计算。
- 计算逻辑：自上而下回溯需求，计算各级升级次数 upgrades[k]（k=2..targetLevel）与总金币消耗；若 1 级库存足够则“材料充足”，否则“材料不足”。
- 当材料不足：显示“只补充某级需要的数量参考”（其它级别不变）。
- 可选显示各级需求/缺口/结余的细节。

## 示例校验

示例：targetLevel=4，desired=1；ratio=3（各级相同）；库存：L3=1，L2=1，L1=1000。计算结果应为：

- 升级次数：4级=1 次（3→4），3级=2 次（2→3），2级=5 次（1→2），1级不显示；
- 总金币= coin[4]*1 + coin[3]*2 + coin[2]*5（未填的 coin 计 0）。

在页面底部提供“一键填充示例”按钮，可快速验证。

## 本地运行

- 安装依赖：

```bash
npm i
```

- 启动开发服务器：

```bash
npm run dev
```

- 构建生产版本：

```bash
npm run build
```

- 预览构建产物：

```bash
npm run preview
```

## 代码结构

```
.
├─ src
│  ├─ components
│  │  ├─ ConfigPanel.tsx
│  │  ├─ TargetPanel.tsx
│  │  ├─ InventoryPanel.tsx
│  │  └─ ResultsPanel.tsx
│  ├─ hooks
│  │  └─ useLocalStorage.ts
│  ├─ utils
│  │  └─ compute.ts
│  ├─ types.ts
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ styles.css
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
└─ .gitignore
```

## 计算说明（核心算法）

- need[target] = desired。
- 对 j 从 target 到 2：
  - upgrades[j] = max(0, need[j] - inv[j])（其中 inv[target] 视为 0，不作为库存使用）。
  - need[j-1] = upgrades[j] × ratio[j-1]。
- 若 inv[1] ≥ need[1]，则“材料充足”；否则“材料不足”。
- 总金币 = Σ upgrades[k] × coin[k]，k=2..targetLevel。
- “只补充某级”建议：
  - 令 P(m) = ratio[1]×…×ratio[m-1]，D = max(0, need[1] - inv[1])。
  - 若 m=1：仅需补充 D 个 1 级材料。
  - 若 m≥2：最多能通过补充 m 级来减少的 1 级需求为 dM×P(m)，其中 dM = max(0, need[m] - inv[m])；
    - 若 D ≤ dM×P(m)：最少补充 ceil(D / P(m)) 个 m 级即可满足；
    - 否则：仅补充 m 级不足以满足（给出 dM 作为“最多仍不足”的参考）。

## 许可

MIT
