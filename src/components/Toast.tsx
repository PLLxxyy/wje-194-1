import React from 'react';
import { useGame } from '../GameContext';

export default function Toast() {
  const { toast } = useGame();
  if (!toast) return null;
  return <div className="toast">{toast}</div>;
}
