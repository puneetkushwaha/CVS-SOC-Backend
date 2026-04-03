import { useState, useEffect, useCallback } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { Search, History, Filter, AlertCircle, ShieldCheck } from 'lucide-react';
import { eventsApi } from "../services/api";
import { AlertFeed } from "../components/dashboard/AlertFeed";

export default function HuntingPage() {
  const [query, setQuery] = useState("SecurityEvent | where TimeGenerated > ago(1h) | where Severity == 'High'");
  const [isRunning, setIsRunning] = useState(false);
  const [verifiedEvents, setVerifiedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVerifiedEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await eventsApi.getAll({ isVerified: true, limit: 20 });
      if (res.data?.success) {
        setVerifiedEvents(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching verified events:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVerifiedEvents();
  }, [fetchVerifiedEvents]);

  const handleRunHunt = () => {
    setIsRunning(true);
    // Simulate query running for aesthetics
    setTimeout(() => {
      setIsRunning(false);
      fetchVerifiedEvents();
    }, 1500);
  };

  const savedHunts = [
    { name: 'Brute Force Attempts', author: 'System' },
    { name: 'Lateral Movement (Pass-the-Hash)', author: 'Alice' },
    { name: 'Extiltration over DNS', author: 'Bob' },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-orange-400 to-red-600 bg-clip-text text-transparent flex items-center gap-3">
                <Search className="w-8 h-8 text-orange-500" />
                THREAT HUNTING (KQL)
              </h1>
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Verified Threats Only</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 space-y-4">
                <div className="p-4 rounded-xl border border-white/5 bg-black/40 backdrop-blur-sm shadow-xl flex gap-4">
                  <div className="flex-1 bg-white/5 border border-white/5 rounded-md p-3 font-mono text-orange-300 focus-within:ring-1 focus-within:ring-orange-500/50">
                    <textarea 
                      className="w-full bg-transparent border-none outline-none resize-none h-24 placeholder-white/20 text-sm"
                      placeholder="SecurityEvent | where TimeGenerated > ago(1h) | where Severity == 'High'"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button className="bg-white/5 hover:bg-white/10 text-muted-foreground p-2 rounded flex gap-2 items-center text-xs transition border border-white/5">
                    <History className="w-4 h-4" /> Save Query
                  </button>
                  <button 
                    onClick={handleRunHunt}
                    disabled={isRunning}
                    className="bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold py-2 px-6 rounded text-xs transition border border-orange-500/20 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(239,68,68,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isRunning ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        RUNNING...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" /> RUN HUNT
                      </>
                    )}
                  </button>
                </div>
                
                {/* Real Results */}
                <div className="mt-6 min-h-[400px]">
                  <AlertFeed 
                    events={verifiedEvents} 
                    loading={loading} 
                  />
                  {verifiedEvents.length === 0 && !loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <AlertCircle className="w-12 h-12 text-orange-500/50 mb-4" />
                      <span className="text-muted-foreground font-mono text-sm flex items-center gap-2">
                        No verified threats identified
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar for saved hunts */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-2">Saved Hunts</h3>
                {savedHunts.map((hunt, i) => (
                  <div 
                    key={i} 
                    className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md cursor-pointer transition-colors group"
                    onClick={() => setQuery(`SecurityEvent | where ${hunt.name}`)}
                  >
                    <h4 className="text-sm text-white font-medium group-hover:text-orange-400 font-mono tracking-wide">{hunt.name}</h4>
                    <p className="text-[10px] text-muted-foreground mt-1">By {hunt.author}</p>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        </main>
      </div>
    </div>
  );
}
