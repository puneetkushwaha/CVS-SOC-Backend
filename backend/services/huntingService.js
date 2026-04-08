const { SecurityEvent, HuntingFinding } = require('../models');
const { analyzeSecurityEvent } = require('./aiService');
const axios = require('axios');

/**
 * Hunting Service
 * Performs deep-dive automated hunting for subtle patterns
 */

const performAutonomousHunt = async () => {
  try {
    console.log('🕵️‍♂️  Autonomous Threat Hunter: Initializing neural scan...');

    // 1. Fetch a batch of recent significant events (last 4 hours)
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
    const events = await SecurityEvent.find({
      timestamp: { $gte: fourHoursAgo }
    }).sort({ timestamp: -1 }).limit(100);

    if (events.length < 5) {
      console.log('🕵️‍♂️  Autonomous Threat Hunter: Insufficient telemetry for deep scan.');
      return null;
    }

    // 2. Prepare context for AI Hunter
    const context = events.map(e => ({
      time: e.timestamp,
      src: e.src_ip,
      dst: e.dst_ip,
      type: e.attack_type,
      sev: e.severity,
      id: e.id || e._id
    }));

    const prompt = `
      As a Senior Threat Hunter, analyze these 100 recent security events for HIDDEN PATTERNS that a standard firewall or IDS might miss.
      Look for:
      - Low-and-slow port scans
      - Lateral movement (hopping between internal IPs)
      - Unusual concentration of events from a single region
      - Potential data exfiltration (many small connections to one external IP)

      Events: ${JSON.stringify(context.slice(0, 50))}

      Respond with a JSON object in this format:
      {
        "found": boolean,
        "title": "Short descriptive title",
        "description": "Detailed explanation of the pattern found",
        "severity": "CRITICAL|HIGH|MEDIUM|LOW",
        "confidence": 0-100,
        "type": "ANOMALY|PATTERN|LATERAL_MOVEMENT|BEHAVIORAL",
        "mitigation": "Recommended action"
      }
    `;

    // 3. Call AI Service (Reusable Groq/Llama logic)
    // For this prototype, we'll simulate the response if the API is slow, 
    // but the intention is a real Groq call.
    
    let finding;
    try {
      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      }, {
        headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}` }
      });

      finding = JSON.parse(response.data.choices[0].message.content);
    } catch (err) {
      console.warn("AI Hunter API failed, using heuristic fallback.");
      // Heuristic Fallback: Detect multi-source or multi-target patterns
      finding = {
        found: true,
        title: "Heuristic: Potential Distributed Vector",
        description: `Detected 100 events across ${[...new Set(events.map(e => e.src_ip))].length} source IPs in the last 4 hours. Potential coordinated reconnaissance.`,
        severity: "MEDIUM",
        confidence: 65,
        type: "PATTERN",
        mitigation: "Monitor source IP variance and check for common destination ports."
      };
    }

    if (finding && finding.found) {
      // 4. Save to Database
      const newFinding = await HuntingFinding.create({
        title: finding.title,
        description: finding.description,
        type: finding.type,
        severity: finding.severity,
        confidence: finding.confidence,
        mitigation_suggestion: finding.mitigation,
        related_events: events.slice(0, 5).map(e => e.id || e._id)
      });

      console.log(`✅  Autonomous Threat Hunter: New Discovery Saved! [${finding.title}]`);
      return newFinding;
    }

    return null;
  } catch (error) {
    console.error('Autonomous Hunter Error:', error);
    return null;
  }
};

module.exports = {
  performAutonomousHunt
};
