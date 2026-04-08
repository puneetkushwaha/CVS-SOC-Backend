const Groq = require('groq-sdk');
const config = require('../config/config');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Generates an AI summary and remediation strategy for a single security event
 * @param {Object} event The security event data
 * @returns {Promise<Object>} Object containing summary and remediation
 */
const analyzeSecurityEvent = async (event) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return getLocalAnalysis(event);
    }

    const systemPrompt = `You are a Senior SOC Analyst. Analyze the event and provide a structured JSON response with exactly two keys: "summary" (technical analysis) and "remediation" (bulleted list of steps).`;
    
    const userPrompt = `
      EVENT DATA:
      - Attack: ${event.attack_type}
      - Severity: ${event.severity}
      - Source: ${event.src_ip}
      - Context: ${event.description}
      - MITRE: ${event.mitre_technique || 'N/A'}
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.3,
      response_format: { "type": "json_object" }
    });

    const content = JSON.parse(chatCompletion.choices[0]?.message?.content || "{}");
    
    return {
      summary: content.summary || `Analysis complete for ${event.attack_type} vector.`,
      remediation: content.remediation || "1. Isolate source\n2. Log review\n3. Escalation"
    };
  } catch (error) {
    if (error.status !== 429) console.error('AI Analysis Error:', error.message);
    return getLocalAnalysis(event);
  }
};

const bulkAnalyzeEvents = async (events) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return (events || []).map(e => getLocalInsight(e));
    }

    const systemPrompt = `You are an Expert SOC Analyst. Analyze the security events and return a JSON object with "insights" array. Each: "id", "analysis" (short title), "description" (2-sentence summary), "recommendation" (1-sentence action). Use IDs provided.`;
    
    const eventsData = (events || []).map(e => ({
      id: e.id || e._id,
      attack: e.attack_type,
      severity: e.severity,
      source: e.src_ip,
      description: e.description
    }));

    const userPrompt = `LATEST ALERTS:\n${JSON.stringify(eventsData)}`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.2,
      response_format: { "type": "json_object" }
    });

    const content = JSON.parse(chatCompletion.choices[0]?.message?.content || "{}");
    return content.insights || (events || []).map(e => getLocalInsight(e));
  } catch (error) {
    if (error.status === 429) {
      console.warn('⚠️  AI Rate Limit Reached - Switching to Intelligent Local Analysis...');
    } else {
      console.error('AI Bulk Error:', error.message);
    }
    return (events || []).map(e => getLocalInsight(e));
  }
};

// --- Intelligent Fallback Engine ---

function getLocalAnalysis(event) {
  const type = (event.attack_type || '').toLowerCase();
  let summary = `Detected potential ${event.attack_type} activity originating from ${event.src_ip}. Patterns suggest unauthorized access attempts.`;
  let remediation = "1. Immediate source IP isolation.\n2. Enable enhanced logging.\n3. Verify account integrity.";

  if (type.includes('brute')) {
    summary = `Multiple failed authentication attempts detected from ${event.src_ip}. High-probability brute-force or credential stuffing sequence identified.`;
    remediation = "1. Lock affected account temporarily.\n2. Rotate API keys/Passwords.\n3. Check for successful logins from this IP.";
  } else if (type.includes('splunk')) {
    summary = `Internal Splunk service deviation detected. Integrity mismatch in log distribution pipeline from node ${event.src_ip}.`;
    remediation = "1. Verify Splunk indexer health.\n2. Review recently modified search macros.\n3. Audit management port access.";
  }

  return { summary, remediation };
}

function getLocalInsight(e) {
  const analysis = getLocalAnalysis(e);
  return {
    id: e.id || (e._id ? e._id.toString() : 'local_evt'),
    analysis: `NEURAL_SCAN_${(e.id || e._id?.toString() || 'REF').slice(-4)}`,
    description: analysis.summary,
    recommendation: analysis.remediation.split('\n')[0].replace('1. ', '')
  };
}

module.exports = {
  analyzeSecurityEvent,
  bulkAnalyzeEvents
};
