const { SecurityEvent, Incident } = require('../models');

/**
 * Calculates a dynamic compliance score based on incident response performance
 * Score = (Resolved Critical Alerts / Total Critical Alerts) * 100
 */
const getComplianceScore = async (req, res) => {
  try {
    const totalCritical = await SecurityEvent.countDocuments({ severity: 'CRITICAL' });
    const resolvedCritical = await SecurityEvent.countDocuments({ 
      severity: 'CRITICAL', 
      status: 'RESOLVED' 
    });

    // Weighted score component 1: Critical Resolution Rate
    const criticalRate = totalCritical > 0 ? (resolvedCritical / totalCritical) * 100 : 100;

    // Weighted score component 2: SLA Adherence
    const overdueIncidents = await Incident.countDocuments({
      status: { $nin: ['CLOSED'] },
      sla_deadline: { $lt: new Date() }
    });
    const totalIncidents = await Incident.countDocuments();
    const slaRate = totalIncidents > 0 ? ((totalIncidents - overdueIncidents) / totalIncidents) * 100 : 100;

    // Final Weighted Score (60% Response Rate, 40% SLA Adherence)
    const overallScore = Math.round((criticalRate * 0.6) + (slaRate * 0.4));

    // Audit Logs (recent compliant actions)
    const auditLogs = await SecurityEvent.find({ 
      status: { $in: ['ACKNOWLEDGED', 'RESOLVED'] } 
    })
    .sort({ updatedAt: -1 })
    .limit(10)
    .select('id status attack_type updatedAt');

    res.json({
      success: true,
      data: {
        score: overallScore,
        metrics: {
          critical_resolution: Math.round(criticalRate),
          sla_adherence: Math.round(slaRate),
          total_critical: totalCritical,
          resolved_critical: resolvedCritical
        },
        auditLogs
      }
    });
  } catch (error) {
    console.error('Compliance score error:', error);
    res.status(500).json({ success: false, error: 'Failed to calculate compliance score' });
  }
};

module.exports = {
  getComplianceScore
};
