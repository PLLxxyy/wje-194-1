import React, { useEffect, useState } from 'react';
import { useGame } from '../GameContext';
import { SHOP_UPGRADES, MAX_ORDERS_VISIBLE } from '../constants';
import { calcTimeRemaining, isOrderExpired } from '../gameLogic';

export default function ShopHome() {
  const { state, startNewDay, setPage, setActiveOrder, removeExpiredOrders } = useGame();
  const [, setTick] = useState(0);

  // Timer tick for order expiration
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
      removeExpiredOrders();
    }, 1000);
    return () => clearInterval(interval);
  }, [removeExpiredOrders]);

  const hasOrders = state.currentOrders.length > 0;
  const shopInfo = SHOP_UPGRADES[state.shopLevel - 1];

  return (
    <div>
      <div className="shop-banner">
        <h2>{shopInfo?.name ?? '奶茶店'}</h2>
        <p>第 {state.day} 天 · 等级 {state.shopLevel} · 加成 +{Math.round((shopInfo?.bonus ?? 0) * 100)}%</p>
        <div className="day-info">
          <div className="day-info-item">
            <span className="day-info-value">{state.gold}</span>
            <span className="day-info-label">金币</span>
          </div>
          <div className="day-info-item">
            <span className="day-info-value">{state.ordersCompletedToday}</span>
            <span className="day-info-label">今日已完成</span>
          </div>
          <div className="day-info-item">
            <span className="day-info-value">{state.dailyRevenue}</span>
            <span className="day-info-label">今日收入</span>
          </div>
        </div>
      </div>

      {!hasOrders ? (
        <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>☀️</div>
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>准备开店营业</p>
          <p style={{ fontSize: 13, color: '#999', marginBottom: 20 }}>点击下方按钮开始新一天的经营</p>
          <button className="btn-primary new-day-btn" onClick={startNewDay}>
            开始新的一天
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-title">📋 待处理订单 ({state.currentOrders.length})</div>
          <div className="order-queue">
            {state.currentOrders.slice(0, MAX_ORDERS_VISIBLE).map(order => {
              const remaining = calcTimeRemaining(order);
              const pct = remaining / order.timeLimit;
              const expired = isOrderExpired(order);

              if (expired) return null;

              return (
                <div
                  key={order.id}
                  className="order-card"
                  onClick={() => {
                    setActiveOrder(order);
                    setPage('making');
                  }}
                >
                  <div>
                    <div className="order-customer">👤 {order.customerName}</div>
                    <div className="order-hint">
                      {order.desiredTea} + {order.desiredToppings.join('/')}
                    </div>
                    <div className="timeout-bar">
                      <div
                        className="timeout-fill"
                        style={{
                          width: `${pct * 100}%`,
                          background: pct > 0.5 ? '#4caf50' : pct > 0.25 ? '#ff9800' : '#f44336',
                        }}
                      />
                    </div>
                  </div>
                  <div className="order-reward">{order.baseReward} 金币</div>
                </div>
              );
            })}
          </div>
          {state.currentOrders.length > MAX_ORDERS_VISIBLE && (
            <p style={{ textAlign: 'center', fontSize: 12, color: '#999', marginTop: 8 }}>
              还有 {state.currentOrders.length - MAX_ORDERS_VISIBLE} 个订单...
            </p>
          )}
        </div>
      )}

      {hasOrders && state.currentOrders.length > 0 && (
        <div className="card">
          <div className="card-title">💡 小提示</div>
          <p style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            点击订单开始制作奶茶。尽量匹配顾客要求的茶底、配料、甜度和冰量，满意度越高小费越多！订单超时会自动消失。
          </p>
        </div>
      )}
    </div>
  );
}
