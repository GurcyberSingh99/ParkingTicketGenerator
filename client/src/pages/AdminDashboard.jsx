import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { socket } from '../components/CrowdCounter';
import axios from 'axios';

export default function AdminDashboard() {
  const { token, isAuth, username } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
      setError('');
    } catch (err) {
      if (err.response?.status === 401) { navigate('/login'); return; }
      setError(err.response?.data?.error || 'Failed to load stats');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isAuth) { navigate('/login'); return; }
    fetchStats();
    socket.on('slotUpdate', fetchStats);
    return () => socket.off('slotUpdate', fetchStats);
  }, [isAuth]);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="text-slate-400">Loading dashboard...</div></div>;
  if (error) return <div className="max-w-4xl mx-auto px-4 py-12"><div className="bg-danger/10 border border-danger/30 text-danger rounded-xl p-4">{error}</div></div>;

  const { slots, slotsByType } = data;
  const pct = slots.total > 0 ? ((slots.occupied + slots.reserved) / slots.total) * 100 : 0;
  const barColor = pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-success';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Parking Dashboard</h1>
          <p className="text-slate-400 text-sm">Welcome, {username}</p>
        </div>
        <button onClick={fetchStats}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors">
          🔄 Refresh
        </button>
      </div>

      {/* Parking full alert */}
      {pct >= 90 && (
        <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl p-4 mb-6 font-semibold">
          ⚠ ALERT: Parking at {Math.round(pct)}% capacity! ({slots.occupied + slots.reserved}/{slots.total} slots used)
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="🅿️" label="Total Slots" value={slots.total} color="text-primary-light" />
        <StatCard icon="🟢" label="Available" value={slots.available} color="text-success" />
        <StatCard icon="🔴" label="Occupied" value={slots.occupied} color="text-danger" />
        <StatCard icon="💰" label="Revenue" value={`₹${data.totalRevenue}`} color="text-warning" />
      </div>

      {/* Slot breakdown by type */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {['car', 'bike', 'truck'].map((type) => {
          const icon = { car: '🚗', bike: '🏍️', truck: '🚛' }[type];
          const typeData = slotsByType[type];
          return (
            <div key={type} className="bg-surface/60 border border-white/10 rounded-xl p-4">
              <div className="text-lg mb-1">{icon} {type.charAt(0).toUpperCase() + type.slice(1)}</div>
              <div className="text-xl font-bold text-white">{typeData.available} / {typeData.total}</div>
              <div className="text-slate-400 text-xs">available</div>
            </div>
          );
        })}
      </div>

      {/* Capacity bar */}
      <div className="bg-surface/60 border border-white/10 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-300">Parking Capacity</span>
          <span className="text-sm font-bold text-white">{Math.round(pct)}% used</span>
        </div>
        <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full ${barColor} rounded-full transition-all duration-500`} style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="bg-surface/60 border border-white/10 rounded-xl overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">Recent Parking Tickets</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Vehicle</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Type</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Owner</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Slot</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Entry</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Exit</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTickets.map((t) => (
                <tr key={t.ticketId} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-6 py-3 text-white font-mono text-xs">{t.vehicleNumber}</td>
                  <td className="px-6 py-3 text-slate-300">{t.vehicleType}</td>
                  <td className="px-6 py-3 text-slate-300">{t.ownerName}</td>
                  <td className="px-6 py-3 text-slate-300">{t.slotId?.slotNumber || '—'}</td>
                  <td className="px-6 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-6 py-3 text-slate-400">{fmtDate(t.entryTime)}</td>
                  <td className="px-6 py-3 text-slate-400">{fmtDate(t.exitTime)}</td>
                </tr>
              ))}
              {data.recentTickets.length === 0 && (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-500">No tickets yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-surface/60 border border-white/10 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Vehicle</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Slot</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Duration</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Amount</th>
                <th className="text-left px-6 py-3 text-slate-400 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((t, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-6 py-3 text-white font-mono text-xs">{t.vehicleNumber}</td>
                  <td className="px-6 py-3 text-slate-300">{t.slotNumber}</td>
                  <td className="px-6 py-3 text-slate-300">{t.durationMinutes} min</td>
                  <td className="px-6 py-3 text-success font-semibold">₹{t.amount}</td>
                  <td className="px-6 py-3 text-slate-400">{fmtDate(t.exitTime)}</td>
                </tr>
              ))}
              {data.recentTransactions.length === 0 && (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No transactions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-surface/60 border border-white/10 rounded-xl p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-slate-400 text-sm mt-1">{label}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = { active: 'bg-info/20 text-info', parked: 'bg-success/20 text-success', exited: 'bg-warning/20 text-warning' };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || ''}`}>{status}</span>;
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
