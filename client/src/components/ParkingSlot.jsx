import { useState } from 'react';

const STATUS_CONFIG = {
  available:  { color: 'bg-emerald-500/20 border-emerald-500/50 hover:bg-emerald-500/30', dot: 'bg-emerald-400', label: 'Available' },
  occupied:   { color: 'bg-red-500/20 border-red-500/50 hover:bg-red-500/30', dot: 'bg-red-400', label: 'Occupied' },
  reserved:   { color: 'bg-amber-500/20 border-amber-500/50 hover:bg-amber-500/30', dot: 'bg-amber-400', label: 'Reserved' },
  ev_charging:{ color: 'bg-blue-500/20 border-blue-500/50 hover:bg-blue-500/30', dot: 'bg-blue-400', label: 'EV Charging' },
};

const TYPE_ICON = { car: '🚗', bike: '🏍️', truck: '🚛' };

export default function ParkingSlot({ slot, onClick }) {
  const cfg = STATUS_CONFIG[slot.status] || STATUS_CONFIG.available;

  return (
    <button
      onClick={() => onClick(slot)}
      className={`relative flex flex-col items-center justify-center gap-1 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${cfg.color}`}
    >
      {/* Status dot */}
      <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${cfg.dot} animate-pulse`} />
      <span className="text-xl">{TYPE_ICON[slot.type] || '🅿️'}</span>
      <span className="text-xs font-bold text-white">{slot.slotNumber}</span>
      <span className="text-[10px] text-slate-400">{cfg.label}</span>
    </button>
  );
}
