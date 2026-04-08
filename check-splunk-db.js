const mongoose = require('mongoose');
require('dotenv').config();

const SecurityEventSchema = new mongoose.Schema({
  source: String,
  timestamp: { type: Date, default: Date.now },
  severity: String,
  // ... other fields don't matter for count
}, { strict: false });

const SecurityEvent = mongoose.model('SecurityEvent', SecurityEventSchema);

async function checkSplunkData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    const count = await SecurityEvent.countDocuments({ 
      source: 'Splunk',
      timestamp: { $gt: new Date(Date.now() - 10 * 60 * 1000) } // Last 10 mins
    });
    
    console.log(`Found ${count} Splunk events in the last 10 minutes.`);
    
    const latest = await SecurityEvent.findOne({ source: 'Splunk' }).sort({ timestamp: -1 });
    if (latest) {
      console.log('Latest Splunk Event Timestamp:', latest.timestamp);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkSplunkData();
