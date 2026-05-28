const ParkingSlot = require('../models/ParkingSlot');
const ParkingTicket = require('../models/ParkingTicket');

async function getAllSlotsWithDetails() {
  const slots = await ParkingSlot.find().lean();
  for (const slot of slots) {
    if (slot.currentTicketId) {
      const ticket = await ParkingTicket.findById(slot.currentTicketId).lean();
      if (ticket) {
        slot.vehicleNumber = ticket.vehicleNumber;
        slot.ownerName = ticket.ownerName;
      }
    }
  }
  return slots;
}

async function getSlotStatsLocal() {
  const total = await ParkingSlot.countDocuments();
  const available = await ParkingSlot.countDocuments({ status: 'available' });
  const occupied = await ParkingSlot.countDocuments({ status: 'occupied' });
  const reserved = await ParkingSlot.countDocuments({ status: 'reserved' });
  return { total, available, occupied, reserved };
}

module.exports = (io) => {
  io.on('connection', async (socket) => {
    console.log('Client connected:', socket.id);

    try {
      const stats = await getSlotStatsLocal();
      socket.emit('slotUpdate', stats);

      const slots = await getAllSlotsWithDetails();
      socket.emit('slotsData', slots);
    } catch (err) {
      console.error('Socket stats error:', err.message);
    }

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};

// Standalone helper for controllers to call
module.exports.emitSlotUpdate = async (io) => {
  const slots = await getAllSlotsWithDetails();
  io.emit('slotsData', slots);
};
