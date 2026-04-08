const axios = require('axios');

async function testPlaybooks() {
  try {
    const res = await axios.get('http://localhost:5000/api/playbooks');
    console.log('Success:', res.data);
  } catch (err) {
    console.error('Error Status:', err.response?.status);
    console.error('Error Data:', JSON.stringify(err.response?.data, null, 2));
  }
}

testPlaybooks();
