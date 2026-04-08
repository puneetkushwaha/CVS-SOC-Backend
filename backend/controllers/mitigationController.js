const { exec } = require('child_process');
const { SecurityEvent } = require('../models');

/**
 * Mitigation Controller
 * Handles active response actions (Block IP, Kill Process, etc.)
 */

const blockIP = async (req, res) => {
  try {
    const { ip, id, dryRun = false } = req.body;

    if (!ip) {
      return res.status(400).json({ success: false, error: 'IP address is required' });
    }

    // --- OS Mitigation Logic ---
    const isWindows = process.platform === 'win32';
    const ruleName = `SOC_BLOCK_${ip.replace(/\./g, '_')}`;
    
    let command = '';
    if (isWindows) {
      // Windows Netsh command to block inbound traffic
      command = `netsh advfirewall firewall add rule name="${ruleName}" dir=in action=block remoteip=${ip}`;
    } else {
      // Linux Iptables command (Fallback)
      command = `sudo iptables -A INPUT -s ${ip} -j DROP`;
    }

    console.log(`🛡️  Mitigation Triggered: [${command}] (DryRun: ${dryRun})`);

    if (!dryRun) {
      // Actually execute the command
      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error(`Mitigation Error Executing: ${error.message}`);
          return;
        }
        if (stderr) {
          console.error(`Mitigation Stderr: ${stderr}`);
        }
        console.log(`Mitigation Success: ${stdout}`);
      });
    }

    // Update the event status to 'RESOLVED' in DB
    if (id) {
       await SecurityEvent.findOneAndUpdate(
        { $or: [{ id: id }, { _id: id }] },
        { status: 'RESOLVED', mitigation_status: 'BLOCKED' }
      );
    }

    res.json({
      success: true,
      data: {
        message: dryRun ? 'Mitigation dry run successful' : `Active response triggered: IP ${ip} blocked via ${isWindows ? 'Netsh' : 'Iptables'}.`,
        command: command,
        target: ip
      }
    });

  } catch (error) {
    console.error('Mitigation Controller Error:', error);
    res.status(500).json({ success: false, error: 'Mitigation execution failed' });
  }
};

const unblockIP = async (req, res) => {
  try {
    const { ip } = req.body;
    const isWindows = process.platform === 'win32';
    const ruleName = `SOC_BLOCK_${ip.replace(/\./g, '_')}`;

    const command = isWindows 
      ? `netsh advfirewall firewall delete rule name="${ruleName}"`
      : `sudo iptables -D INPUT -s ${ip} -j DROP`;

    console.log(`🔓  Removing Mitigation: [${command}]`);

    exec(command, (error, stdout, stderr) => {
      // We don't wait for execution to complete before responding
    });

    res.json({ success: true, message: `Mitigation removed for IP ${ip}` });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to remove mitigation' });
  }
};

module.exports = {
  blockIP,
  unblockIP
};
