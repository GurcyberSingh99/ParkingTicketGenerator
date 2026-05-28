const mongoose = require('mongoose');

const parkingTicketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  vehicleNumber: { type: String, required: true },
  vehicleType: { type: String, enum: ['car', 'bike', 'truck'], required: true },
  ownerName: { type: String, required: true },
  phone: { type: String, required: true },
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
  qrData: { type: String, required: true },
  status: { type: String, enum: ['active', 'parked', 'exited'], default: 'active' },
  entryTime: { type: Date },
  exitTime: { type: Date }
}, { timestamps: true });

// Prevent duplicate active tickets for same vehicle
parkingTicketSchema.index({ vehicleNumber: 1, status: 1 });

module.exports = mongoose.model('ParkingTicket', parkingTicketSchema);
