const axios = require('axios');

async function testWebhook() {
  const payload = {
    result: {
      sourcetype: "Simulated Test",
      _raw: "This is a direct test to the Render backend to verify if data reaches the dashboard.",
      severity: "high",
      clientip: "192.168.1.100"
    }
  };

  try {
    console.log('Sending test webhook to Render backend...');
    const response = await axios.post('https://soc-backend-aedh.onrender.com/api/webhooks/splunk', payload);
    console.log('✅ Response from Render:', response.data);
  } catch (error) {
    console.error('❌ Error hitting Render:', error.message);
    if (error.response) {
      console.error('Data:', error.response.data);
    }
  }
}

testWebhook();
