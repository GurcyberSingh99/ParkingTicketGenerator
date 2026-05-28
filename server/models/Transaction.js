const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  ticketId: { type: String, required: true },
  vehicleNumber: { type: String, required: true },
  slotNumber: { type: String, required: true },
  vehicleType: { type: String, required: true },
  entryTime: { type: Date, required: true },
  exitTime: { type: Date, required: true },
  durationMinutes: { type: Number, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['completed'], default: 'completed' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
