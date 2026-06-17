import React from 'react';
import { useGame } from '../GameContext';

export default function StatsPage() {
  const { state, resetGame } = useGame();

  const totalOrders = state.history.reduce((s, h) => s + h.ordersCompleted, 0) + state.ordersCompletedToday;
  const avgSatisfaction = state.reviews.length > 0
    ? Math.round(state.reviews.reduce((s, r) => s + r.satisfaction, 0) / state.reviews.length)
    : 0;
  const avgStars = state.reviews.length > 0
    ? (state.reviews.reduce((s, r) => s + r.stars, 0) / state.reviews.length).toFixed(1)
    : '0.0';

  // Revenue chart data (last 7 days)
  const recentHistory = state.history.slice(-7);
  const maxRevenue = Math.max(...recentHistory.map(h => h.revenue), 1);

  return (
    <div>
      {/* Overview */}
      <div className="card">
        <div className="card-title">📊 经营概况</div>
        <div className="stat-card">
          <div className="stat-item">
            <div className="stat-value">{state.totalEarned}</div>
            <div className="stat-label">总收入</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{totalOrders}</div>
            <div className="stat-label">总订单</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{avgSatisfaction}%</div>
            <div className="stat-label">平均满意度</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{avgStars}</div>
            <div className="stat-label">平均星级</div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      {recentHistory.length > 0 && (
        <div className="card">
          <div className="card-title">📈 近期收入趋势</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, padding: '8px 0' }}>
            {recentHistory.map((h, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#999', marginBottom: 4 }}>{h.revenue}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 40,
                    height: `${(h.revenue / maxRevenue) * 80}px`,
                    minHeight: 4,
                    background: 'linear-gradient(180deg, #f06292, #e91e63)',
                    borderRadius: '4px 4px 0 0',
                  }}
                />
                <span style={{ fontSize: 10, color: '#999', marginTop: 4 }}>D{h.day}</span>
              </div>
            ))}
            {state.dailyRevenue > 0 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#e91e63', fontWeight: 700, marginBottom: 4 }}>
                  {state.dailyRevenue}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 40,
                    height: `${(state.dailyRevenue / maxRevenue) * 80}px`,
                    minHeight: 4,
                    background: 'linear-gradient(180deg, #ffcc80, #ff9800)',
                    borderRadius: '4px 4px 0 0',
                  }}
                />
                <span style={{ fontSize: 10, color: '#ff9800', fontWeight: 600, marginTop: 4 }}>
                  今天
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History */}
      {state.history.length > 0 && (
        <div className="card">
          <div className="card-title">📅 经营记录</div>
          <div className="history-list">
            {[...state.history].reverse().slice(0, 10).map((h, i) => (
              <div key={i} className="history-item">
                <span className="history-day">第 {h.day} 天</span>
                <span className="history-orders">{h.ordersCompleted} 单</span>
                <span style={{ fontSize: 12, color: '#999' }}>满意度 {h.avgSatisfaction}%</span>
                <span className="history-revenue">{h.revenue} 金币</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {state.reviews.length > 0 && (
        <div className="card">
          <div className="card-title">💬 顾客评价</div>
          <div className="review-list">
            {state.reviews.slice(0, 10).map((r, i) => (
              <div key={i} className="review-item">
                <div className="review-avatar" style={{
                  background: r.satisfaction >= 70 ? '#e8f5e9' : r.satisfaction >= 50 ? '#fff3e0' : '#ffebee'
                }}>
                  {r.satisfaction >= 70 ? '😊' : r.satisfaction >= 50 ? '😐' : '😞'}
                </div>
                <div className="review-content">
                  <div className="review-name">{r.order.customerName}</div>
                  <div className="review-stars">{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
                  <div className="review-text">{r.review}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {state.reviews.length === 0 && state.history.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>还没有经营数据，去接单赚钱吧！</p>
        </div>
      )}

      {/* Reset */}
      <div className="card" style={{ marginTop: 16 }}>
        <button className="btn-secondary" onClick={() => {
          if (window.confirm('确定要重置游戏吗？所有进度将丢失！')) {
            resetGame();
          }
        }}>
          重置游戏
        </button>
      </div>
    </div>
  );
}
