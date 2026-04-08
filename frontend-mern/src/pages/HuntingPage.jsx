import { useState, useEffect, useCallback } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { Search, History, Filter, AlertCircle, ShieldCheck, BrainCircuit, Zap, Loader2, Target } from 'lucide-react';
import { eventsApi, huntingApi } from "../services/api";
import { AlertFeed } from "../components/dashboard/AlertFeed";
import { Badge } from "../components/ui/Badge";
import { cn } from "../utils/utils";

export default function HuntingPage() {
  const [query, setQuery] = useState("SecurityEvent | where TimeGenerated > ago(1h) | where Severity == 'High'");
  const [isRunning, setIsRunning] = useState(false);
  const [verifiedEvents, setVerifiedEvents] = useState([]);
  const [suggestedHunts, setSuggestedHunts] = useState([]);
  const [neuralFindings, setNeuralFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hunting, setHunting] = useState(false);

  const fetchVerifiedEvents = useCallback(async () => {
    try {
      setLoading(true);
      const [eventsRes, findingsRes, dashboardRes] = await Promise.all([
        eventsApi.getAll({ isVerified: true, limit: 20 }),
        huntingApi.getFindings(),
        metricsApi.getDashboard()
      ]);

      if (eventsRes.data?.success) setVerifiedEvents(eventsRes.data.data);
      if (findingsRes.data?.success) setNeuralFindings(findingsRes.data.data);
      
      if (dashboardRes.data?.success) {
        const topAttacks = dashboardRes.data.data.topAttackTypes || [];
        const dynamicHunts = topAttacks.map(attack => ({
          name: `${attack._id} Analysis`,
          author: 'Neural Advisor',
          query: `SecurityEvent | where attack_type == '${attack._id}' | order by timestamp desc`
        }));
        setSuggestedHunts(dynamicHunts);
      }
    } catch (err) {
      console.error('Error fetching hunting data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTriggerHunt = async () => {
    try {
      setHunting(true);
      const res = await huntingApi.triggerHunt();
      if (res.data?.success) {
        setNeuralFindings(prev => [res.data.data, ...prev]);
      }
    } catch (err) {
      console.error('Manual hunt failed:', err);
    } finally {
      setHunting(false);
    }
  };

  useEffect(() => {
    fetchVerifiedEvents();
  }, [fetchVerifiedEvents]);

  const handleRunHunt = async () => {
    try {
      setIsRunning(true);
      setLoading(true);
      
      const res = await eventsApi.search({ 
        query: query,
        limit: 50 
      });

      if (res.data?.success) {
        setVerifiedEvents(res.data.data);
      }
    } catch (err) {
      console.error('Hunt Error:', err);
    } finally {
      setIsRunning(false);
      setLoading(false);
    }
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

              {/* Sidebar: AI Hunter & Saved Hunts */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pl-2">
                    <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <BrainCircuit className="w-3.5 h-3.5" /> Neural Discoveries
                    </h3>
                    <button 
                      onClick={handleTriggerHunt}
                      disabled={hunting}
                      className="p-1.5 rounded-md hover:bg-indigo-500/10 text-indigo-400/60 hover:text-indigo-400 transition-all border border-transparent hover:border-indigo-500/20"
                      title="Trigger Manual AI Scan"
                    >
                      {hunting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-hide relative">
                    {hunting && (
                      <div className="absolute inset-0 z-20 bg-indigo-500/10 backdrop-blur-[2px] flex items-center justify-center rounded-xl animate-pulse">
                         <div className="flex flex-col items-center gap-3">
                            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Neural_Scanning_Telemetry...</span>
                         </div>
                      </div>
                    )}

                    {neuralFindings.length > 0 ? neuralFindings.map((finding, idx) => (
                      <div key={finding.id || idx} className="p-4 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 rounded-xl transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
                           <BrainCircuit className="w-12 h-12 text-indigo-500" />
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                           <Badge className={cn("text-[8px] font-black tracking-tighter", 
                             finding.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500' : 
                             finding.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-500' : 'bg-indigo-500/20 text-indigo-400'
                           )}>
                              {finding.severity}
                           </Badge>
                           <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest">{finding.type}</div>
                        </div>
                        <h4 className="text-[11px] font-black text-white group-hover:text-indigo-400 mb-1 leading-tight uppercase italic">{finding.title}</h4>
                        <p className="text-[10px] text-muted-foreground/80 line-clamp-2 leading-relaxed mb-3">"{finding.description}"</p>
                        
                        <div className="flex items-center justify-between border-t border-white/5 pt-3">
                           <div className="flex items-center gap-2">
                             <div className="text-[8px] font-black text-white/20 uppercase tracking-widest leading-none">Confidence</div>
                             <div className="text-[10px] font-mono text-indigo-400 font-bold">{finding.confidence}%</div>
                           </div>
                           <button className="text-[9px] font-black text-indigo-400/60 hover:text-indigo-400 uppercase tracking-widest transition-colors">
                              INVESTIGATE
                           </button>
                        </div>
                      </div>
                    )) : (
                      <div className="p-8 text-center border border-dashed border-white/5 rounded-xl">
                        <BrainCircuit className="w-8 h-8 text-white/10 mx-auto mb-2" />
                        <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">Neural Engine Standby</p>
                        <p className="text-[8px] text-muted-foreground/40 italic">Awaiting scheduled or manual AI pattern scan</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] pl-2 flex items-center gap-2">
                    <History className="w-3.5 h-3.5" /> Dynamic Hunt Suggestions
                  </h3>
                  <div className="space-y-2">
                    {suggestedHunts.length > 0 ? suggestedHunts.map((hunt, i) => (
                      <div 
                        key={i} 
                        className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl cursor-pointer transition-colors group"
                        onClick={() => setQuery(hunt.query)}
                      >
                        <h4 className="text-[10px] font-bold text-white/60 group-hover:text-primary transition-colors tracking-wide uppercase italic">{hunt.name}</h4>
                        <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-white/[0.02]">
                           <span className="text-[8px] font-mono text-muted-foreground/40 italic">Suggested by {hunt.author}</span>
                           <Target className="w-3 h-3 text-white/10 group-hover:text-primary/40 transition-colors" />
                        </div>
                      </div>
                    )) : (
                      <div className="p-4 text-center text-[8px] text-white/10 uppercase italic">Calculating active vectors...</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </main>
      </div>
    </div>
  );
}
