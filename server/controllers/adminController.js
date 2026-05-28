const ParkingSlot = require('../models/ParkingSlot');
const ParkingTicket = require('../models/ParkingTicket');
const Transaction = require('../models/Transaction');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const totalSlots = await ParkingSlot.countDocuments();
    const available = await ParkingSlot.countDocuments({ status: 'available' });
    const occupied = await ParkingSlot.countDocuments({ status: 'occupied' });
    const reserved = await ParkingSlot.countDocuments({ status: 'reserved' });

    // Slot breakdown by type
    const carSlots = await ParkingSlot.countDocuments({ type: 'car' });
    const carAvailable = await ParkingSlot.countDocuments({ type: 'car', status: 'available' });
    const bikeSlots = await ParkingSlot.countDocuments({ type: 'bike' });
    const bikeAvailable = await ParkingSlot.countDocuments({ type: 'bike', status: 'available' });
    const truckSlots = await ParkingSlot.countDocuments({ type: 'truck' });
    const truckAvailable = await ParkingSlot.countDocuments({ type: 'truck', status: 'available' });

    const totalTickets = await ParkingTicket.countDocuments();
    const activeTickets = await ParkingTicket.countDocuments({ status: { $in: ['active', 'parked'] } });

    // Revenue
    const revenue = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenue[0]?.total || 0;

    // Recent transactions
    const recentTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(20);

    // Recent tickets
    const recentTickets = await ParkingTicket.find()
      .populate('slotId', 'slotNumber floor')
      .sort({ createdAt: -1 })
      .limit(20)
      .select('ticketId vehicleNumber vehicleType ownerName status entryTime exitTime createdAt');

    res.json({
      slots: { total: totalSlots, available, occupied, reserved },
      slotsByType: {
        car: { total: carSlots, available: carAvailable },
        bike: { total: bikeSlots, available: bikeAvailable },
        truck: { total: truckSlots, available: truckAvailable }
      },
      totalTickets,
      activeTickets,
      totalRevenue,
      recentTransactions,
      recentTickets
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
