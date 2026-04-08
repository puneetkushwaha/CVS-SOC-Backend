import { useState, useEffect, useCallback, useRef } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { useNavigate } from "react-router-dom";
import { 
  ShieldAlert, BrainCircuit, AlertTriangle, 
  RefreshCw, Loader2, ChevronDown, ChevronUp,
  Clock, Hash, Globe, MapPin, ExternalLink,
  Activity, X, CheckCircle2, Play, Terminal, ShieldCheck,
  Search, Fingerprint, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { metricsApi, mitigationApi, eventsApi } from '../services/api';
import { useSocket } from "../hooks/useSocket";
import { cn } from "../utils/utils";
import playbookData from "../data/playbooks.json";

// --- Playbook Modal Component ---
const PlaybookModal = ({ isOpen, onClose, playbook, insight }) => {
  const [executing, setExecuting] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  if (!isOpen || !playbook) return null;

  const handleToggleStep = (index) => {
    setCompletedSteps(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const runAutomation = () => {
    setExecuting(true);
    setTimeout(() => {
      setExecuting(false);
      setCompletedSteps(playbook.investigation_steps?.map((_, i) => i) || []);
    }, 2500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-[#0A0F1E] border border-indigo-500/30 rounded-2xl shadow-[0_0_50px_rgba(79,70,229,0.2)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                <Terminal className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight italic">
                  {playbook.name}
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest">{playbook.id}</span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-500 font-black uppercase tracking-tighter italic border border-red-500/10">
                    {playbook.severity}
                  </span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            {/* Intel Context */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block">Threat Vector</label>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-xs text-white font-medium">
                  {insight.attack_type}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block">Source Node</label>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5 font-mono text-[10px] text-indigo-400">
                  {insight.src_ip}
                </div>
              </div>
            </div>

            {/* Investigation Steps */}
            <div className="space-y-4">
               <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-2">
                 <Search className="w-3 h-3" /> Investigation Protocols
               </h4>
               <div className="space-y-3">
                 {playbook.investigation_steps?.map((step, i) => (
                   <div 
                    key={i} 
                    onClick={() => handleToggleStep(i)}
                    className={cn(
                      "p-4 rounded-xl border transition-all cursor-pointer group",
                      completedSteps.includes(i) 
                        ? "bg-emerald-500/5 border-emerald-500/20" 
                        : "bg-white/[0.02] border-white/5 hover:border-white/10"
                    )}
                   >
                     <div className="flex gap-4">
                       <div className={cn(
                         "w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-colors",
                         completedSteps.includes(i) ? "bg-emerald-500 border-emerald-500" : "bg-white/5 border-white/10 group-hover:border-indigo-400"
                       )}>
                         {completedSteps.includes(i) && <CheckCircle2 className="w-4 h-4 text-black" />}
                       </div>
                       <div className="flex-1">
                         <div className="flex items-center justify-between mb-1">
                            <span className={cn(
                             "text-[11px] font-black uppercase tracking-tight italic transition-colors",
                             completedSteps.includes(i) ? "text-emerald-400" : "text-white/90"
                            )}>{step.action}</span>
                            {step.automated && (
                               <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[7px] font-black uppercase tracking-widest">
                                 Auto-Enabled
                               </span>
                             )}
                         </div>
                         <p className="text-[10px] text-muted-foreground/70 leading-relaxed italic">
                           {step.description}
                         </p>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Response Strategy */}
            {playbook.containment_steps?.length > 0 && (
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] flex items-center gap-2">
                   <ShieldCheck className="w-3 h-3" /> Containment Strategy
                 </h4>
                 <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <ul className="space-y-3">
                      {playbook.containment_steps.map((step, i) => (
                        <li key={i} className="flex gap-3 text-[10px] text-white/80 leading-relaxed">
                          <span className="text-emerald-500 font-mono">[{i+1}]</span>
                          {step.description || step.action}
                        </li>
                      ))}
                    </ul>
                 </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-6 border-t border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">
                Protocol: {playbook.id} Rev. 1.4
              </span>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button 
                onClick={onClose}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/5 transition-colors"
              >
                DISPOSE
              </button>
              <button 
                onClick={runAutomation}
                disabled={executing}
                className={cn(
                  "flex-1 sm:flex-none px-8 py-2.5 rounded text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 relative overflow-hidden group/btn",
                  executing 
                    ? "bg-white/5 text-muted-foreground cursor-not-allowed" 
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95"
                )}
              >
                {executing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>SYNCHRONIZING...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>EXECUTE_SEQUENCE</span>
                  </>
                )}
                {/* Button Glow Effect */}
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-indigo-400 scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

// --- Helper Components ---
const Badge = ({ children, dot, className }) => (
  <span className={cn("px-2 py-0.5 rounded flex items-center gap-1.5 font-bold tabular-nums", className)}>
    {dot && <div className="w-1 h-1 rounded-full bg-current" />}
    {children}
  </span>
);


export default function AIInsightsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [riskScore, setRiskScore] = useState(0);
  const [insights, setInsights] = useState([]);
  const [stats, setStats] = useState({ models: 4, patterns: "1.2K", threats: 0 });
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [isPlaybookModalOpen, setIsPlaybookModalOpen] = useState(false);

  const { isConnected, socket } = useSocket();
  const initialLoadRef = useRef(true);

  const fetchAIInsights = useCallback(async (isRefresh = false) => {
    try {
      if (initialLoadRef.current) setLoading(true);
      else if (isRefresh) setRefreshing(true);
      
      const response = await metricsApi.getAIInsights();
      const { insights: newInsights, riskScore: newRisk, stats: newStats } = response.data?.data || {};

      if (newInsights) setInsights(newInsights);
      if (newRisk) setRiskScore(newRisk);
      if (newStats) setStats(newStats);
      
      // Auto-expand the first one ONLY on the very first load
      if (initialLoadRef.current && newInsights?.length > 0) {
        setExpandedId(newInsights[0].id);
      }
    } catch (err) {
      console.error('Error fetching AI insights:', err);
      setError(err.message);
    } finally {
      // Always clear loading states
      setLoading(false);
      setRefreshing(false);
      // Mark initial load as complete after the first attempt, regardless of outcome
      initialLoadRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchAIInsights();
  }, [fetchAIInsights]);

  // Real-time update on new security events
  useEffect(() => {
    const handleNewEvent = () => {
      console.log('Real-time background update...');
      fetchAIInsights(true);
    };

    if (socket) {
      socket.on('new_security_events', handleNewEvent);
      socket.on('new_event', handleNewEvent);
      socket.on('metrics_update', handleNewEvent);
    }

    return () => {
      if (socket) {
        socket.off('new_security_events', handleNewEvent);
        socket.off('new_event', handleNewEvent);
        socket.off('metrics_update', handleNewEvent);
      }
    };
  }, [fetchAIInsights, socket]);

  const riskLevel = riskScore >= 70 ? 'CRITICAL STATE' : riskScore >= 40 ? 'ELEVATED' : 'NORMAL';

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleExecutePlaybook = (insight) => {
    // Attempt to match attack_type to a playbook in data
    const matched = playbookData.find(pb => 
      pb.name.toLowerCase().includes(insight.attack_type.toLowerCase()) ||
      insight.attack_type.toLowerCase().includes(pb.name.toLowerCase())
    );

    // If no direct match, look for category match or use a generic one
    const pBook = matched || playbookData.find(pb => pb.category === 'Other') || playbookData[0];
    
    setSelectedInsight(insight);
    setIsPlaybookModalOpen(true);
  };

  const handleVerify = async (e, id) => {
    e.stopPropagation();
    try {
      setRefreshing(true);
      await eventsApi.verify(id, true);
      await fetchAIInsights(true);
    } catch (err) {
      console.error('Failed to verify threat:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleBlock = async (e, ip, id) => {
    e.stopPropagation();
    if (!window.confirm(`⚠️  CRITICAL ACTION: Are you sure you want to BLOCK IP ${ip} via OS Firewall?`)) return;
    try {
      setRefreshing(true);
      await mitigationApi.blockIP({ ip, id });
      await fetchAIInsights(true);
    } catch (err) {
      console.error('Failed to block IP:', err);
      alert(`Block failed: ${err.response?.data?.error || err.message}`);
    } finally {
      setRefreshing(false);
    }
  };

  const handleViewLogs = (insight) => {
    // Navigate to log explorer with the src_ip as search query
    navigate(`/logs?search=${insight.src_ip}`);
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-primary relative">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1200px] mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-black italic tracking-tighter text-white flex items-center gap-3 uppercase">
                  <BrainCircuit className="w-8 h-8 text-indigo-500" />
                  AI Sec-Cognition
                </h1>
                <p className="text-[9px] text-muted-foreground font-mono uppercase tracking-[0.4em] opacity-60">
                   Neural Threat Analysis & Insights // Real-Time
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className={cn(
                  "flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5",
                  isConnected ? "border-indigo-500/20" : "border-destructive/20"
                )}>
                  <div className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.5)]" : "bg-destructive animate-pulse")} />
                  <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest leading-none">
                    {isConnected ? "Neural Link: Active" : "Neural Link: Down"}
                  </span>
                </div>
                <button 
                  onClick={() => fetchAIInsights()}
                  className="p-2 rounded-full hover:bg-white/5 text-muted-foreground transition-all active:scale-95 border border-white/5 relative"
                  title="Manual Refresh"
                >
                  <RefreshCw className={cn("w-4 h-4", (loading || refreshing) && "animate-spin")} />
                  {refreshing && <div className="absolute inset-0 rounded-full border border-indigo-500 animate-ping" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <p className="text-[10px] font-black uppercase text-destructive tracking-widest tabular-nums">Analysis degradation detected: {error}</p>
              </div>
            )}
            
            {loading ? (
              <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <div className="relative">
                  <div className="w-16 h-16 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                  <BrainCircuit className="absolute inset-0 m-auto w-6 h-6 text-indigo-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] font-mono">Calibrating Neural Models...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
                {/* Accordion Stats & Risk (Fixed on side for large screens) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Anomaly Score Card */}
                  <div className="p-8 rounded-2xl border border-white/5 bg-black/40 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    
                    <div className="flex flex-col items-center">
                      <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle className="text-white/5" strokeWidth="6" stroke="currentColor" fill="transparent" r="74" cx="80" cy="80"/>
                          <circle 
                            className={cn(
                              "transition-all duration-1000",
                              riskLevel === 'CRITICAL STATE' ? 'text-red-500' : riskLevel === 'ELEVATED' ? 'text-amber-500' : 'text-emerald-500'
                            )} 
                            strokeWidth="10" 
                            strokeDasharray="465" 
                            strokeDashoffset={465 - (465 * riskScore / 100)} 
                            strokeLinecap="round" 
                            stroke="currentColor" 
                            fill="transparent" 
                            r="74" 
                            cx="80" 
                            cy="80"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className={cn(
                            "text-5xl font-black tracking-tighter font-mono",
                            riskLevel === 'CRITICAL STATE' ? 'text-red-500' : riskLevel === 'ELEVATED' ? 'text-amber-500' : 'text-emerald-500'
                          )}>{riskScore}</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black">Threat Index</span>
                        </div>
                      </div>
                      
                      <div className="mt-8 text-center space-y-2">
                        <div className={cn(
                          "px-4 py-1.5 rounded text-[10px] font-black tracking-[0.15em] border inline-flex items-center gap-2 uppercase italic shadow-lg",
                          riskLevel === 'CRITICAL STATE' 
                            ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-red-500/5' 
                            : riskLevel === 'ELEVATED'
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-amber-500/5'
                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-emerald-500/5'
                        )}>
                          <Activity className="w-3 h-3" />
                          {riskLevel}
                        </div>
                        <p className="text-[11px] text-muted-foreground/40 font-mono leading-relaxed max-w-[200px] uppercase">
                          Aggregated risk factor across latest vectors.
                        </p>
                      </div>
                    </div>

                    {/* AI Stats List */}
                    <div className="mt-10 space-y-4 pt-8 border-t border-white/5">
                      <div className="flex justify-between items-center group/stat">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Neural Models</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-white font-mono group-hover/stat:text-indigo-400 transition-colors">{stats.models}</span>
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                        </div>
                      </div>
                      <div className="flex justify-between items-center group/stat">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Patterns Scanned</span>
                        <span className="text-sm font-black text-white font-mono group-hover/stat:text-indigo-400 transition-colors uppercase">{stats.patterns}</span>
                      </div>
                      <div className="flex justify-between items-center group/stat">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">High Severity</span>
                        <span className="text-sm font-black text-red-500 font-mono group-hover/stat:scale-110 transition-transform tabular-nums">{stats.threats}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl border border-indigo-500/10 bg-indigo-500/5 backdrop-blur-xl relative group overflow-hidden">
                    <div className="scanline opacity-20 pointer-events-none" />
                    <div className="flex items-center gap-3 mb-3 relative z-10 transition-transform group-hover:translate-x-1 duration-500">
                      <BrainCircuit className="w-5 h-5 text-indigo-400" />
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white italic">Analysis Status</h4>
                    </div>
                    <p className="text-[10px] text-muted-foreground/80 leading-relaxed uppercase tracking-wider relative z-10 font-mono italic">
                      Continuous real-time ingestion active. Analyzing source vectors and cross-referencing MITRE ATT&CK patterns across internal datasets.
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-[10px] text-indigo-400 font-black uppercase tracking-widest relative z-10">
                       <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping shadow-[0_0_10px_rgba(79,70,229,1)]" />
                       Engines Nominal
                    </div>
                  </div>
                </div>

                {/* The Accordion List (Main Section) */}
                <div className="lg:col-span-8 space-y-3">
                   <div className="flex items-center justify-between pb-2">
                     <div className="flex items-center gap-3">
                        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">Latest 10 Threat Vectors</h3>
                        <AnimatePresence>
                          {refreshing && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 animate-pulse"
                            >
                              <RefreshCw className="w-2 h-2 text-indigo-400 animate-spin" />
                              <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Neural Syncing...</span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                     </div>
                     <span className="text-[9px] text-muted-foreground/40 font-mono tracking-widest tabular-nums uppercase">UTC_T: {new Date().toLocaleTimeString()}</span>
                   </div>

                   <div className="space-y-3 relative">
                     <AnimatePresence initial={false} mode="popLayout">
                       {insights.length === 0 ? (
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           exit={{ opacity: 0 }}
                           key="empty"
                           className="p-20 text-center rounded-2xl border border-dashed border-white/10 bg-white/5 backdrop-blur-sm"
                         >
                           <div className="inline-flex p-4 rounded-full bg-white/5 mb-4 border border-white/5">
                             <ShieldAlert className="w-8 h-8 text-muted-foreground/20" />
                           </div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">No recent alerts detected for neural analysis.</p>
                         </motion.div>
                       ) : (
                         insights.map((insight, index) => {
                           const isExpanded = expandedId === insight.id;
                           const isCritical = insight.severity === 'CRITICAL';
                           const isHigh = insight.severity === 'HIGH';
                           
                           return (
                             <motion.div 
                               layout
                               key={insight.id || index}
                               initial={{ opacity: 0, x: -20 }}
                               animate={{ opacity: 1, x: 0 }}
                               exit={{ opacity: 0, scale: 0.95 }}
                               transition={{ 
                                 type: "spring", 
                                 stiffness: 500, 
                                 damping: 30, 
                                 opacity: { duration: 0.2 } 
                               }}
                               className={cn(
                                 "rounded-xl border transition-all duration-300 overflow-hidden relative",
                                 isExpanded 
                                   ? "bg-indigo-500/[0.05] border-indigo-500/40 shadow-[0_0_30px_rgba(79,70,229,0.1)] ring-1 ring-indigo-500/20" 
                                   : "bg-white/[0.01] border-white/5 hover:border-white/20 hover:bg-white/[0.03]"
                               )}
                             >
                               {/* Accordion Header */}
                               <button
                                 onClick={() => toggleExpand(insight.id)}
                                 className="w-full p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left group/header"
                               >
                                  <div className="flex items-center gap-4 min-w-0">
                                     <div className={cn(
                                       "w-1.5 h-10 rounded-full shrink-0 transition-shadow",
                                       isCritical ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" : isHigh ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]" : "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                                     )} />
                                     
                                     <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                           <h4 className="text-[11px] font-black text-white uppercase tracking-wider truncate italic group-hover/header:text-indigo-400 transition-colors">{insight.attack_type}</h4>
                                           <span className={cn(
                                             "text-[8px] px-1.5 py-0.5 rounded font-black tracking-widest tabular-nums uppercase italic shadow-sm",
                                             isCritical ? "bg-red-500 text-white" : isHigh ? "bg-amber-500/20 text-amber-500" : "bg-blue-500/20 text-blue-500"
                                           )}>{insight.severity}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground/60 font-mono italic">
                                           <span className="flex items-center gap-1.5 group-hover/header:text-indigo-400/80 transition-colors"><Globe className="w-3 h-3 opacity-40"/> {insight.src_ip}</span>
                                           <span className="flex items-center gap-1.5"><Clock className="w-3 h-3 opacity-40"/> {new Date(insight.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                     </div>
                                  </div>

                                  <div className="flex items-center gap-4 ml-auto md:ml-0 shrink-0">
                                     <div className="hidden sm:flex flex-col items-end mr-4">
                                        <span className="text-[10px] font-black text-indigo-400/80 uppercase tracking-widest tabular-nums group-hover/header:text-indigo-400 transition-colors">{insight.analysis}</span>
                                        <span className="text-[8px] text-muted-foreground/30 font-mono tracking-widest uppercase italic">CONFIDENCE_L: 98%</span>
                                     </div>
                                     <div className="p-1 px-2 rounded-lg bg-white/5 border border-white/5">
                                      {isExpanded ? <ChevronUp className="w-3 h-3 text-indigo-400" /> : <ChevronDown className="w-3 h-3 text-muted-foreground/40" />}
                                     </div>
                                  </div>
                               </button>

                               {/* Accordion Content */}
                               <motion.div 
                                 initial={false}
                                 animate={{ height: isExpanded ? "auto" : 0, opacity: isExpanded ? 1 : 0 }}
                                 transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                 className="overflow-hidden bg-white/[0.01]"
                               >
                                  <div className="p-6 pt-4 space-y-6 relative overflow-hidden border-t border-white/5">
                                     {/* Decorative Neural Icon */}
                                     <BrainCircuit className="absolute -bottom-10 -right-10 w-40 h-40 text-indigo-500/5 -z-0 pointer-events-none" />
                                     
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                                        {/* What & Why */}
                                        <div className="space-y-4">
                                           <div className="space-y-2">
                                              <h5 className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-2 italic">
                                                 <Terminal className="w-3 h-3" /> Technical Intelligence
                                              </h5>
                                              <p className="text-[11px] text-white/90 leading-relaxed font-medium italic border-l-2 border-indigo-500/20 pl-4 py-1 bg-indigo-500/[0.02] rounded-r">
                                                 {insight.description}
                                              </p>
                                           </div>
                                           
                                           <div className="p-4 rounded-xl bg-black/60 border border-white/5 group/context transition-all hover:border-white/10">
                                              <h5 className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] mb-2 font-mono italic">Original Context / Raw Telemetry</h5>
                                              <p className="text-[10px] text-muted-foreground/50 italic leading-relaxed font-mono opacity-80 group-hover:opacity-100 transition-opacity">
                                                "{insight.description_raw}"
                                              </p>
                                           </div>
                                        </div>

                                        {/* How to Respond */}
                                        <div className="space-y-4">
                                           <div className="space-y-2">
                                              <h5 className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.3em] flex items-center gap-2 italic">
                                                 <ShieldCheck className="w-3 h-3" /> Response Protocol
                                              </h5>
                                              <div className="text-[11px] text-white/90 leading-relaxed italic border-l-2 border-emerald-500/20 pl-4 py-1 bg-emerald-500/[0.02] rounded-r">
                                                 {insight.recommendation}
                                              </div>
                                           </div>

                                           <div className="flex flex-wrap gap-3 pt-4">
                                              <button 
                                                onClick={() => handleExecutePlaybook(insight)}
                                                className="flex items-center gap-3 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] active:scale-95 italic group/play"
                                              >
                                                <Play className="w-3 h-3 fill-current" /> EXECUTE_PLAYBOOK
                                              </button>
                                              <button 
                                                onClick={(e) => handleVerify(e, insight.id)}
                                                disabled={refreshing}
                                                className={cn(
                                                  "flex items-center gap-3 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white border rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 italic",
                                                  insight.isVerified ? "border-emerald-500 text-emerald-500 bg-emerald-500/10" : "border-white/10"
                                                )}
                                              >
                                                <Fingerprint className="w-3 h-3" /> {insight.isVerified ? "VERIFIED_THREAT" : "VERIFY_THREAT"}
                                              </button>
                                              <button 
                                                onClick={(e) => handleBlock(e, insight.src_ip, insight.id)}
                                                disabled={refreshing}
                                                className="flex items-center gap-3 px-5 py-2.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 italic"
                                              >
                                                <Shield className="w-3 h-3" /> BLOCK_SOURCE_IP
                                              </button>
                                              <button 
                                                onClick={() => handleViewLogs(insight)}
                                                className="flex items-center gap-3 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 italic font-mono"
                                              >
                                                <ExternalLink className="w-3 h-3" /> VERIFY_LOGS
                                              </button>
                                           </div>
                                        </div>
                                     </div>

                                     {/* Metadata Correlation */}
                                     <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                                        <div className="flex items-center gap-6 text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest italic">
                                           <span className="flex items-center gap-2 hover:text-indigo-400 transition-colors cursor-default"><MapPin className="w-3 h-3 text-indigo-400/40"/> EDGE_NODE: GLOBAL_CLUSTER_P1</span>
                                           <span className="flex items-center gap-2 hover:text-red-400 transition-colors cursor-default"><ShieldAlert className="w-3 h-3 text-red-400/40"/> LIFECYCLE: {insight.severity === 'CRITICAL' ? 'ESCALATED' : 'ANALYZING'}</span>
                                        </div>
                                        <div className="text-[9px] font-mono text-muted-foreground/30 tabular-nums uppercase italic">
                                           NEURAL_SIG: INSIGHT_{insight.id}
                                        </div>
                                     </div>
                                  </div>
                               </motion.div>
                             </motion.div>
                           );
                         })
                       )}
                     </AnimatePresence>
                   </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Playbook Insight Side Modal */}
      <PlaybookModal 
        isOpen={isPlaybookModalOpen} 
        onClose={() => setIsPlaybookModalOpen(false)} 
        insight={selectedInsight}
        playbook={selectedInsight ? (
          playbookData.find(pb => 
            pb.name.toLowerCase().includes(selectedInsight.attack_type.toLowerCase()) ||
            selectedInsight.attack_type.toLowerCase().includes(pb.name.toLowerCase())
          ) || playbookData.find(pb => pb.category === 'Other') || playbookData[0]
        ) : null}
      />
    </div>
  );
}
