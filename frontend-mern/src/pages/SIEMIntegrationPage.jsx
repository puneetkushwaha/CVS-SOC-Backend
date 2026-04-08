import { useState, useEffect } from 'react';
import { Plus, Trash2, RefreshCw, CheckCircle, XCircle, Globe, Server, Activity } from 'lucide-react';
import { cn } from '../utils/utils';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { integrationsApi } from '../services/api';

export default function SIEMIntegrationPage() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newIntegration, setNewIntegration] = useState({
    name: '',
    type: 'custom',
    url: '',
    apiKey: '',
    username: '',
    password: '',
    searchQuery: '',
    pollingInterval: 60000
  });

  useEffect(() => {
    fetchIntegrations();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchIntegrations, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchIntegrations = async () => {
    try {
      const response = await integrationsApi.getIntegrations();
      if (response.data?.success) {
        setIntegrations(response.data.integrations);
      }
    } catch (error) {
      console.error('Error fetching integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIntegration = async (e) => {
    e.preventDefault();
    
    try {
      const response = await integrationsApi.registerIntegration(newIntegration);
      
      if (response.data?.success) {
        alert('✅ Integration added successfully!');
        setShowAddForm(false);
        setNewIntegration({
          name: '',
          type: 'custom',
          url: '',
          apiKey: '',
          username: '',
          password: '',
          searchQuery: '',
          pollingInterval: 60000
        });
        fetchIntegrations();
      } else {
        alert('❌ Error: ' + (response.data?.error || 'Unknown error'));
      }
    } catch (error) {
      alert('❌ Failed to add integration: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleRemoveIntegration = async (id, name) => {
    if (!confirm(`Remove integration "${name}"?`)) return;

    try {
      const response = await integrationsApi.deleteIntegration(id);
      
      if (response.data?.success) {
        alert('✅ Integration removed');
        fetchIntegrations();
      }
    } catch (error) {
      alert('❌ Failed to remove integration: ' + (error.response?.data?.error || error.message));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'synced':
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'initializing':
        return <RefreshCw className="w-5 h-5 text-sky-400 animate-spin" />;
      default:
        return <Activity className="w-5 h-5 text-slate-400" />;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'splunk':
        return <Server className="w-5 h-5" />;
      case 'siem':
        return <Activity className="w-5 h-5" />;
      default:
        return <Globe className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">SIEM Integrations</h1>
              <p className="text-slate-400">
                Connect your website, project, or SIEM tools for real-time security event ingestion
              </p>
            </div>

            {/* Quick Start Guide */}
            <div className="mb-8 p-6 bg-slate-900/50 border border-slate-800 rounded-xl">
              <h2 className="text-lg font-semibold text-white mb-3">🚀 Quick Start</h2>
              <div className="space-y-2 text-sm text-slate-300">
                <p><strong>1.</strong> Click "Add Integration" button below</p>
                <p><strong>2.</strong> Enter your application's webhook URL or SIEM details</p>
                <p><strong>3.</strong> Your SOC Dashboard will start receiving real-time events automatically!</p>
                <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-sky-400 font-mono">
                    💡 Your webhook endpoint: <span className="text-white">https://soc-backend-aedh.onrender.com/api/webhooks/custom</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Add Integration Button */}
            <div className="mb-6">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-6 py-3 bg-gradient-to-r from-sky-400 to-violet-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-sky-400/25 transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Integration
              </button>
            </div>

            {/* Add Integration Form */}
            {showAddForm && (
              <div className="mb-8 p-6 bg-slate-900/50 border border-slate-800 rounded-xl animate-in fade-in slide-in-from-top-4 duration-300">
                <h3 className="text-xl font-semibold text-white mb-4">Add New Integration</h3>
                
                <form onSubmit={handleAddIntegration} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Integration Name *
                      </label>
                      <input
                        type="text"
                        value={newIntegration.name}
                        onChange={(e) => setNewIntegration({...newIntegration, name: e.target.value})}
                        placeholder="My Website / Project Name"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                        required
                      />
                    </div>

                    {/* Type */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Type *
                      </label>
                      <select
                        value={newIntegration.type}
                        onChange={(e) => setNewIntegration({...newIntegration, type: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        <option value="custom">Custom Application</option>
                        <option value="splunk">Splunk Enterprise/Cloud</option>
                        <option value="siem">Other SIEM</option>
                      </select>
                    </div>

                    {/* URL */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        API/Webhook URL *
                      </label>
                      <input
                        type="url"
                        value={newIntegration.url}
                        onChange={(e) => setNewIntegration({...newIntegration, url: e.target.value})}
                        placeholder="https://your-domain.com/api/events or http://splunk-server:8089"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400 font-mono"
                        required
                      />
                    </div>

                    {/* API Key */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        API Key (Optional)
                      </label>
                      <input
                        type="text"
                        value={newIntegration.apiKey}
                        onChange={(e) => setNewIntegration({...newIntegration, apiKey: e.target.value})}
                        placeholder="Your API key for authentication"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400 font-mono"
                      />
                    </div>

                    {/* Polling Interval */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Polling Interval (ms)
                      </label>
                      <input
                        type="number"
                        value={newIntegration.pollingInterval}
                        onChange={(e) => setNewIntegration({...newIntegration, pollingInterval: parseInt(e.target.value)})}
                        placeholder="60000"
                        min="10000"
                        step="10000"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400 font-mono"
                      />
                      <p className="text-xs text-slate-500 mt-1">How often to check for new events (min: 10s)</p>
                    </div>

                    {/* Search Query (for Splunk) */}
                    {newIntegration.type === 'splunk' && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Splunk Search Query
                        </label>
                        <input
                          type="text"
                          value={newIntegration.searchQuery}
                          onChange={(e) => setNewIntegration({...newIntegration, searchQuery: e.target.value})}
                          placeholder="index=main severity=* | head 100"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-400 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-sky-400 to-violet-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                    >
                      Add Integration
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-6 py-2 bg-slate-700 text-white rounded-lg font-medium hover:bg-slate-600 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Integrations List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white mb-4">Active Integrations</h2>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin mb-2" />
                  <p>Loading integrations...</p>
                </div>
              ) : integrations.length === 0 ? (
                <div className="p-12 bg-slate-900/30 border border-slate-800 rounded-xl text-center">
                  <Globe className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 mb-2">No integrations configured yet</p>
                  <p className="text-sm text-slate-500">Add your first integration to start receiving real-time events</p>
                </div>
              ) : (
                integrations.map((integration) => (
                  <div
                    key={integration.id}
                    className="p-6 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-sky-400/30 transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                          {getTypeIcon(integration.type)}
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-semibold text-white">{integration.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-sm text-slate-400 capitalize">{integration.type}</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-sm text-slate-400 font-mono">{integration.id}</span>
                          </div>
                          
                          {integration.lastSync && (
                            <p className="text-xs text-slate-500 mt-2">
                              Last sync: {new Date(integration.lastSync).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {getStatusIcon(integration.status)}
                        
                        <button
                          onClick={() => handleRemoveIntegration(integration.id, integration.name)}
                          className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Code Example */}
            <div className="mt-8 p-6 bg-slate-900/50 border border-slate-800 rounded-xl">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-sky-400" />
                Send Events from Your Application
              </h3>
              <p className="text-sm text-slate-400 mb-4">
                Use this code snippet in your website or project to send security events to your SOC Dashboard:
              </p>
              
              <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto border border-white/5">
                <pre className="text-xs text-sky-300 font-mono leading-relaxed">
{`// Example: Send security event from your application
async function sendSecurityEvent(eventData) {
  const response = await fetch('https://soc-backend-aedh.onrender.com/api/webhooks/custom', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'My Website',
      events: [{
        timestamp: new Date(),
        severity: 'HIGH', // LOW, MEDIUM, HIGH, CRITICAL
        type: 'SQL Injection Attempt',
        source_ip: '192.168.1.100',
        description: 'Detected SQL injection attempt on login form',
        ...eventData
      }]
    })
  });
  
  const result = await response.json();
  console.log('Event sent:', result);
}

// Usage: Call this when you detect security events
sendSecurityEvent({ /* your event data */ });`}
                </pre>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
