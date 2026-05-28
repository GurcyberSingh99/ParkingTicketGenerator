const mongoose = require('mongoose');

const parkingSlotSchema = new mongoose.Schema({
  slotNumber: { type: String, required: true, unique: true },
  floor: { type: String, required: true },
  type: { type: String, enum: ['car', 'bike', 'truck'], required: true },
  status: { type: String, enum: ['available', 'occupied', 'reserved'], default: 'available' },
  currentTicketId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingTicket', default: null }
});

module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);
