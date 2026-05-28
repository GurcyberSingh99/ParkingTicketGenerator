const STATUS_BADGE = {
  available:   'bg-emerald-500/20 text-emerald-400',
  occupied:    'bg-red-500/20 text-red-400',
  reserved:    'bg-amber-500/20 text-amber-400',
  ev_charging: 'bg-blue-500/20 text-blue-400',
};

export default function SlotDetailPopup({ slot, onClose }) {
  if (!slot) return null;
  const badge = STATUS_BADGE[slot.status] || STATUS_BADGE.available;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-white/10 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl animate-in"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Slot {slot.slotNumber}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">&times;</button>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${badge}`}>
              {slot.status.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Floor</span>
            <span className="text-white text-sm font-medium">{slot.floor}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Type</span>
            <span className="text-white text-sm font-medium capitalize">{slot.type}</span>
          </div>
          {slot.vehicleNumber && (
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Vehicle</span>
              <span className="text-white text-sm font-mono font-medium">{slot.vehicleNumber}</span>
            </div>
          )}
          {slot.ownerName && (
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Owner</span>
              <span className="text-white text-sm font-medium">{slot.ownerName}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
