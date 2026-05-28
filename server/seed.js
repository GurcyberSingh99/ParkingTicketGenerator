require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const ParkingSlot = require('./models/ParkingSlot');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Seed admin user
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const hashed = await bcrypt.hash('admin123', 10);
      await User.create({ username: 'admin', password: hashed, role: 'admin' });
      console.log('Admin user created (admin / admin123)');
    } else {
      console.log('Admin user already exists');
    }

    // Seed parking slots
    const slotCount = await ParkingSlot.countDocuments();
    if (slotCount === 0) {
      const slots = [];
      // Floor A: 50 car slots
      for (let i = 1; i <= 50; i++) {
        slots.push({ slotNumber: `A${i}`, floor: 'A', type: 'car' });
      }
      // Floor B: 50 bike slots
      for (let i = 1; i <= 50; i++) {
        slots.push({ slotNumber: `B${i}`, floor: 'B', type: 'bike' });
      }
      // Floor C: 20 truck slots
      for (let i = 1; i <= 20; i++) {
        slots.push({ slotNumber: `C${i}`, floor: 'C', type: 'truck' });
      }
      await ParkingSlot.insertMany(slots);
      console.log('Parking slots created: 50 car (A), 50 bike (B), 20 truck (C)');
    } else {
      console.log(`${slotCount} parking slots already exist`);
    }

    await mongoose.disconnect();
    console.log('Seed complete');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
