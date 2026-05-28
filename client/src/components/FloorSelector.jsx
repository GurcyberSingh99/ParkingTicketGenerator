const FLOOR_LABELS = { A: '🚗 Floor A · Cars', B: '🏍️ Floor B · Bikes', C: '🚛 Floor C · Trucks' };

export default function FloorSelector({ floors, active, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {floors.map((f) => (
        <button
          key={f}
          onClick={() => onChange(f)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            active === f
              ? 'bg-primary text-white shadow-lg shadow-primary/25'
              : 'bg-surface-light/50 text-slate-400 hover:text-white hover:bg-surface-light'
          }`}
        >
          {FLOOR_LABELS[f] || `Floor ${f}`}
        </button>
      ))}
    </div>
  );
}
