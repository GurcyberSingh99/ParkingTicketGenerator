import { useState } from 'react';
import ParkingSlot from './ParkingSlot';
import FloorSelector from './FloorSelector';
import SlotDetailPopup from './SlotDetailPopup';

const LEGEND = [
  { color: 'bg-emerald-400', label: 'Available' },
  { color: 'bg-red-400', label: 'Occupied' },
  { color: 'bg-amber-400', label: 'Reserved' },
  { color: 'bg-blue-400', label: 'EV Charging' },
];

export default function ParkingMap({ slots }) {
  const floors = [...new Set(slots.map((s) => s.floor))].sort();
  const [activeFloor, setActiveFloor] = useState(floors[0] || 'A');
  const [selectedSlot, setSelectedSlot] = useState(null);

  const filtered = slots.filter((s) => s.floor === activeFloor);

  // Stats for active floor
  const stats = {
    total: filtered.length,
    available: filtered.filter((s) => s.status === 'available').length,
    occupied: filtered.filter((s) => s.status === 'occupied').length,
    reserved: filtered.filter((s) => s.status === 'reserved').length,
  };

  return (
    <div className="space-y-6">
      {/* Header with legend */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FloorSelector floors={floors} active={activeFloor} onChange={setActiveFloor} />
        <div className="flex gap-3 flex-wrap">
          {LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
              <span className="text-xs text-slate-400">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Floor stats bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, cls: 'text-white' },
          { label: 'Available', value: stats.available, cls: 'text-emerald-400' },
          { label: 'Occupied', value: stats.occupied, cls: 'text-red-400' },
          { label: 'Reserved', value: stats.reserved, cls: 'text-amber-400' },
        ].map((s) => (
          <div key={s.label} className="bg-surface-light/40 rounded-xl p-3 text-center border border-white/5">
            <div className={`text-xl font-bold ${s.cls}`}>{s.value}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Slot grid */}
      <div className="grid grid-cols-5 sm:grid-cols-5 md:grid-cols-5 gap-3">
        {filtered.map((slot) => (
          <ParkingSlot key={slot._id || slot.slotNumber} slot={slot} onClick={setSelectedSlot} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-slate-500 py-12">No slots on this floor.</div>
      )}

      {/* Detail popup */}
      <SlotDetailPopup slot={selectedSlot} onClose={() => setSelectedSlot(null)} />
    </div>
  );
}
