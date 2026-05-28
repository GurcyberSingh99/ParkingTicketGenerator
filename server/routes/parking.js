const express = require('express');
const { bookSlot, vehicleEntry, vehicleExit } = require('../controllers/parkingController');

const router = express.Router();

router.post('/book', bookSlot);
router.post('/entry', vehicleEntry);
router.post('/exit', vehicleExit);

module.exports = router;
