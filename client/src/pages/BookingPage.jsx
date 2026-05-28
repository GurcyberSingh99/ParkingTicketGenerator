import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SlotCounter from '../components/CrowdCounter';
import Radar from '../components/Radar';

export default function BookingPage() {
  const [form, setForm] = useState({ vehicleNumber: '', vehicleType: 'car', ownerName: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/parking/book', form);
      // Navigate to pass page with ticket data
      navigate('/pass', { state: { ticket: res.data.ticket } });
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Radar background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Radar
          speed={0.8}
          scale={0.5}
          ringCount={10}
          spokeCount={10}
          ringThickness={0.05}
          spokeThickness={0.01}
          sweepSpeed={1.0}
          sweepWidth={2.0}
          sweepLobes={1}
          color="#9f29ff"
          backgroundColor="#000000"
          falloff={2.0}
          brightness={0.6}
          enableMouseInteraction={true}
          mouseInfluence={0.1}
        />
      </div>

      {/* Page content */}
      <div className="relative z-10 max-w-lg mx-auto px-4 py-12">
        <div className="mb-6">
          <SlotCounter />
        </div>

        <div className="bg-surface/60 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🚗</div>
            <h1 className="text-2xl font-bold text-white">Book Parking Slot</h1>
            <p className="text-slate-400 text-sm mt-1">Get a QR-based parking pass</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="ownerName" className="block text-sm font-medium text-slate-300 mb-1.5">Owner Name</label>
              <input id="ownerName" name="ownerName" type="text" value={form.ownerName} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="John Doe" required />
            </div>
            <div>
              <label htmlFor="vehicleNumber" className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Number</label>
              <input id="vehicleNumber" name="vehicleNumber" type="text" value={form.vehicleNumber} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary uppercase"
                placeholder="MH 01 AB 1234" required />
            </div>
            <div>
              <label htmlFor="vehicleType" className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Type</label>
              <select id="vehicleType" name="vehicleType" value={form.vehicleType} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary">
                <option value="car" className="bg-surface">🚗 Car — ₹20/hr</option>
                <option value="bike" className="bg-surface">🏍️ Bike — ₹10/hr</option>
                <option value="truck" className="bg-surface">🚛 Truck — ₹40/hr</option>
              </select>
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-300 mb-1.5">Phone</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="+91 9876543210" required />
            </div>

            {error && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-sm rounded-lg px-4 py-3">{error}</div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors disabled:opacity-50">
              {loading ? 'Booking...' : 'Book Parking Slot'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
