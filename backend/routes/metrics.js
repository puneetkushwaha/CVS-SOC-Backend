const express = require('express');
const router = express.Router();
const metricsController = require('../controllers/metricsController');
const complianceController = require('../controllers/complianceController');

router.get('/', metricsController.getMetrics);
router.get('/dashboard', metricsController.getDashboardData);
router.get('/compliance', complianceController.getComplianceScore);
router.get('/ai-insights', metricsController.getAIInsights);

module.exports = router;
