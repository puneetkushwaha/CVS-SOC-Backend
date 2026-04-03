import { useEffect, useState, useCallback } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { AlertFeed } from "../components/dashboard/AlertFeed";
import { useSocket } from "../hooks/useSocket";
import { RefreshCw } from "lucide-react";
import { eventsApi } from "../services/api";

export default function AlertsPage() {
  const { events, loading, error, refreshData } = useSocket();
  const [filter, setFilter] = useState('all');
  const [verifying, setVerifying] = useState(null);

  const handleVerify = async (id) => {
    try {
      setVerifying(id);
      await eventsApi.verify(id, true);
      await refreshData();
    } catch (err) {
      console.error('Failed to verify event:', err);
    } finally {
      setVerifying(null);
    }
  };

  const filteredEvents = filter === 'all' 
    ? events 
    : events.filter(e => e.severity === filter);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Alert Center
                </h1>
                <p className="text-muted-foreground text-sm mt-1">Real-time security alert management and prioritization.</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                >
                  <option value="all">All Severity</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
                <button 
                  onClick={refreshData}
                  className="bg-white/5 hover:bg-white/10 text-white p-2 rounded transition border border-white/10"
                  title="Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">Error loading alerts: {error}</p>
              </div>
            )}

            <div className="h-[calc(100vh-250px)]">
              <AlertFeed 
                events={filteredEvents} 
                loading={loading || verifying !== null} 
                onVerify={handleVerify}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
