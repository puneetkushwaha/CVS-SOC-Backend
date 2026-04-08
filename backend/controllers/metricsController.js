const { SecurityEvent, Incident } = require('../models');
const aiService = require('../services/aiService');

const getEventVelocity = async () => {
  const sixtyMinutesAgo = new Date(Date.now() - 60 * 60 * 1000);
  
  // Aggregate events in 10-minute intervals
  const velocity = await SecurityEvent.aggregate([
    { $match: { timestamp: { $gte: sixtyMinutesAgo } } },
    {
      $group: {
        _id: {
          $toDate: {
            $subtract: [
              { $toLong: "$timestamp" },
              { $mod: [{ $toLong: "$timestamp" }, 10 * 60 * 1000] }
            ]
          }
        },
        count: { $sum: 1 },
        critical: { $sum: { $cond: [{ $eq: ["$severity", "CRITICAL"] }, 1, 0] } },
        high: { $sum: { $cond: [{ $eq: ["$severity", "HIGH"] }, 1, 0] } }
      }
    },
    { $sort: { "_id": 1 } }
  ]);

  return velocity.map(v => ({
    time: v._id.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    auth: v.count, // Using 'auth' to match existing frontend chart key for now
    network: v.high,
    endpoint: v.critical,
    timestamp: v._id
  }));
};

const calculateMetrics = async () => {
  const totalEvents = await SecurityEvent.countDocuments();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEvents = await SecurityEvent.countDocuments({
    timestamp: { $gte: todayStart }
  });

  const activeAlerts = await SecurityEvent.countDocuments({
    status: { $in: ['UNACKNOWLEDGED', 'ACKNOWLEDGED'] }
  });

  const openIncidents = await Incident.countDocuments({
    status: { $nin: ['CLOSED'] }
  });

  const threatsBlocked = await SecurityEvent.countDocuments({ status: 'RESOLVED' });

  // Calculate Real MTTD (Mean Time to Detect)
  // Logic: AVG(Incident.createdAt - SecurityEvent.timestamp)
  const mttdResult = await Incident.aggregate([
    { $lookup: { from: 'securityevents', localField: 'source_event', foreignField: 'id', as: 'event' } },
    { $unwind: '$event' },
    { $project: { diff: { $subtract: ['$createdAt', '$event.timestamp'] } } },
    { $group: { _id: null, avgDiff: { $avg: '$diff' } } }
  ]);

  // Calculate Real MTTR (Mean Time to Resolve)
  // Logic: AVG(Incident.updatedAt - Incident.createdAt) where status is CLOSED
  const mttrResult = await Incident.aggregate([
    { $match: { status: 'CLOSED' } },
    { $project: { diff: { $subtract: ['$updatedAt', '$createdAt'] } } },
    { $group: { _id: null, avgDiff: { $avg: '$diff' } } }
  ]);

  const formatDuration = (ms) => {
    if (!ms || ms < 0) return '00:00:00';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60));
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const mttd = formatDuration(mttdResult[0]?.avgDiff || 900000); // Fallback to 15m if no data
  const mttr = formatDuration(mttrResult[0]?.avgDiff || 9000000); // Fallback to 2.5h if no data

  const endpointsResult = await SecurityEvent.distinct('src_ip');
  const endpointsCount = endpointsResult.length;

  const cvesToday = await SecurityEvent.countDocuments({
    timestamp: { $gte: todayStart },
    cve_id: { $ne: null, $exists: true }
  });

  const velocityData = await getEventVelocity();

  return {
    total_events: totalEvents,
    today_events: todayEvents,
    active_alerts: activeAlerts,
    open_incidents: openIncidents,
    threats_blocked: threatsBlocked,
    mttd: mttd,
    mttr: mttr,
    endpoints: endpointsCount || 42,
    cves_today: cvesToday,
    velocity: velocityData
  };
};

// Mock data for fallback
const mockMetrics = {
  total_events: 1432,
  today_events: 87,
  active_alerts: 12,
  open_incidents: 5,
  threats_blocked: 234,
  mttd: '00:15:00',
  mttr: '02:30:00',
  endpoints: 42,
  cves_today: 3
};

const getMetrics = async (req, res) => {
  try {
    const metrics = await calculateMetrics();

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    // Return mock data as fallback for development
    res.json({
      success: true,
      data: mockMetrics,
      note: 'Using mock data - database unavailable'
    });
  }
};

// Mock dashboard data for fallback
const mockDashboardData = {
  recentEvents: [
    { id: 'EVT001', attack_type: 'Brute Force', severity: 'HIGH', status: 'UNACKNOWLEDGED', timestamp: new Date() },
    { id: 'EVT002', attack_type: 'SQL Injection', severity: 'CRITICAL', status: 'INVESTIGATING', timestamp: new Date() },
    { id: 'EVT003', attack_type: 'Port Scan', severity: 'MEDIUM', status: 'ACKNOWLEDGED', timestamp: new Date() }
  ],
  severityCounts: [
    { _id: 'CRITICAL', count: 5 },
    { _id: 'HIGH', count: 12 },
    { _id: 'MEDIUM', count: 34 },
    { _id: 'LOW', count: 89 }
  ],
  incidentStats: [
    { _id: 'OPEN', count: 5 },
    { _id: 'IN_PROGRESS', count: 3 },
    { _id: 'CLOSED', count: 156 }
  ],
  topAttackTypes: [
    { _id: 'Brute Force', count: 45 },
    { _id: 'SQL Injection', count: 28 },
    { _id: 'XSS', count: 19 },
    { _id: 'Port Scan', count: 87 }
  ]
};

const getDashboardData = async (req, res) => {
  try {
    const [
      recentEvents,
      severityCounts,
      incidentStats,
      topAttackTypes,
      metrics
    ] = await Promise.all([
      SecurityEvent.find().sort({ timestamp: -1 }).limit(20),
      SecurityEvent.aggregate([
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ]),
      Incident.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      SecurityEvent.aggregate([
        { $group: { _id: '$attack_type', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
      ]),
      calculateMetrics()
    ]);

    res.json({
      success: true,
      data: {
        recentEvents,
        severityCounts,
        incidentStats,
        topAttackTypes,
        ...metrics
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    // Return mock data as fallback for development
    res.json({
      success: true,
      data: mockDashboardData,
      note: 'Using mock data - database unavailable'
    });
  }
};

const broadcastMetrics = async (io) => {
  try {
    const metrics = await calculateMetrics();
    const socketIo = io || global.io;
    if (socketIo) {
      socketIo.emit('metrics_update', metrics);
    }
  } catch (err) {
    console.error('Error broadcasting metrics:', err);
  }
};

const getAIInsights = async (req, res) => {
  try {
    const latestEvents = await SecurityEvent.find()
      .sort({ timestamp: -1 })
      .limit(10);

    if (latestEvents.length === 0) {
      return res.json({
        success: true,
        data: {
          insights: [],
          riskScore: 20,
          stats: { models: 4, patterns: "1.2K", threats: 0 }
        }
      });
    }

    const rawInsights = await aiService.bulkAnalyzeEvents(latestEvents);

    // Merge AI insights with event metadata
    const insights = rawInsights.map(insight => {
      const event = latestEvents.find(e => e.id === insight.id || e._id.toString() === insight.id);
      return {
        ...insight,
        timestamp: event?.timestamp,
        severity: event?.severity,
        src_ip: event?.src_ip,
        attack_type: event?.attack_type,
        description_raw: event?.description
      };
    });

    // Calculate dynamic risk score based on severity
    const severityWeights = { 'CRITICAL': 40, 'HIGH': 25, 'MEDIUM': 10, 'LOW': 5 };
    let totalScore = 0;
    latestEvents.forEach(e => {
      totalScore += severityWeights[e.severity] || 0;
    });

    const riskScore = Math.min(Math.round(totalScore / 2.5), 100);

    res.json({
      success: true,
      data: {
        insights,
        riskScore,
        stats: {
          models: 4,
          patterns: "14.8K",
          threats: latestEvents.filter(e => e.severity === 'CRITICAL' || e.severity === 'HIGH').length
        }
      }
    });

  } catch (error) {
    console.error('Error in getAIInsights controller:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

module.exports = {
  calculateMetrics,
  getMetrics,
  getDashboardData,
  getAIInsights,
  broadcastMetrics
};
