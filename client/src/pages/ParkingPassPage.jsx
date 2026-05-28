import { useLocation, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

export default function ParkingPassPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const ticket = location.state?.ticket;

  if (!ticket) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <p className="text-slate-400 mb-4">No parking pass data found.</p>
        <button onClick={() => navigate('/')}
          className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors">
          Book a Slot
        </button>
      </div>
    );
  }

  const downloadQR = () => {
    const svg = document.getElementById('qr-code');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `parking-pass-${ticket.ticketId}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const typeIcon = { car: '🚗', bike: '🏍️', truck: '🚛' };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-surface/60 border border-white/10 rounded-2xl p-8 text-center">
        <div className="text-4xl mb-3">✅</div>
        <h2 className="text-2xl font-bold text-white mb-1">Parking Pass Generated!</h2>
        <p className="text-slate-400 text-sm mb-6">Show this QR code at the entrance</p>

        <div className="bg-white rounded-xl p-6 inline-block mb-6">
          <QRCodeSVG id="qr-code" value={ticket.qrData} size={200} level="H" />
        </div>

        <div className="space-y-2 text-left bg-white/5 rounded-xl p-4 mb-6">
          <InfoRow label="Owner" value={ticket.ownerName} />
          <InfoRow label="Vehicle" value={ticket.vehicleNumber} />
          <InfoRow label="Type" value={`${typeIcon[ticket.vehicleType] || ''} ${ticket.vehicleType}`} />
          <InfoRow label="Slot" value={`${ticket.slotNumber} (Floor ${ticket.floor})`} />
          <InfoRow label="Rate" value={ticket.rate} />
          <InfoRow label="Status" value={ticket.status} />
          <InfoRow label="Ticket ID" value={ticket.ticketId} mono />
        </div>

        <div className="flex gap-3">
          <button onClick={downloadQR}
            className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors">
            Download QR
          </button>
          <button onClick={() => navigate('/')}
            className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
            Book Another
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-white/5 last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className={`text-white text-sm ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  );
}
