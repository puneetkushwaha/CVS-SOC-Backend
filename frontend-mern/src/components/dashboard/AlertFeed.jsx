import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Clock, MapPin, MoreVertical, RefreshCw, ShieldCheck } from "lucide-react";
import { cn } from "../../utils/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

const severityColors = {
  CRITICAL: "bg-destructive/10 text-destructive border-destructive/50",
  HIGH: "bg-orange-500/10 text-orange-500 border-orange-500/50",
  MEDIUM: "bg-amber-500/10 text-amber-500 border-amber-500/50",
  LOW: "bg-primary/10 text-primary border-primary/50",
  INFO: "bg-blue-500/10 text-blue-500 border-blue-500/50",
};

function formatEventTime(timestamp) {
  if (!timestamp) return '--:--:--';
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  } catch {
    return '--:--:--';
  }
}

export function AlertFeed({ events = [], loading = false, onVerify }) {
    if (loading) {
    return (
      <div className="flex flex-col h-full bg-card/30 backdrop-blur-sm shadow-sm rounded-xl overflow-hidden border-none">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/80">
              Live Threat Detection Feed
            </h2>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const displayEvents = events.length === 0 ? [
    { id: 'EVT-001', severity: 'INFO', src_ip: '192.168.1.1', attack_type: 'System Health', protocol: 'TCP', timestamp: new Date().toISOString() }
  ] : events;

  return (
    <div className="flex flex-col h-full bg-card/30 backdrop-blur-sm shadow-sm rounded-xl overflow-hidden border-none">
      <div className="flex items-center justify-between p-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-primary" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/80">
            Live Threat Detection Feed
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">LIVE</span>
          </div>
          <Button variant="ghost" size="sm" className="h-8 text-[10px] uppercase font-bold text-muted-foreground hover:bg-white/5">
            Export JSON
          </Button>
        </div>
      </div>

      <div className="overflow-auto flex-1">
        {displayEvents.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            No events to display
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-transparent sticky top-0 z-10 backdrop-blur-md">
              <tr className="border-b border-white/5 hover:bg-transparent">
                <th className="w-[100px] text-[10px] uppercase font-bold text-muted-foreground/60 py-4 px-4">ID</th>
                <th className="text-[10px] uppercase font-bold text-muted-foreground/60 py-4">Severity</th>
                <th className="text-[10px] uppercase font-bold text-muted-foreground/60 py-4">Source IP</th>
                <th className="text-[10px] uppercase font-bold text-muted-foreground/60 py-4">Attack Type</th>
                <th className="text-[10px] uppercase font-bold text-muted-foreground/60 py-4">Timestamp</th>
                <th className="text-right text-[10px] uppercase font-bold text-muted-foreground/60 py-4 pr-6">Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {displayEvents.map((event) => (
                  <motion.tr
                    key={event.id || event._id || Math.random()}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "group border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02] transition-colors relative",
                      event.severity === "CRITICAL" && "bg-destructive/[0.02]"
                    )}
                  >
                    <td className="font-mono text-[11px] py-4 px-4 text-muted-foreground/80">{event.id || event._id || 'N/A'}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn("text-[9px] font-extrabold border-none", severityColors[event.severity] || severityColors.INFO)}
                        >
                          {event.severity || 'INFO'}
                        </Badge>
                        {event.isVerified && (
                          <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[8px] font-bold py-0 h-4">
                            VERIFIED
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="font-mono text-[11px] py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-foreground/90">{event.src_ip || event.sourceIp || event.ip || 'N/A'}</span>
                        <MapPin className="w-3 h-3 text-muted-foreground/40" />
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-semibold text-foreground/80">{event.attack_type || event.attackType || event.title || event.category || 'Unknown'}</span>
                        <span className="text-[9px] text-muted-foreground/50 uppercase font-mono tracking-tighter">{event.protocol || 'TCP'}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60 font-mono">
                        <Clock className="w-3 h-3 opacity-50" />
                        {formatEventTime(event.timestamp || event.createdAt)}
                      </div>
                    </td>
                    <td className="text-right pr-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {!event.isVerified && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => onVerify && onVerify(event.id || event._id)}
                            className="h-7 text-[9px] font-bold uppercase text-emerald-500/70 hover:text-emerald-400 hover:bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 border border-emerald-500/20"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            Verify Threat
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary/20 hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
