const express = require('express');
const router = express.Router();
const mitigationController = require('../controllers/mitigationController');

// In a real app, these should be restricted to 'ADMIN' role only
router.post('/block', mitigationController.blockIP);
router.post('/unblock', mitigationController.unblockIP);

module.exports = router;
