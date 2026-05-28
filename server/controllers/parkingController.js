const { v4: uuidv4 } = require('uuid');
const ParkingSlot = require('../models/ParkingSlot');
const ParkingTicket = require('../models/ParkingTicket');
const Transaction = require('../models/Transaction');
const { emitSlotUpdate } = require('../sockets/parkingSocket');

// Parking rates per hour (in ₹)
const RATES = { car: 20, bike: 10, truck: 40 };

// POST /api/parking/book
exports.bookSlot = async (req, res) => {
  try {
    const { vehicleNumber, vehicleType, ownerName, phone } = req.body;
    if (!vehicleNumber || !vehicleType || !ownerName || !phone) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check duplicate active ticket for this vehicle
    const existing = await ParkingTicket.findOne({
      vehicleNumber: vehicleNumber.toUpperCase(),
      status: { $in: ['active', 'parked'] }
    });
    if (existing) {
      return res.status(409).json({ error: 'Vehicle already has an active parking pass' });
    }

    // Auto-allocate: find first available slot matching vehicle type
    const slot = await ParkingSlot.findOne({ type: vehicleType, status: 'available' });
    if (!slot) {
      return res.status(400).json({ error: `No ${vehicleType} slots available` });
    }

    const ticketId = uuidv4();
    const qrData = JSON.stringify({ ticketId, vehicleNumber: vehicleNumber.toUpperCase(), slotNumber: slot.slotNumber });

    const ticket = await ParkingTicket.create({
      ticketId,
      vehicleNumber: vehicleNumber.toUpperCase(),
      vehicleType,
      ownerName,
      phone,
      slotId: slot._id,
      qrData
    });

    // Reserve slot
    slot.status = 'reserved';
    slot.currentTicketId = ticket._id;
    await slot.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('slotUpdate', await getSlotStats());
    await emitSlotUpdate(io);

    res.status(201).json({
      ticket: {
        ticketId: ticket.ticketId,
        vehicleNumber: ticket.vehicleNumber,
        vehicleType: ticket.vehicleType,
        ownerName: ticket.ownerName,
        slotNumber: slot.slotNumber,
        floor: slot.floor,
        qrData: ticket.qrData,
        status: ticket.status,
        rate: `₹${RATES[vehicleType]}/hr`
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/parking/entry
exports.vehicleEntry = async (req, res) => {
  try {
    const { ticketId } = req.body;
    if (!ticketId) return res.status(400).json({ error: 'ticketId is required' });

    const ticket = await ParkingTicket.findOne({ ticketId }).populate('slotId');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (ticket.status === 'parked') {
      return res.status(400).json({ error: 'Vehicle already inside — duplicate scan' });
    }
    if (ticket.status === 'exited') {
      return res.status(400).json({ error: 'Ticket already used and exited' });
    }

    ticket.status = 'parked';
    ticket.entryTime = new Date();
    await ticket.save();

    // Mark slot as occupied
    await ParkingSlot.findByIdAndUpdate(ticket.slotId._id, { status: 'occupied' });

    const io = req.app.get('io');
    io.emit('slotUpdate', await getSlotStats());
    await emitSlotUpdate(io);

    res.json({
      message: 'Entry recorded',
      vehicleNumber: ticket.vehicleNumber,
      slotNumber: ticket.slotId.slotNumber,
      entryTime: ticket.entryTime
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/parking/exit
exports.vehicleExit = async (req, res) => {
  try {
    const { ticketId } = req.body;
    if (!ticketId) return res.status(400).json({ error: 'ticketId is required' });

    const ticket = await ParkingTicket.findOne({ ticketId }).populate('slotId');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (ticket.status !== 'parked') {
      return res.status(400).json({ error: `Cannot exit — current status is "${ticket.status}"` });
    }

    const exitTime = new Date();
    const durationMs = exitTime - ticket.entryTime;
    const durationMinutes = Math.max(1, Math.ceil(durationMs / 60000));
    const durationHours = Math.ceil(durationMinutes / 60);
    const amount = durationHours * RATES[ticket.vehicleType];

    ticket.status = 'exited';
    ticket.exitTime = exitTime;
    await ticket.save();

    // Free the slot
    await ParkingSlot.findByIdAndUpdate(ticket.slotId._id, {
      status: 'available',
      currentTicketId: null
    });

    // Create transaction record
    await Transaction.create({
      ticketId: ticket.ticketId,
      vehicleNumber: ticket.vehicleNumber,
      slotNumber: ticket.slotId.slotNumber,
      vehicleType: ticket.vehicleType,
      entryTime: ticket.entryTime,
      exitTime,
      durationMinutes,
      amount
    });

    const io = req.app.get('io');
    io.emit('slotUpdate', await getSlotStats());
    await emitSlotUpdate(io);

    res.json({
      message: 'Exit recorded',
      vehicleNumber: ticket.vehicleNumber,
      slotNumber: ticket.slotId.slotNumber,
      duration: `${durationMinutes} min`,
      amount: `₹${amount}`,
      amountRaw: amount
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Helper: get slot statistics
async function getSlotStats() {
  const total = await ParkingSlot.countDocuments();
  const available = await ParkingSlot.countDocuments({ status: 'available' });
  const occupied = await ParkingSlot.countDocuments({ status: 'occupied' });
  const reserved = await ParkingSlot.countDocuments({ status: 'reserved' });
  return { total, available, occupied, reserved };
}

exports.getSlotStats = getSlotStats;
