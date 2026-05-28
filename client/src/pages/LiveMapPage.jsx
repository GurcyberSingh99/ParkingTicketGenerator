import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import ParkingMap from '../components/ParkingMap';

// Mock data fallback when backend is unavailable
function generateMockSlots() {
  const statuses = ['available', 'occupied', 'reserved', 'available', 'available'];
  const slots = [];

  // Floor A: 50 car slots
  for (let i = 1; i <= 50; i++) {
    slots.push({
      _id: `a${i}`, slotNumber: `A${i}`, floor: 'A', type: 'car',
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }
  // Floor B: 50 bike slots
  for (let i = 1; i <= 50; i++) {
    slots.push({
      _id: `b${i}`, slotNumber: `B${i}`, floor: 'B', type: 'bike',
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }
  // Floor C: 20 truck slots
  for (let i = 1; i <= 20; i++) {
    slots.push({
      _id: `c${i}`, slotNumber: `C${i}`, floor: 'C', type: 'truck',
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }
  return slots;
}

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LiveMapPage() {
  const [slots, setSlots] = useState([]);
  const [connected, setConnected] = useState(false);
  const [usingMock, setUsingMock] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL, { timeout: 5000, reconnectionAttempts: 3 });

    socket.on('connect', () => {
      setConnected(true);
      setUsingMock(false);
    });

    socket.on('slotsData', (data) => {
      setSlots(data);
    });

    socket.on('slotChanged', (updated) => {
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('connect_error', () => {
      // Fallback to mock data
      setUsingMock(true);
      setSlots(generateMockSlots());
    });

    return () => socket.disconnect();
  }, []);

  // Simulate random updates in mock mode
  useEffect(() => {
    if (!usingMock) return;
    const interval = setInterval(() => {
      setSlots((prev) => {
        const copy = [...prev];
        const idx = Math.floor(Math.random() * copy.length);
        const options = ['available', 'occupied', 'reserved'];
        copy[idx] = { ...copy[idx], status: options[Math.floor(Math.random() * options.length)] };
        return copy;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [usingMock]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            🗺️ Live Parking Map
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time slot availability</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : usingMock ? 'bg-amber-400' : 'bg-red-400'} animate-pulse`} />
          <span className="text-xs text-slate-400">
            {connected ? 'Live' : usingMock ? 'Demo Mode' : 'Offline'}
          </span>
        </div>
      </div>

      {usingMock && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm rounded-lg px-4 py-2.5 mb-5">
          ⚠️ Backend unavailable — showing simulated demo data with random updates.
        </div>
      )}

      {slots.length > 0 ? (
        <ParkingMap slots={slots} />
      ) : (
        <div className="text-center text-slate-500 py-20">Loading slots...</div>
      )}
    </div>
  );
}
