import React from 'react';
import { OrderResult } from '../types';
import { getSweetnessLabel, getIceLabel } from '../constants';

interface Props {
  result: OrderResult;
  onClose: () => void;
}

export default function ResultOverlay({ result, onClose }: Props) {
  const { satisfaction, totalReward, tip, review, stars, order, drink } = result;

  const emoji = satisfaction >= 90 ? '😍' : satisfaction >= 70 ? '😊' : satisfaction >= 50 ? '😐' : '😞';
  const title = satisfaction >= 90 ? '完美！' : satisfaction >= 70 ? '不错！' : satisfaction >= 50 ? '还行...' : '翻车了';
  const color = satisfaction >= 70 ? '#4caf50' : satisfaction >= 50 ? '#ff9800' : '#f44336';

  const starStr = '★'.repeat(stars) + '☆'.repeat(5 - stars);

  return (
    <div className="result-overlay" onClick={onClose}>
      <div className="result-card pop-in" onClick={e => e.stopPropagation()}>
        <div className="result-emoji">{emoji}</div>
        <div className="result-title">{title}</div>
        <div className="result-subtitle">
          {order.customerName}: "{review}"
        </div>

        <div className="result-score-bar">
          <div
            className="result-score-fill"
            style={{ width: `${satisfaction}%`, background: color }}
          />
        </div>
        <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>
          满意度: {satisfaction}%
        </div>

        <div style={{ color: '#ffc107', fontSize: 18, marginBottom: 12 }}>
          {starStr}
        </div>

        {/* Comparison */}
        <div style={{
          background: '#f9f9f9', borderRadius: 10, padding: 12,
          fontSize: 12, color: '#666', marginBottom: 12, textAlign: 'left'
        }}>
          <div style={{ fontWeight: 600, marginBottom: 6, color: '#555' }}>📊 对比详情</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span>茶底</span>
            <span style={{ color: drink.tea === order.desiredTea ? '#4caf50' : '#f44336' }}>
              {drink.tea} {drink.tea === order.desiredTea ? '✓' : `✗ 想要${order.desiredTea}`}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span>配料</span>
            <span>
              {drink.toppings.join('、') || '无'} {JSON.stringify([...drink.toppings].sort()) === JSON.stringify([...order.desiredToppings].sort()) ? '✓' : ''}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span>甜度</span>
            <span>{getSweetnessLabel(drink.sweetness)} (想要{getSweetnessLabel(order.desiredSweetness)})</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>冰量</span>
            <span>{getIceLabel(drink.ice)} (想要{getIceLabel(order.desiredIce)})</span>
          </div>
        </div>

        <div className="result-stats">
          <div className="result-stat">
            <div className="result-stat-value">+{order.baseReward}</div>
            <div className="result-stat-label">基础报酬</div>
          </div>
          <div className="result-stat">
            <div className="result-stat-value">+{tip}</div>
            <div className="result-stat-label">小费</div>
          </div>
          <div className="result-stat">
            <div className="result-stat-value" style={{ color: '#ff9800' }}>+{totalReward}</div>
            <div className="result-stat-label">总计</div>
          </div>
        </div>

        <div className="result-btn">
          <button className="btn-primary" onClick={onClose}>
            继续
          </button>
        </div>
      </div>
    </div>
  );
}
