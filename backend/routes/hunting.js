const express = require('express');
const router = express.Router();
const huntingController = require('../controllers/huntingController');

router.get('/findings', huntingController.getFindings);
router.post('/trigger', huntingController.triggerManualHunt);
router.patch('/findings/:id', huntingController.updateFindingStatus);

module.exports = router;
