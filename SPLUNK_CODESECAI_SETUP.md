# 🚀 Splunk Integration Setup for CodeSecAI

## Target Website: https://codesecai.com/

---

## 📋 Step-by-Step Configuration

### Step 1: Add Security Logging to Your Website

Add this JavaScript code to your website (`codesecai.com`) to send real-time security events:

#### **Option A: Client-Side (Browser) Monitoring**

```javascript
// security-monitor.js - Add to your website's <head>
(function() {
  const SOC_WEBHOOK_URL = 'http://YOUR_SERVER_IP:5000/api/webhooks/custom';
  
  // Monitor security events
  const securityEvents = [];
  
  // Track failed login attempts
  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    return originalFetch.apply(this, args).catch(error => {
      if (error.message.includes('401') || error.message.includes('403')) {
        sendSecurityEvent('Authentication Failure', 'MEDIUM', {
          url: args[0],
          method: args[1]?.method || 'GET',
          timestamp: new Date()
        });
      }
      throw error;
    });
  };
  
  // Track suspicious activities
  function sendSecurityEvent(type, severity, details) {
    const event = {
      source: 'CodeSecAI Website',
      events: [{
        timestamp: new Date().toISOString(),
        severity: severity,
        type: type,
        source_ip: 'client-ip',
        description: `${type} detected on codesecai.com`,
        url: window.location.href,
        userAgent: navigator.userAgent,
        ...details
      }]
    };
    
    fetch(SOC_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    }).catch(console.error);
  }
  
  // Listen for security-related events
  window.addEventListener('error', (e) => {
    sendSecurityEvent('JavaScript Error', 'LOW', {
      message: e.message,
      filename: e.filename,
      lineno: e.lineno
    });
  });
  
  console.log('✅ CodeSecAI Security Monitor Active');
})();
```

#### **Option B: Server-Side (Node.js/Express)**

```javascript
// middleware/securityLogger.js - Add to your Express app
const SOC_WEBHOOK_URL = 'http://YOUR_SERVER_IP:5000/api/webhooks/custom';

async function logSecurityEvent(req, type, severity, details) {
  try {
    await fetch(SOC_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'CodeSecAI Backend',
        events: [{
          timestamp: new Date(),
          severity: severity,
          type: type,
          source_ip: req.ip,
          destination_ip: req.headers.host,
          description: `${type} on codesecai.com`,
          url: req.originalUrl,
          method: req.method,
          userAgent: req.get('user-agent'),
          ...details
        }]
      })
    });
  } catch (error) {
    console.error('Failed to send security event:', error);
  }
}

// Usage in your routes
app.post('/api/login', async (req, res) => {
  try {
    // Your login logic...
    
    // Log authentication attempt
    await logSecurityEvent(req, 'Login Attempt', 'LOW', {
      email: req.body.email,
      success: true
    });
    
  } catch (error) {
    await logSecurityEvent(req, 'Login Error', 'MEDIUM', {
      error: error.message
    });
  }
});

// Monitor for suspicious activity
app.use((req, res, next) => {
  // Check for SQL injection patterns
  const sqlPatterns = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION)\b)/i;
  
  if (sqlPatterns.test(JSON.stringify(req.query)) || 
      sqlPatterns.test(JSON.stringify(req.body))) {
    
    await logSecurityEvent(req, 'SQL Injection Attempt', 'CRITICAL', {
      payload: req.body || req.query
    });
  }
  
  next();
});
```

---

### Step 2: Configure Splunk to Monitor CodeSecAI

#### **A. If You Have Splunk Enterprise:**

1. **Install Splunk Forwarder** on your web server
2. **Configure inputs.conf**:

```ini
# $SPLUNK_HOME/etc/system/local/inputs.conf

[monitor:///var/log/apache2/access.log]
disabled = false
index = codesecai
sourcetype = access_combined

[monitor:///var/log/apache2/error.log]
disabled = false
index = codesecai
sourcetype = apache_error

[monitor:///var/log/nginx/access.log]
disabled = false
index = codesecai
sourcetype = nginx

[httpinput]
disabled = false
port = 8088
useSSL = false
index = codesecai
```

3. **Create Real-Time Search**:

```spl
index=codesecai sourcetype=access_combined 
| stats count by status, uri, clientip 
| where status >= 400
| eval severity=case(
    status>=500, "HIGH",
    status>=400, "MEDIUM",
    true(), "LOW"
)
```

#### **B. Configure Splunk Webhook to Send to SOC Dashboard:**

1. **In Splunk**, go to **Settings → Data inputs → Webhooks**
2. **Add New Webhook**:
   - **Name**: SOC Dashboard Integration
   - **URL**: `http://YOUR_SERVER_IP:5000/api/webhooks/splunk`
   - **Method**: POST
   - **Content Type**: application/json

3. **Create Alert Action**:

```spl
// Save this search as an alert
index=codesecai (status=4* OR status=5* OR signature=* OR attack=*)
| head 100
| eval _time=strftime(_time, "%Y-%m-%dT%H:%M:%SZ")
| eval severity=case(
    status>=500 OR signature="CRITICAL", "CRITICAL",
    status>=400 OR signature="HIGH", "HIGH",
    true(), "MEDIUM"
)
| table _time, severity, signature, src_ip, dest_ip, status, uri
```

---

### Step 3: Register Integration in SOC Dashboard

1. **Navigate to**: `http://localhost:5174/siem-integration`
2. **Click "Add Integration"**
3. **Fill in the form**:

**For Direct Website Integration:**
- **Name**: CodeSecAI Production
- **Type**: Custom
- **URL**: `https://codesecai.com/api/security-events` (your endpoint)
- **Polling Interval**: 30000 (30 seconds)

**For Splunk Integration:**
- **Name**: CodeSecAI Splunk
- **Type**: Splunk
- **URL**: `https://your-splunk-server:8089`
- **Username**: `admin` (or your username)
- **Password**: `your-password`
- **Search Query**: 
```spl
index=codesecai severity=* | head 100
```
- **Polling Interval**: 60000 (1 minute)

---

### Step 4: Test Integration

#### **Test Webhook Directly:**

```bash
# Send test event
curl -X POST http://YOUR_SERVER_IP:5000/api/webhooks/custom \
  -H "Content-Type: application/json" \
  -d '{
    "source": "CodeSecAI Test",
    "events": [
      {
        "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'",
        "severity": "HIGH",
        "type": "Test Security Event",
        "source_ip": "192.168.1.100",
        "description": "Testing SOC Dashboard integration for codesecai.com",
        "url": "https://codesecai.com/test"
      }
    ]
  }'
```

#### **Verify in Dashboard:**

1. Open your SOC Dashboard: `http://localhost:5174`
2. Navigate to **Alerts** page
3. You should see your test event appear in real-time!

---

### Step 5: Monitor Real-Time Traffic

Once configured, your SOC Dashboard will show:

✅ **Failed HTTP requests** (4xx, 5xx errors)  
✅ **Suspicious URL patterns** (SQL injection, XSS attempts)  
✅ **Authentication failures**  
✅ **Error rate spikes**  
✅ **Geographic attack sources**  
✅ **User agent anomalies**  

---

## 🔍 Example Splunk Queries for CodeSecAI

### Query 1: All Security Events
```spl
index=codesecai 
| eval severity=case(
    status>=500, "HIGH",
    status>=400, "MEDIUM",
    true(), "LOW"
)
| table _time, severity, status, uri, clientip, useragent
| sort -_time
```

### Query 2: Attack Detection
```spl
index=codesecai (uri="*SELECT*" OR uri="*UNION*" OR uri="*DROP*" OR uri="*<script>*")
| eval severity="CRITICAL"
| eval signature="Web Attack Detected"
| table _time, severity, signature, src_ip, uri
```

### Query 3: Error Analysis
```spl
index=codesecai status>=400
| stats count by status, uri, clientip
| sort -count
| head 20
```

---

## 📊 Expected Results in SOC Dashboard

After setup, you'll see:

1. **Live Threat Map**: Attacks originating from IPs accessing codesecai.com
2. **Alert Center**: Real-time feed of security events
3. **Analytics**: Traffic patterns, error rates, attack trends
4. **Incidents**: Auto-created for HIGH/CRITICAL events

---

## 🎯 Quick Start Script

Copy this into a file `test-webhook.js` and run with Node.js:

```javascript
const axios = require('axios');

async function testWebhook() {
  try {
    const response = await axios.post('http://localhost:5000/api/webhooks/custom', {
      source: 'CodeSecAI',
      events: [{
        timestamp: new Date(),
        severity: 'HIGH',
        type: 'Test Attack Simulation',
        source_ip: '203.0.113.42',
        description: 'Simulated attack on codesecai.com',
        url: 'https://codesecai.com/api/vulnerable-endpoint',
        country: 'China'
      }]
    });
    
    console.log('✅ Test event sent:', response.data);
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testWebhook();
```

Run it:
```bash
node test-webhook.js
```

Then check your dashboard - the event should appear instantly!

---

## 🆘 Troubleshooting

### Events not appearing?

1. **Check backend logs**: Look for webhook reception messages
2. **Verify CORS**: If calling from browser, ensure CORS is configured
3. **Test connectivity**: 
   ```bash
   curl http://YOUR_SERVER_IP:5000/health
   ```
4. **Check firewall**: Ensure port 5000 is open

### WebSocket not connecting?

1. Open browser DevTools → Network tab
2. Look for WebSocket connection to `ws://localhost:5000`
3. Should show "Connected" status

---

**🎉 Once everything is connected, your SOC Dashboard will display 100% real-time data from codesecai.com!**
