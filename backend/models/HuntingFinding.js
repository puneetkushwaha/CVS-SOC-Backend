const mongoose = require('mongoose');

const huntingFindingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['ANOMALY', 'PATTERN', 'LATERAL_MOVEMENT', 'BEHAVIORAL'],
    default: 'ANOMALY'
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 70
  },
  related_events: [{
    type: String // IDs of events that formed this pattern
  }],
  mitigation_suggestion: String,
  status: {
    type: String,
    enum: ['NEW', 'INVESTIGATING', 'VERIFIED', 'FALSE_POSITIVE', 'RESOLVED'],
    default: 'NEW'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const HuntingFinding = mongoose.model('HuntingFinding', huntingFindingSchema);

module.exports = HuntingFinding;
