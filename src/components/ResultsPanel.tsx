import { Config, Inputs, LevelDetail, Result, SupplementSuggestion } from '../types';

export default function ResultsPanel({ config, inputs, result, details, suggestions, showDetails, onToggleDetails }: {
  config: Config;
  inputs: Inputs;
  result: Result;
  details: LevelDetail[];
  suggestions: SupplementSuggestion[];
  showDetails: boolean;
  onToggleDetails: () => void;
}) {
  const { targetLevel } = inputs;
  const { sufficient, totalCoins, upgrades } = result;

  return (
    <div>
      <h2>计算结果</h2>
      <div className="row mt8">
        {sufficient ? (
          <span className="badge green">材料充足</span>
        ) : (
          <span className="badge red">材料不足</span>
        )}
      </div>

      {sufficient ? (
        <div className="mt16">
          <div className="small">升级次数（不显示 1 级）：</div>
          <table className="table mt8">
            <thead>
              <tr>
                <th>级别</th>
                <th>升级次数</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.max(1, targetLevel - 1) }).map((_, idx) => {
                const k = idx + 2;
                return (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{upgrades[k] ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt8">总金币消耗：<b>{totalCoins}</b></div>
        </div>
      ) : (
        <div className="mt16">
          <div className="small">补充参考：如果仅补充某一级别，其它级别不变，满足目标至少需要补充多少。</div>
          <table className="table mt8">
            <thead>
              <tr>
                <th>补充级别</th>
                <th>至少需要补充</th>
                <th>可否满足目标</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.map(sug => (
                <tr key={sug.level}>
                  <td>L{sug.level}</td>
                  <td>{sug.add}</td>
                  <td>{sug.attainable ? '可满足' : '仍不足'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="row mt16">
        <button className="ghost" onClick={onToggleDetails}>{showDetails ? '隐藏' : '显示'} 细节</button>
      </div>
      {showDetails && (
        <div className="mt8">
          <div className="small">各级需求/消耗/结余：</div>
          <table className="table mt8">
            <thead>
              <tr>
                <th>级别</th>
                <th>需求</th>
                <th>库存</th>
                <th>缺口</th>
                <th>升级次数</th>
                <th>结余</th>
              </tr>
            </thead>
            <tbody>
              {details.map(d => (
                <tr key={d.level}>
                  <td>{d.level}</td>
                  <td>{d.need}</td>
                  <td>{d.inventory}</td>
                  <td>{d.shortfall}</td>
                  <td>{d.level >= 2 ? d.upgrades : '-'}</td>
                  <td>{d.leftover}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
