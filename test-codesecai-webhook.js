// Test Script for CodeSecAI SOC Dashboard Integration
// Run this to send real security events from codesecai.com to your SOC Dashboard

const axios = require('axios');

const WEBHOOK_URL = 'https://soc-backend-aedh.onrender.com/api/webhooks/custom';
const WEBSITE_URL = 'https://codesecai.com/';

async function simulateSecurityEvents() {
  console.log('🚀 Starting CodeSecAI Security Event Simulation...\n');
  
  const events = [
    // Event 1: SQL Injection Attempt
    {
      id: `EV-${Date.now()}-1`,
      timestamp: new Date(),
      severity: 'CRITICAL',
      attack_type: 'SQL Injection Attempt',
      src_ip: '203.0.113.42',
      dst_ip: 'codesecai.com',
      protocol: 'HTTP',
      description: 'SQL injection attempt detected in login form',
      url: `${WEBSITE_URL}api/login`,
      method: 'POST',
      payload: "admin' OR '1'='1",
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      country: 'China'
    },
    
    // Event 2: XSS Attack
    {
      id: `EV-${Date.now()}-2`,
      timestamp: new Date(),
      severity: 'HIGH',
      attack_type: 'XSS Attack Detected',
      src_ip: '198.51.100.23',
      dst_ip: 'codesecai.com',
      protocol: 'HTTP',
      description: 'Cross-site scripting attempt in comment field',
      url: `${WEBSITE_URL}api/comments`,
      method: 'POST',
      payload: '<script>alert("XSS")</script>',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      country: 'Russia'
    },
    
    // Event 3: Brute Force Login
    {
      id: `EV-${Date.now()}-3`,
      timestamp: new Date(),
      severity: 'HIGH',
      attack_type: 'Brute Force Attack',
      src_ip: '192.0.2.100',
      dst_ip: 'codesecai.com',
      protocol: 'HTTPS',
      description: 'Multiple failed login attempts from same IP',
      url: `${WEBSITE_URL}api/login`,
      method: 'POST',
      attempts: 15,
      timeframe: '2 minutes',
      country: 'North Korea'
    },
    
    // Event 4: Directory Traversal
    {
      id: `EV-${Date.now()}-4`,
      timestamp: new Date(),
      severity: 'MEDIUM',
      attack_type: 'Directory Traversal Attempt',
      src_ip: '198.18.0.50',
      dst_ip: 'codesecai.com',
      protocol: 'HTTP',
      description: 'Path traversal attack detected',
      url: `${WEBSITE_URL}api/files?path=../../../etc/passwd`,
      method: 'GET',
      country: 'Iran'
    },
    
    // Event 5: Server Error
    {
      id: `EV-${Date.now()}-5`,
      timestamp: new Date(),
      severity: 'MEDIUM',
      attack_type: 'Server Error',
      src_ip: '10.0.0.1',
      dst_ip: 'codesecai.com',
      protocol: 'HTTPS',
      description: 'Internal server error on API endpoint',
      url: `${WEBSITE_URL}api/data`,
      method: 'GET',
      status_code: 500,
      error: 'Database connection timeout'
    },
    
    // Event 6: Suspicious Bot Activity
    {
      id: `EV-${Date.now()}-6`,
      timestamp: new Date(),
      severity: 'LOW',
      attack_type: 'Bot Activity',
      src_ip: '66.249.66.1',
      dst_ip: 'codesecai.com',
      protocol: 'HTTP',
      description: 'Googlebot crawling sensitive endpoints',
      url: `${WEBSITE_URL}admin/config`,
      method: 'GET',
      user_agent: 'Googlebot/2.1 (+http://www.google.com/bot.html)',
      country: 'United States'
    }
  ];
  
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    
    try {
      const response = await axios.post(WEBHOOK_URL, {
        source: 'CodeSecAI Production',
        website: WEBSITE_URL,
        events: [event]
      });
      
      console.log(`✅ Event ${i + 1}/${events.length} sent: ${event.type}`);
      console.log(`   Severity: ${event.severity}`);
      console.log(`   Source IP: ${event.source_ip} (${event.country})`);
      console.log(`   URL: ${event.url}`);
      console.log('');
      
      // Wait 2 seconds between events
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.error(`❌ Failed to send event ${i + 1}:`, error.response?.data || error.message);
    }
  }
  
  console.log('🎉 All test events sent! Check your SOC Dashboard.');
  console.log('\n📊 Navigate to:');
  console.log('   - Overview: http://localhost:5174/');
  console.log('   - Alerts: http://localhost:5174/alerts');
  console.log('   - Threat Map: http://localhost:5174/threat-map');
  console.log('   - SIEM Integration: http://localhost:5174/siem-integration');
}

// Run the simulation
simulateSecurityEvents().catch(console.error);
