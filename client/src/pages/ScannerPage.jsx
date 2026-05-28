import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import axios from 'axios';
import SlotCounter from '../components/CrowdCounter';

export default function ScannerPage() {
  const [mode, setMode] = useState('entry');
  const [manualId, setManualId] = useState('');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const html5QrRef = useRef(null);

  const processScan = async (ticketId) => {
    setResult(null);
    try {
      const endpoint = mode === 'entry' ? '/api/parking/entry' : '/api/parking/exit';
      const res = await axios.post(endpoint, { ticketId });
      setResult({ success: true, data: res.data });
    } catch (err) {
      setResult({ success: false, message: err.response?.data?.error || 'Scan failed' });
    }
  };

  const startScanner = async () => {
    if (html5QrRef.current) return;
    try {
      const html5Qr = new Html5Qrcode('qr-reader');
      html5QrRef.current = html5Qr;
      setScanning(true);
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            processScan(data.ticketId);
          } catch {
            processScan(decodedText);
          }
          stopScanner();
        },
        () => {}
      );
    } catch {
      setResult({ success: false, message: 'Camera access denied or not available' });
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrRef.current) {
      try { await html5QrRef.current.stop(); } catch {}
      html5QrRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => () => stopScanner(), []);

  const handleManualScan = (e) => {
    e.preventDefault();
    if (manualId.trim()) { processScan(manualId.trim()); setManualId(''); }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="mb-6"><SlotCounter /></div>

      <div className="bg-surface/60 border border-white/10 rounded-2xl p-8">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📷</div>
          <h1 className="text-2xl font-bold text-white">Vehicle Scanner</h1>
          <p className="text-slate-400 text-sm mt-1">Scan parking passes for entry or exit</p>
        </div>

        {/* Mode toggle */}
        <div className="flex bg-white/5 rounded-xl p-1 mb-6">
          <button onClick={() => setMode('entry')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${mode === 'entry' ? 'bg-success text-white' : 'text-slate-400 hover:text-white'}`}>
            🚗 Entry
          </button>
          <button onClick={() => setMode('exit')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${mode === 'exit' ? 'bg-warning text-white' : 'text-slate-400 hover:text-white'}`}>
            🚶 Exit
          </button>
        </div>

        {/* Camera */}
        <div className="mb-6">
          <div id="qr-reader" className="rounded-xl overflow-hidden mb-3" />
          <button onClick={scanning ? stopScanner : startScanner}
            className={`w-full py-3 rounded-xl font-semibold transition-colors ${scanning ? 'bg-danger hover:bg-red-600 text-white' : 'bg-primary hover:bg-primary-dark text-white'}`}>
            {scanning ? 'Stop Camera' : 'Start Camera Scanner'}
          </button>
        </div>

        {/* Manual */}
        <div className="border-t border-white/10 pt-6">
          <p className="text-slate-400 text-sm mb-3">Or enter ticket ID manually:</p>
          <form onSubmit={handleManualScan} className="flex gap-2">
            <input type="text" value={manualId} onChange={(e) => setManualId(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
              placeholder="Paste ticket ID" />
            <button type="submit"
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors text-sm">
              Scan
            </button>
          </form>
        </div>

        {/* Result */}
        {result && (
          <div className={`mt-6 p-4 rounded-xl border ${result.success ? 'bg-success/10 border-success/30 text-success' : 'bg-danger/10 border-danger/30 text-danger'}`}>
            {result.success ? (
              <>
                <p className="font-semibold">✅ {result.data.message}</p>
                <p className="text-sm mt-1 opacity-80">Vehicle: {result.data.vehicleNumber} • Slot: {result.data.slotNumber}</p>
                {result.data.duration && (
                  <p className="text-sm mt-1 opacity-80">Duration: {result.data.duration} • Fee: {result.data.amount}</p>
                )}
              </>
            ) : (
              <p className="font-semibold">❌ {result.message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
