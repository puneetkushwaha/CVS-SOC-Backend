import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, Clock, MapPin, MoreVertical, 
  Terminal, Activity, Zap, Cpu, ArrowRight,
  ShieldCheck, Loader2, Shield
} from "lucide-react";
import { cn } from "../../utils/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { PremiumIntelligenceModal } from "./PremiumIntelligenceModal";
import { mitigationApi } from "../../services/api";

const severityConfig = {
  CRITICAL: "text-red-500 bg-red-500/10 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]",
  HIGH: "text-orange-500 bg-orange-500/10 border-orange-500/20",
  MEDIUM: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
  LOW: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  INFO: "text-primary/60 bg-primary/5 border-primary/10",
};

export function AlertFeed({ events = [], loading = false, onVerify }) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const displayEvents = events && events.length > 0 ? events : [];

  const handleQuickVerify = async (e, id) => {
    e.stopPropagation();
    if (!onVerify) return;
    setVerifyingId(id);
    await onVerify(id);
    setVerifyingId(null);
  };

  return (
    <div className="flex flex-col h-full bg-black/40 backdrop-blur-md rounded-xl overflow-hidden border border-white/5 text-foreground relative group">
      <div className="scanline opacity-5" />
      
      <div className="flex items-center justify-between p-5 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-primary/10 rounded-lg border border-primary/20">
            <Activity className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/90">
              Live Ingress Stream
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="text-[8px] font-mono text-primary/60 truncate max-w-[150px]">NODE_ALPHA_01 // SECURE_SOCKET_ESTABLISHED</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest tabular-nums">SYNC_ACTIVE</span>
          </div>
        </div>
      </div>

      <div className="overflow-auto flex-1 scrollbar-hide relative z-10">
        {displayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4 opacity-50">
            <Cpu className="w-12 h-12 text-primary/20 animate-pulse" />
            <p className="text-[10px] font-mono uppercase tracking-widest">Awaiting Security Telemetry...</p>
          </div>
        ) : (
          <table className="w-full text-left border-separate border-spacing-0">
            <thead className="bg-[#0A0F1E]/80 sticky top-0 z-10 backdrop-blur-md">
              <tr className="border-b border-white/5">
                <th className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em] py-3 px-6 terminal-text">Sig_ID</th>
                <th className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em] py-3 terminal-text">Classification</th>
                <th className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em] py-3 terminal-text">Source Vector</th>
                <th className="text-[9px] font-black text-primary/40 uppercase tracking-[0.2em] py-3 terminal-text">Temporal Signature</th>
                <th className="text-right text-[9px] font-black text-primary/40 uppercase tracking-[0.2em] py-3 pr-8 terminal-text">Action_ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              <AnimatePresence initial={false}>
                {displayEvents.map((event, idx) => {
                  const severityStyle = severityConfig[event.severity?.toUpperCase()] || severityConfig.INFO;
                  return (
                    <motion.tr
                      key={event.id || event._id || idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group hover:bg-white/[0.03] transition-all cursor-pointer relative"
                      onClick={() => setSelectedEvent(event)}
                    >
                      <td className="py-4 px-6 relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2/3 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="font-mono text-[9px] text-muted-foreground group-hover:text-primary transition-colors tabular-nums">
                          {event.id || (event._id ? event._id.slice(-6) : '---')}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                           <span className={cn("text-[9px] font-black px-1.5 py-0.5 rounded border tracking-tighter transition-all", severityStyle)}>
                              {event.severity || 'INFO'}
                           </span>
                           <span className="text-[9px] font-black text-white/80 uppercase truncate max-w-[120px]">{event.attack_type || 'GENERAL_DETECTION'}</span>
                        </div>
                      </td>
                      <td className="font-mono text-[10px]">
                        <div className="flex items-center gap-2">
                           <span className="text-foreground group-hover:text-primary transition-colors tabular-nums">{event.src_ip || 'Internal'}</span>
                           <ArrowRight className="w-2 h-2 text-muted-foreground/30" />
                           <span className="text-muted-foreground/50">{event.location?.country || 'LOCAL'}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2 text-[9px] text-muted-foreground/60 font-mono italic tabular-nums">
                          <Clock className="w-2.5 h-2.5 opacity-30" />
                          {new Date(event.timestamp || event.createdAt).toLocaleTimeString([], { hour12: false })}
                        </div>
                      </td>
                      <td className="text-right pr-8">
                        <div className="flex items-center justify-end gap-2">
                           {onVerify && (
                             <button
                               onClick={(e) => handleQuickVerify(e, event.id || event._id)}
                               disabled={verifyingId === (event.id || event._id)}
                               className={cn(
                                 "text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded border transition-all flex items-center gap-1.5 backdrop-blur-sm",
                                 event.isVerified 
                                   ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/20" 
                                   : "bg-white/5 text-muted-foreground border-white/10 hover:border-emerald-500/50 hover:text-emerald-400 opacity-0 group-hover:opacity-100"
                               )}
                             >
                               {verifyingId === (event.id || event._id) ? (
                                 <Loader2 className="w-2.5 h-2.5 animate-spin" />
                               ) : (
                                 <ShieldCheck className={cn("w-2.5 h-2.5", event.isVerified ? "text-emerald-400" : "")} />
                               )}
                               {event.isVerified ? "VERIFIED" : "VERIFY_THREAT"}
                             </button>
                           )}
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (!window.confirm(`🛡️  BLOCK IP ${event.src_ip}?`)) return;
                                try {
                                  setVerifyingId(event.id || event._id);
                                  await mitigationApi.blockIP({ ip: event.src_ip, id: event.id || event._id });
                                } catch (err) {
                                  console.error("Block failed", err);
                                } finally {
                                  setVerifyingId(null);
                                }
                              }}
                              disabled={verifyingId === (event.id || event._id)}
                              className="text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center gap-1.5 opacity-0 group-hover:opacity-100"
                            >
                               <Shield className="w-2.5 h-2.5" /> BLOCK_IP
                            </button>
                            <span className="text-[9px] font-black text-primary/40 group-hover:text-primary group-hover:animate-pulse transition-all px-2 py-1 rounded border border-white/5 bg-white/2 cursor-pointer">
                              ANALYZE_SIG
                            </span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      <PremiumIntelligenceModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </div>
  );
}


