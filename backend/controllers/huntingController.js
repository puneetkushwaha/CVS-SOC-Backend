const { HuntingFinding } = require('../models');
const huntingService = require('../services/huntingService');

/**
 * Hunting Controller
 * Manages neural scan discoveries and manual triggers
 */

const getFindings = async (req, res) => {
  try {
    const findings = await HuntingFinding.find().sort({ timestamp: -1 });

    res.json({
      success: true,
      data: findings
    });
  } catch (err) {
    console.error('Error fetching hunting findings:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch hunting findings' });
  }
};

const triggerManualHunt = async (req, res) => {
  try {
    const finding = await huntingService.performAutonomousHunt();

    res.json({
      success: true,
      message: finding ? `✅  New Threat Discovery: [${finding.title}]` : '🕵️‍♂️  No new patterns detected in recent telemetry.',
      data: finding
    });

  } catch (error) {
    console.error('Error triggering manual hunt:', error);
    res.status(500).json({ success: false, error: 'Hunt execution failed' });
  }
};

const updateFindingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const finding = await HuntingFinding.findByIdAndUpdate(id, { status }, { new: true });

    res.json({
      success: true,
      data: finding
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update finding status' });
  }
};

module.exports = {
  getFindings,
  triggerManualHunt,
  updateFindingStatus
};
