import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, Clock, MapPin, BrainCircuit, Flag, 
  BookOpen, CheckCircle2, ChevronRight, Loader2,
  ExternalLink, Info, AlertCircle, X, Terminal,
  Cpu, Zap, Activity, ShieldCheck, Shield
} from "lucide-react";
import { cn } from "../../utils/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { eventsApi, incidentsApi, playbooksApi, mitigationApi } from "../../services/api";
import { useNavigate } from "react-router-dom";

const TypewriterText = ({ text, delay = 20 }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timeout);
    }
  }, [index, text, delay]);

  return <span>{displayedText}</span>;
};

const severityConfig = {
  CRITICAL: { color: "var(--neon-red)", label: "CRITICAL", bg: "rgba(255, 59, 48, 0.1)" },
  HIGH: { color: "var(--neon-amber)", label: "HIGH", bg: "rgba(255, 184, 0, 0.1)" },
  MEDIUM: { color: "var(--neon-cyan)", label: "MEDIUM", bg: "rgba(0, 212, 255, 0.1)" },
  LOW: { color: "var(--neon-emerald)", label: "LOW", bg: "rgba(0, 255, 159, 0.1)" },
};

export function PremiumIntelligenceModal({ event, isOpen, onClose }) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState(null);
  const [promoting, setPromoting] = useState(false);
  const [matchingPlaybook, setMatchingPlaybook] = useState(null);
  const [playbookLoading, setPlaybookLoading] = useState(false);
  const [showTelemetry, setShowTelemetry] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && event) {
      findMatchingPlaybook(event);
      setAiInsight(null);
    }
  }, [isOpen, event]);

  const findMatchingPlaybook = async (evt) => {
    try {
      setPlaybookLoading(true);
      const res = await playbooksApi.getAll({ category: evt.attack_type });
      if (res.data?.success && res.data.data.length > 0) {
        setMatchingPlaybook(res.data.data[0]);
      } else {
        const fallback = await playbooksApi.getAll();
        setMatchingPlaybook(fallback.data?.data?.[0] || null);
      }
    } catch (err) {
      console.error("Playbook match error:", err);
    } finally {
      setPlaybookLoading(false);
    }
  };

  const handleGetAIInsight = async () => {
    try {
      setAiLoading(true);
      const res = await eventsApi.getAIInsights(event.id || event._id);
      if (res.data?.success) {
        setAiInsight(res.data.data);
      }
    } catch (err) {
      console.error("AI Insight Error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handlePromoteToIncident = async () => {
    try {
      setPromoting(true);
      const incidentData = {
        title: `Incident: ${event.attack_type}`,
        description: event.description,
        severity: (event.severity || 'MEDIUM').toUpperCase(),
        source_event: event.id || event._id,
        status: 'NEW',
        related_events: [event.id || event._id]
      };
      const res = await incidentsApi.create(incidentData);
      if (res.data?.success) {
        onClose();
        navigate('/incidents');
      }
    } catch (err) {
        console.error("Promotion Error:", err);
    } finally {
      setPromoting(false);
    }
  };

  if (!event) return null;
  const config = severityConfig[(event.severity || 'MEDIUM').toUpperCase()] || severityConfig.MEDIUM;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title={
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-md rounded-full animate-pulse" />
            <div className="relative p-2.5 bg-background border border-primary/40 rounded-lg">
              <ShieldAlert className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black tracking-[0.2em] text-white uppercase italic">Intelligence Report</h2>
              <div className="h-[2px] w-8 bg-primary/30" />
              <span className="text-[10px] font-mono text-primary animate-pulse tabular-nums">NODE_SECURE: ACTIVE</span>
            </div>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">
              SIG_ID: {event.id || event._id} // ORIGIN: {event.location?.country || 'INTERNAL'}
            </p>
          </div>
        </div>
      }
      size="2xl"
      className="glass-modal p-0 overflow-hidden border-primary/20 shadow-[0_0_50px_rgba(0,212,255,0.1)]"
    >
      <div className="relative flex flex-col h-[75vh]">
        <div className="scanline" />
        
        {/* HUD Elements */}
        <div className="absolute top-0 right-0 p-4 flex gap-4 pointer-events-none opacity-20">
           <Cpu className="w-12 h-12 text-primary" />
           <Activity className="w-12 h-12 text-primary" />
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
          
          {/* Executive Data Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-white/10 rounded-xl overflow-hidden bg-white/[0.02]">
            <div className="p-4 border-r border-white/10 hover:bg-white/[0.03] transition-colors relative group">
               <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-3 h-3 text-primary/60" />
                  <span className="text-[9px] font-black text-primary/60 uppercase tracking-[0.2em] terminal-text">Classification</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white tracking-widest uppercase italic">{event.attack_type}</span>
                  <div className="w-1 h-1 rounded-full bg-primary group-hover:animate-ping" />
               </div>
               <div className="mt-3 flex items-center justify-between">
                  <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">Severity Status</span>
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded border" style={{ color: config.color, borderColor: config.color + '40', background: config.bg }}>
                     {config.label}
                  </span>
               </div>
            </div>

            <div className="p-4 border-r border-white/10 hover:bg-white/[0.03] transition-colors relative group">
               <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-3 h-3 text-primary/60" />
                  <span className="text-[9px] font-black text-primary/60 uppercase tracking-[0.2em] terminal-text">Vector Origin</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white tracking-tighter tabular-nums">{event.src_ip}</span>
                  <ExternalLink className="w-3 h-3 text-primary/40 group-hover:text-primary transition-colors cursor-pointer" />
               </div>
               <div className="mt-3 flex items-center justify-between">
                  <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">Protocol Stack</span>
                  <span className="text-[9px] font-black text-white/50">{event.protocol || "TCP/443"}</span>
               </div>
            </div>

            <div className="p-4 hover:bg-white/[0.03] transition-colors relative group">
               <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-3 h-3 text-primary/60" />
                  <span className="text-[9px] font-black text-primary/60 uppercase tracking-[0.2em] terminal-text">Temporal Signature</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white tabular-nums">
                    {new Date(event.timestamp).toLocaleTimeString([], { hour12: false })}
                  </span>
                  <Zap className="w-3 h-3 text-primary animate-pulse" />
               </div>
               <div className="mt-3 flex items-center justify-between">
                  <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">Auth Timestamp</span>
                  <span className="text-[9px] font-black text-white/50">{new Date(event.timestamp).toLocaleDateString()}</span>
               </div>
            </div>
          </div>

          {/* Description HUD */}
          <div className="relative">
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary/20" />
            <div className="pl-6 space-y-2">
               <h3 className="text-[10px] font-black text-primary/80 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> System Logs / Findings
               </h3>
               <p className="text-sm text-foreground/80 leading-relaxed font-medium tracking-tight">
                {event.description || "Heuristic detection engine triggered. The event matches historical patterns of lateral movement or early-stage reconnaissance. Internal response protocols initiated."}
               </p>
            </div>
          </div>

          {/* AI Intelligence HUD */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {!aiInsight ? (
                <Button 
                  onClick={handleGetAIInsight}
                  disabled={aiLoading}
                  className="w-full h-16 bg-white/[0.02] hover:bg-white/[0.05] border border-primary/20 rounded-xl relative group overflow-hidden transition-all duration-500"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <div className="flex items-center justify-between px-8 relative">
                    <div className="flex items-center gap-5">
                       <div className="p-2.5 bg-primary/10 rounded-lg border border-primary/20 group-hover:border-primary/50 transition-colors">
                          {aiLoading ? <Loader2 className="w-5 h-5 text-primary animate-spin" /> : <BrainCircuit className="w-5 h-5 text-primary" />}
                       </div>
                       <div className="text-left">
                          <span className="block text-[11px] font-black text-white uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                            {aiLoading ? "Accessing Core Intelligence..." : "Initialize AI Deep Dive"}
                          </span>
                          <span className="block text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5">Meta-Llama 3.3 • 70B Quantized</span>
                       </div>
                    </div>
                    {!aiLoading && <div className="text-[9px] font-mono text-primary/40 group-hover:text-primary transition-colors uppercase tracking-widest">Execute_Command_01</div>}
                  </div>
                </Button>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative cyber-card p-6 rounded-xl border border-primary/30 bg-primary/[0.02] shadow-[inset_0_0_20px_rgba(0,212,255,0.05)]"
                >
                  <div className="absolute top-2 right-4 flex gap-1 opacity-20">
                     <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                     <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                     <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                  
                  <div className="flex items-center gap-2 mb-6">
                     <Badge className="bg-primary text-black font-black text-[9px] px-2 py-0.5 rounded-sm">LLM_OUTPUT</Badge>
                     <div className="h-[1px] flex-1 bg-primary/20" />
                     <span className="text-[8px] font-mono text-primary/60 uppercase tracking-widest">Live Deciphering</span>
                  </div>

                  <div className="space-y-6">
                     <div className="relative">
                        <h4 className="text-[9px] font-black text-primary/80 uppercase tracking-[0.2em] mb-2 px-1">Case Analysis</h4>
                        <div className="p-4 bg-black/40 rounded-lg border border-white/5 terminal-text text-xs text-primary leading-relaxed italic">
                           <TypewriterText text={`\"${aiInsight.summary}\"`} delay={15} />
                        </div>
                     </div>

                     <div className="relative">
                        <h4 className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-3 px-1 flex items-center gap-2">
                           <CheckCircle2 className="w-3 h-3" /> Remediation Protocol
                        </h4>
                        <div className="grid grid-cols-1 gap-2">
                           {(typeof aiInsight.remediation === 'string' ? aiInsight.remediation : Array.isArray(aiInsight.remediation) ? aiInsight.remediation.join('\n') : '').split('\n').filter(l => l.trim()).map((line, i) => (
                             <motion.div 
                               initial={{ opacity: 0, x: -10 }}
                               animate={{ opacity: 1, x: 0 }}
                               transition={{ delay: i * 0.1 }}
                               key={i} 
                               className="flex gap-4 p-3 bg-white/[0.02] rounded border border-white/5 hover:border-emerald-500/30 transition-colors group/item"
                             >
                                <span className="text-[10px] font-black text-emerald-500/50 group-hover/item:text-emerald-500 transition-colors">{String(i+1).padStart(2, '0')}</span>
                                <span className="text-[11px] text-muted-foreground font-medium">{line.replace(/^[•\-\*1234567890\.\s]+/, '').trim()}</span>
                             </motion.div>
                           ))}
                        </div>
                     </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Precision Action Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-1">
              <Button 
                onClick={handlePromoteToIncident}
                disabled={promoting}
                className="h-10 gap-2 text-[8px] font-black uppercase tracking-[0.2em] bg-transparent border border-orange-500/40 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500 transition-all group"
              >
                <Flag className="w-2.5 h-2.5 group-hover:scale-125 transition-transform" />
                {promoting ? "PROMOTING..." : "PROMOTE_CASE"}
              </Button>

              <Button 
                onClick={async () => {
                  try {
                    setPromoting(true);
                    await eventsApi.verify(event.id || event._id, true);
                    onClose();
                  } catch (err) {
                    console.error("Verification error:", err);
                  } finally {
                    setPromoting(false);
                  }
                }}
                disabled={promoting}
                className={cn(
                  "h-10 gap-2 text-[8px] font-black uppercase tracking-[0.2em] bg-transparent border transition-all group text-center",
                  event.isVerified 
                    ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10" 
                    : "border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500"
                )}
              >
                <ShieldCheck className="w-2.5 h-2.5 group-hover:scale-125 transition-transform" />
                {event.isVerified ? "VERIFIED" : "VERIFY_THREAT"}
              </Button>

              <Button 
                onClick={async () => {
                  if (!window.confirm(`⚠️  CRITICAL: BLOCK IP ${event.src_ip}?`)) return;
                  try {
                    setPromoting(true);
                    await mitigationApi.blockIP({ ip: event.src_ip, id: event.id || event._id });
                    onClose();
                  } catch (err) {
                    console.error("Block error:", err);
                  } finally {
                    setPromoting(false);
                  }
                }}
                disabled={promoting}
                className="h-10 gap-2 text-[8px] font-black uppercase tracking-[0.2em] bg-transparent border border-red-500/40 text-red-500 hover:bg-red-500/10 hover:border-red-500 transition-all group"
              >
                <Shield className="w-2.5 h-2.5 group-hover:scale-125 transition-transform font-bold" />
                BLOCK_IP
              </Button>

              <Button 
                onClick={() => {
                  if (matchingPlaybook) {
                    onClose();
                    navigate(`/playbooks/${matchingPlaybook.id || matchingPlaybook._id}`);
                  } else {
                    navigate('/playbooks');
                  }
                }}
                disabled={playbookLoading}
                className="h-10 gap-2 text-[8px] font-black uppercase tracking-[0.2em] bg-transparent border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500 transition-all group"
              >
                {playbookLoading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <BookOpen className="w-2.5 h-2.5 group-hover:scale-125 transition-transform" />}
                {matchingPlaybook ? `EXECUTE_${matchingPlaybook.name.split(' ')[0].toUpperCase()}` : "PLAYBOOKS"}
              </Button>
          </div>

          {/* Telemetry Footer */}
          <div className="pt-4 border-t border-white/5">
             <button 
               onClick={() => setShowTelemetry(!showTelemetry)}
               className="text-[9px] font-black text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 uppercase tracking-[0.2em]"
             >
                <Terminal className="w-3 h-3" /> {showTelemetry ? "HIDE_TELEMETRY_STREAM" : "VIEW_TELEMETRY_STREAM"}
             </button>
             <AnimatePresence>
                {showTelemetry && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mt-3"
                  >
                    <pre className="p-4 bg-black/80 rounded border border-white/10 text-[9px] font-mono text-emerald-500/70 overflow-auto max-h-40 scrollbar-hide selection:bg-emerald-500/20">
                      {JSON.stringify(event, null, 2)}
                    </pre>
                  </motion.div>
                )}
             </AnimatePresence>
          </div>
        </div>

        {/* HUD Frame Decorative */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      </div>
    </Modal>
  );
}
