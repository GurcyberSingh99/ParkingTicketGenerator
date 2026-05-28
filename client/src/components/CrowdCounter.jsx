import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io();

export default function SlotCounter() {
  const [stats, setStats] = useState({ total: 0, available: 0, occupied: 0, reserved: 0 });

  useEffect(() => {
    socket.on('slotUpdate', (data) => setStats(data));
    return () => socket.off('slotUpdate');
  }, []);

  const pct = stats.total > 0 ? ((stats.occupied + stats.reserved) / stats.total) * 100 : 0;
  const color = pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-success';
  const textColor = pct >= 90 ? 'text-danger' : pct >= 70 ? 'text-warning' : 'text-success';

  return (
    <div className="bg-surface/60 border border-white/10 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-slate-400">🅿️ Live Parking</span>
        <span className={`text-sm font-semibold ${textColor}`}>
          {stats.available} / {stats.total} available
        </span>
      </div>
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <div className="flex gap-4 mt-2 text-xs text-slate-400">
        <span>🟢 Available: {stats.available}</span>
        <span>🔴 Occupied: {stats.occupied}</span>
        <span>🟡 Reserved: {stats.reserved}</span>
      </div>
      {pct >= 90 && (
        <p className="text-danger text-xs mt-2 font-medium">⚠ Parking almost full!</p>
      )}
    </div>
  );
}

export { socket };
