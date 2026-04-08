const express = require('express');
const router = express.Router();
const integrationController = require('../controllers/integrationController');

// The io object is passed in server.js via a middleware: req.io

router.post('/splunk', integrationController.handleSplunkWebhook);
router.get('/splunk/status', (req, res) => {
  res.status(200).json({ 
    success: true, 
    status: 'connected', 
    lastEvent: new Date() 
  });
});

module.exports = router;
