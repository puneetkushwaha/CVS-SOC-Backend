# 🚀 Real-Time SIEM Integration Guide

## Overview

Your SOC Dashboard now supports **100% real-time data ingestion** from actual security tools, websites, and applications. No simulations, no fake data - only real security events from your infrastructure.

## 🔌 Integration Methods

### Method 1: Webhook (Recommended for Custom Applications)

Send security events directly from your website or application using HTTP POST requests.

#### Webhook Endpoint
```
POST http://localhost:5000/api/webhooks/custom
```

#### Request Format
```json
{
  "source": "My Website",
  "events": [
    {
      "timestamp": "2024-03-31T16:00:00Z",
      "severity": "HIGH",
      "type": "SQL Injection Attempt",
      "source_ip": "192.168.1.100",
      "destination_ip": "10.0.0.50",
      "description": "Detected SQL injection attempt on login form",
      "country": "United States",
      "city": "New York"
    }
  ]
}
```

#### Example Code (Node.js)
```javascript
async function sendSecurityEvent(eventData) {
  const response = await fetch('http://localhost:5000/api/webhooks/custom', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY' // Optional
    },
    body: JSON.stringify({
      source: 'My E-commerce Site',
      events: [{
        timestamp: new Date(),
        severity: 'CRITICAL',
        type: 'XSS Attack Detected',
        source_ip: req.ip,
        description: 'Cross-site scripting attempt blocked',
        ...eventData
      }]
    })
  });
  
  const result = await response.json();
  console.log('✅ Event sent:', result);
}

// Usage in your application
app.post('/login', async (req, res) => {
  // Your login logic...
  
  // Send security event
  if (suspiciousActivity) {
    await sendSecurityEvent({ /* event details */ });
  }
});
```

---

### Method 2: Splunk Enterprise/Cloud Integration

Automatically pull events from Splunk using saved searches.

#### Setup Steps:

1. **In SOC Dashboard:**
   - Go to Settings → SIEM Integrations
   - Click "Add Integration"
   - Select Type: "Splunk"
   - Enter your Splunk URL: `https://your-splunk:8089`
   - Add username/password or API token

2. **In Splunk:**
   - Create a saved search with real-time alerting
   - Configure webhook action to send to: `http://localhost:5000/api/webhooks/splunk`

#### Splunk Search Query Example:
```
index=security sourcetype=syslog severity=* 
| fields _time, severity, src_ip, dest_ip, signature, Message
| head 100
```

---

### Method 3: Auto-Polling from SIEM API

For SIEM tools that support REST APIs (QRadar, ArcSight, etc.)

#### Configuration:
- **Type**: SIEM
- **URL**: `https://your-siem.com/api/events`
- **API Key**: Your SIEM API token
- **Polling Interval**: 60000ms (1 minute)

The system will automatically poll your SIEM every minute for new events.

---

## 📊 Severity Mapping

Your events will be automatically categorized:

| Your Severity | Mapped To |
|---------------|-----------|
| low, info, 1 | LOW |
| medium, warning, 2 | MEDIUM |
| high, error, 3 | HIGH |
| critical, fatal, 4 | CRITICAL |

---

## 🎯 Real-Time Features

### WebSocket Streaming
All events are instantly pushed to the dashboard via WebSocket:
- ✅ Instant appearance on Threat Map
- ✅ Real-time Alerts feed updates
- ✅ Live metrics recalculation
- ✅ Automatic incident creation for HIGH/CRITICAL events

### Auto-Incident Creation
Events with severity **HIGH** or **CRITICAL** automatically create incidents:
- Related events linked
- Timeline tracking
- Assignment workflow ready

---

## 🛠️ Complete Integration Example

### E-commerce Website Security Monitoring

```javascript
// middleware/securityLogger.js
const SOC_DASHBOARD_URL = 'http://localhost:5000/api/webhooks/custom';

async function logSecurityEvent(req, eventType, severity, details) {
  try {
    await fetch(SOC_DASHBOARD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'E-commerce Platform',
        events: [{
          timestamp: new Date(),
          severity: severity,
          type: eventType,
          source_ip: req.ip,
          destination_ip: req.headers.host,
          country: req.get('CF-IPCountry') || 'Unknown',
          description: `${eventType} detected`,
          rawLog: JSON.stringify({
            url: req.url,
            method: req.method,
            userAgent: req.get('user-agent'),
            ...details
          })
        }]
      })
    });
  } catch (error) {
    console.error('Failed to send security event:', error);
  }
}

// Usage in routes
app.post('/checkout', async (req, res) => {
  try {
    // Check for fraud
    if (isSuspiciousTransaction(req)) {
      await logSecurityEvent(
        req, 
        'Fraudulent Transaction Attempt', 
        'CRITICAL',
        { amount: req.body.amount, userId: req.body.userId }
      );
    }
    
    // Process transaction...
  } catch (error) {
    await logSecurityEvent(
      req, 
      'Payment Processing Error', 
      'HIGH',
      { error: error.message }
    );
  }
});
```

---

## 🔐 Authentication (Optional)

Secure your webhooks with API keys:

### Backend Configuration (.env)
```env
WEBHOOK_API_KEY=your-secret-api-key-here
```

### Client Request
```javascript
headers: {
  'Authorization': 'Bearer your-secret-api-key-here'
}
```

---

## 📈 Monitoring & Health Checks

### Check Integration Status
```bash
GET http://localhost:5000/api/webhooks/integrations
```

Response:
```json
{
  "success": true,
  "count": 2,
  "integrations": [
    {
      "id": "custom-1711900000000",
      "name": "My Website",
      "type": "custom",
      "status": "synced",
      "lastSync": "2024-03-31T16:00:00Z",
      "active": true
    }
  ]
}
```

---

## 🎛️ Dashboard Usage

### View Real-Time Events
1. **Threat Map** - Geographic visualization of attacks
2. **Alerts** - Live feed of all security events
3. **Analytics** - Metrics, trends, and statistics
4. **Incidents** - Manage high-severity events

### Filter & Search
- By severity (LOW, MEDIUM, HIGH, CRITICAL)
- By source (Splunk, Custom, SIEM)
- By time range
- By event type

---

## 🚨 Alert Configuration

Set up notifications for critical events:

```javascript
// In your backend
io.on('connection', (socket) => {
  socket.on('subscribe', (room) => {
    socket.join(room);
  });
});

// When event arrives
io.emit('new_security_events', {
  source: 'My Website',
  count: 1,
  events: [/* events */]
});
```

Frontend will automatically show alerts and update dashboards.

---

## 💡 Best Practices

1. **Use appropriate severity levels** - Don't mark everything as CRITICAL
2. **Include rich context** - IP addresses, user agents, URLs
3. **Batch events** - Send multiple events in one request when possible
4. **Implement retry logic** - Handle network failures gracefully
5. **Monitor integration health** - Check last sync times regularly

---

## 🆘 Troubleshooting

### Events not appearing?
1. Check backend logs for webhook reception
2. Verify CORS settings if calling from browser
3. Ensure backend server is running on port 5000
4. Test endpoint with curl:
   ```bash
   curl -X POST http://localhost:5000/api/webhooks/custom \
     -H "Content-Type: application/json" \
     -d '{"source":"test","events":[{"severity":"HIGH","type":"Test"}]}'
   ```

### WebSocket not connecting?
1. Check frontend console for errors
2. Verify Socket.IO client version matches server
3. Check firewall rules for port 5000

---

## 📞 Support

For issues or questions:
- Check backend logs: `tail -f backend/logs/error.log`
- Review WebSocket events in browser DevTools
- Test integrations via the SIEM Integration page

---

**🎉 You're now ready to receive real-time security events from your entire infrastructure!**
