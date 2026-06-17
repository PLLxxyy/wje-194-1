import React, { useState, useEffect } from 'react';
import { useGame } from '../GameContext';
import { TeaBase, Topping, MadeDrink } from '../types';
import { TEA_BASES, ALL_TOPPINGS, getSweetnessLabel, getIceLabel } from '../constants';
import { calcTimeRemaining } from '../gameLogic';
import ResultOverlay from './ResultOverlay';

export default function MakingPage() {
  const { state, activeOrder, submitDrink, setPage, setActiveOrder, setLastResult, lastResult } = useGame();
  const [tea, setTea] = useState<TeaBase>('红茶');
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [sweetness, setSweetness] = useState(50);
  const [ice, setIce] = useState(50);
  const [remaining, setRemaining] = useState(activeOrder ? calcTimeRemaining(activeOrder) : 0);

  useEffect(() => {
    if (!activeOrder) {
      setPage('shop');
      return;
    }
    setRemaining(calcTimeRemaining(activeOrder));

    const interval = setInterval(() => {
      const r = calcTimeRemaining(activeOrder);
      setRemaining(r);
      if (r <= 0) {
        setPage('shop');
        setActiveOrder(null);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [activeOrder, setPage, setActiveOrder]);

  if (!activeOrder) return null;

  const toggleTopping = (t: Topping) => {
    setToppings(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    );
  };

  const handleSubmit = () => {
    const drink: MadeDrink = { tea, toppings, sweetness, ice };
    const result = submitDrink(drink);
    setLastResult(result);
  };

  const handleResultClose = () => {
    setLastResult(null);
    setActiveOrder(null);
    setPage('shop');
  };

  const pct = remaining / activeOrder.timeLimit;

  return (
    <div>
      <div className="making-header">
        <h2>🧋 制作奶茶</h2>
        <p>顾客: {activeOrder.customerName}</p>
      </div>

      {/* Timer */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
          <span>⏱ 剩余时间</span>
          <span style={{ fontWeight: 700, color: pct > 0.5 ? '#4caf50' : pct > 0.25 ? '#ff9800' : '#f44336' }}>
            {Math.ceil(remaining)}秒
          </span>
        </div>
        <div className="timeout-bar" style={{ height: 8 }}>
          <div
            className="timeout-fill"
            style={{
              width: `${pct * 100}%`,
              background: pct > 0.5 ? '#4caf50' : pct > 0.25 ? '#ff9800' : '#f44336',
            }}
          />
        </div>
      </div>

      {/* Customer Requirements */}
      <div className="requirement-card">
        <div className="req-title">📝 顾客要求</div>
        <div className="req-item">茶底: {activeOrder.desiredTea}</div>
        <div className="req-item">配料: {activeOrder.desiredToppings.join('、')}</div>
        <div className="req-item">甜度: {getSweetnessLabel(activeOrder.desiredSweetness)}</div>
        <div className="req-item">冰量: {getIceLabel(activeOrder.desiredIce)}</div>
      </div>

      {/* Tea Base */}
      <div className="card">
        <div className="section-label">🍵 选择茶底</div>
        <div className="option-grid">
          {TEA_BASES.map(t => (
            <div
              key={t}
              className={`option-btn ${tea === t ? 'selected' : ''}`}
              onClick={() => setTea(t)}
            >
              {t === '红茶' ? '🔴' : t === '绿茶' ? '🟢' : '🟤'} {t}
            </div>
          ))}
        </div>
      </div>

      {/* Toppings */}
      <div className="card">
        <div className="section-label">🫘 添加配料 (可多选)</div>
        <div className="option-grid">
          {ALL_TOPPINGS.map(({ name }) => {
            const unlocked = state.unlockedToppings.includes(name);
            const selected = toppings.includes(name);
            const stock = state.toppingStock[name] ?? 0;
            const outOfStock = unlocked && stock <= 0;
            return (
              <div
                key={name}
                className={`option-btn ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${outOfStock ? 'locked' : ''}`}
                onClick={() => unlocked && !outOfStock && toggleTopping(name)}
              >
                {name}
                {unlocked && (
                  <span style={{ marginLeft: 6, fontSize: 11, color: outOfStock ? '#f44336' : '#888' }}>
                    ({stock})
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sweetness */}
      <div className="card">
        <div className="section-label">🍬 甜度: {getSweetnessLabel(sweetness)}</div>
        <div className="slider-section">
          <input
            type="range"
            min={0}
            max={100}
            value={sweetness}
            onChange={e => setSweetness(Number(e.target.value))}
          />
          <div className="slider-label">
            <span>无糖</span>
            <span>全糖</span>
          </div>
        </div>
      </div>

      {/* Ice */}
      <div className="card">
        <div className="section-label">🧊 冰量: {getIceLabel(ice)}</div>
        <div className="slider-section">
          <input
            type="range"
            min={0}
            max={100}
            value={ice}
            onChange={e => setIce(Number(e.target.value))}
          />
          <div className="slider-label">
            <span>去冰</span>
            <span>多冰</span>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div style={{ padding: '0 0 16px' }}>
        <button className="btn-primary" onClick={handleSubmit}>
          🧋 出杯！
        </button>
      </div>

      {lastResult && <ResultOverlay result={lastResult} onClose={handleResultClose} />}
    </div>
  );
}
