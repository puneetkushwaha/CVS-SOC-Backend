import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, Clock, User, CheckCircle2, 
  Activity, Flag, History, Target,
  Terminal, Cpu, Zap, Share2, AlertTriangle,
  Lock, Globe
} from "lucide-react";
import { cn } from "../../utils/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { incidentsApi } from "../../services/api";

const statusConfig = {
  NEW: { label: "NEW", color: "text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]", icon: Flag },
  INVESTIGATING: { label: "INVESTIGATING", color: "text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]", icon: Activity },
  CONTAINED: { label: "RESOLVED", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]", icon: ShieldAlert },
  CLOSED: { label: "CLOSED", color: "text-gray-500 bg-gray-500/10 border-gray-500/20", icon: CheckCircle2 },
};

export function IncidentDetailModal({ incident, isOpen, onClose, onUpdate }) {
  if (!incident) return null;

  const currentStatus = statusConfig[incident.status] || statusConfig.NEW;
  const StatusIcon = currentStatus.icon;

  const handleUpdateStatus = async (newStatus) => {
    try {
      await incidentsApi.update(incident.id || incident._id, { status: newStatus });
      onUpdate();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title={
        <div className="flex items-center gap-4">
          <div className={cn("p-2 rounded border transition-all", currentStatus.color)}>
            <StatusIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-black italic uppercase tracking-tighter text-white/90">{incident.title}</h2>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="text-[9px] font-mono text-primary/40 uppercase tracking-[0.2em]">CASE_UID: {incident.id || (incident._id ? incident._id.slice(-8) : 'UNK')}</span>
               <div className="w-1 h-1 rounded-full bg-white/10" />
               <span className="text-[9px] font-mono text-primary/40 uppercase tracking-[0.2em]">{new Date(incident.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      }
      size="2xl"
      className="glass-modal p-0 overflow-hidden border-white/10 relative"
    >
      <div className="scanline" />
      
      <div className="flex flex-col h-[75vh] relative z-10">
        <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
          
          {/* Telemetry Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="cyber-card p-4 flex flex-col items-center justify-center text-center">
                  <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-2">Signal Status</span>
                  <Badge className={cn("text-[9px] font-black border-none rounded px-2 py-0.5", currentStatus.color)}>
                    {currentStatus.label}
                  </Badge>
               </div>
               
               <div className="cyber-card p-4 flex flex-col items-center justify-center text-center">
                  <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-2">Priority_Index</span>
                  <Badge className={cn("text-[9px] font-black border-none rounded px-2 py-0.5", 
                    incident.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 
                    incident.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-500' :
                    'bg-blue-500/20 text-blue-500'
                  )}>
                    {incident.severity}
                  </Badge>
               </div>

               <div className="md:col-span-2 cyber-card p-4 flex items-center gap-4 px-5">
                  <div className="p-2 bg-primary/10 rounded border border-primary/20">
                     <Lock className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <span className="block text-[8px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Assigned Operative</span>
                    <span className="block text-xs font-black text-white/90 tracking-tight">{incident.assigned_to || "AWAITING_RESOURCES"}</span>
                  </div>
               </div>
          </div>

          {/* Detailed Brief */}
          <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2 pb-1 border-b border-white/5">
                 <Terminal className="w-3.5 h-3.5 text-primary" />
                 <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Operational Brief</h3>
              </div>
              <div className="p-6 bg-white/[0.03] rounded-xl border border-white/5 backdrop-blur-sm relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
                <p className="text-sm text-white/80 leading-relaxed font-medium relative z-10 italic">
                  "{incident.description || 'System generated case brief pending core analysis update.'}"
                </p>
              </div>
          </div>

          {/* Forensic Map & Evidence */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Lifecycle Stream */}
               <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2 pb-1 border-b border-white/5">
                    <Activity className="w-3.5 h-3.5 text-amber-500" />
                    <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Lifecycle Stream</h3>
                  </div>
                  <div className="space-y-6 pl-2 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-white/5">
                     <div className="relative pl-8 group">
                        <div className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/40 z-10">
                           <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        </div>
                        <span className="block text-[9px] font-black text-blue-400 mb-1 uppercase italic tracking-wider">T0: Initialization</span>
                        <p className="text-[11px] text-muted-foreground/60 tabular-nums">Signal detected and case file opened automatically.</p>
                     </div>
                     <div className="relative pl-8 group opacity-50">
                        <div className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-white/5 flex items-center justify-center border border-white/10 z-10 transition-colors group-hover:border-primary/40">
                           <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                        </div>
                        <span className="block text-[9px] font-black text-white/40 mb-1 uppercase tracking-wider">T+1: Triage Focus</span>
                        <p className="text-[11px] text-muted-foreground/40 italic tabular-nums italic">Resolution patterns being calculated...</p>
                     </div>
                  </div>
               </div>

               {/* Asset Evidence */}
               <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2 pb-1 border-b border-white/5">
                        <Target className="w-3.5 h-3.5 text-emerald-500" />
                        <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Evidence Repository</h3>
                    </div>
                    <div className="cyber-card p-5 space-y-3">
                         <div className="flex items-center justify-between text-[9px] font-black text-white/20 border-b border-white/5 pb-2">
                            <span>UID_SIGNATURE</span>
                            <span>SOURCE_SYS</span>
                         </div>
                         <div className="space-y-2 max-h-[140px] overflow-auto pr-2 scrollbar-hide">
                           {incident.related_events?.length > 0 ? incident.related_events.map((evtId, i) => (
                             <div key={i} className="flex items-center justify-between group py-1 border-b border-white/[0.02] last:border-0">
                                <span className="font-mono text-[10px] text-primary/60 group-hover:text-primary transition-colors cursor-pointer truncate max-w-[150px] tracking-tighter">SIG_{evtId.slice(-8)}</span>
                                <Badge variant="outline" className="text-[8px] bg-white/5 font-black border-white/10 uppercase italic opacity-70 group-hover:opacity-100 transition-opacity">PRO_LOG</Badge>
                             </div>
                           )) : (
                             <div className="py-4 text-center text-[9px] text-white/20 uppercase italic">No linked evidence files</div>
                           )}
                         </div>
                    </div>
               </div>
          </div>

          {/* Operational Overrides */}
          <div className="space-y-4 pt-6 border-t border-white/5">
              <h3 className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em] mb-4">Command Protocol Overrides</h3>
              <div className="grid grid-cols-3 gap-3">
                 {[
                   { id: 'INVESTIGATING', label: 'INVESTIGATE', color: 'amber' },
                   { id: 'CONTAINED', label: 'RESOLVE', color: 'emerald' },
                   { id: 'CLOSED', label: 'CLOSE CASE', color: 'indigo' }
                 ].map((action) => (
                   <Button 
                     key={action.id}
                     onClick={() => handleUpdateStatus(action.id)}
                     className={cn("h-11 px-4 text-[9px] font-black uppercase tracking-[0.2em] rounded border transition-all relative overflow-hidden group/btn", 
                       incident.status === action.id 
                        ? `bg-${action.color}-500/10 text-${action.color}-500 border-${action.color}-500/40 shadow-[0_0_20px_rgba(var(--${action.color}-500-rgb),0.1)]` 
                        : 'bg-white/2 text-white/40 border-white/10 hover:bg-white/5 hover:text-white hover:border-white/20'
                     )}
                   >
                     <div className="flex items-center gap-2 relative z-10">
                        {action.label}
                     </div>
                   </Button>
                 ))}
              </div>
          </div>

        </div>
        
        {/* HUD Precision Footer */}
        <div className="bg-black/60 p-5 px-8 border-t border-white/5 flex items-center justify-between backdrop-blur-xl">
            <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" />
               <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] italic shadow-primary/20">Automated Forensics Engine [v4.2]</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" className="h-9 gap-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20">
                 <Share2 className="w-3.5 h-3.5" /> Transmit Intelligence
              </Button>
              <Button onClick={onClose} variant="ghost" className="h-9 px-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 hover:text-white transition-colors">
                 DISMISS
              </Button>
            </div>
        </div>
      </div>
    </Modal>
  );
}
