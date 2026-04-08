import { useState, useEffect } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { ThreatMap } from "../components/dashboard/ThreatMap";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { 
  ArrowRight, ChevronRight, Zap, Activity, Shield, 
  AlertTriangle, BrainCircuit, Flag, BookOpen, 
  CheckCircle2, Terminal 
} from "lucide-react";
import { useSocket } from "../hooks/useSocket";
import { Button as UIButton } from "../components/ui/Button";


import { eventsApi, incidentsApi } from "../services/api";
import { useNavigate } from "react-router-dom";
import { cn } from "../utils/utils";
import { PremiumIntelligenceModal } from "../components/dashboard/PremiumIntelligenceModal";




const ATTACK_TYPES = ["DDoS", "Malware", "Phishing", "SQLi", "Ransomware", "Port Scan"];
const SEVERITIES = ["Low", "Medium", "High", "Critical"];

const COUNTRIES = ["Russia", "China", "North Korea", "Iran", "Brazil", "Germany", "USA", "India", "Ukraine"];
const TARGETS = ["New York", "London", "Tokyo", "Frankfurt", "Sydney", "Singapore", "Toronto", "Mumbai"];

function generateLogEntry() {
  return {
    id: Date.now() + Math.random(),
    origin: COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)],
    target: TARGETS[Math.floor(Math.random() * TARGETS.length)],
    type: ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)],
    severity: SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)],
    status: Math.random() > 0.3 ? "BLOCKED" : Math.random() > 0.5 ? "MITIGATED" : "DETECTED",
    time: "Just now",
  };
}

export default function ThreatMapPage() {
  const { events, metrics, loading } = useSocket();
  const [attackLog, setAttackLog] = useState([]);
  
  const [liveStats, setLiveStats] = useState({
    totalBlocked: 0,
    activeAttacks: 0,
    criticalThreats: 0,
    topAttacker: "N/A",
  });
  
  const [selectedEvent, setSelectedEvent] = useState(null);
  const navigate = useNavigate();




  useEffect(() => {
    if (!events) return;

    // Filter and format the last 10 real events for the log
    const recentEvents = events.slice(0, 10).map(e => ({
      id: e.id || e._id,
      origin: e.location?.country || 'Unknown',
      target: 'Internal Network',
      type: e.attack_type || 'Unknown',
      severity: e.severity || 'MEDIUM',
      status: e.status || 'DETECTED',
      time: new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
    setAttackLog(recentEvents);

    // Update stats based on real metrics
    if (metrics) {
      setLiveStats({
        totalBlocked: metrics.total || 0,
        activeAttacks: metrics.today || 0,
        criticalThreats: metrics.bySeverity?.find(s => s._id === 'CRITICAL')?.count || 0,
        topAttacker: metrics.byAttackType?.[0]?._id || "N/A",
      });
    }
  }, [events, metrics]);


  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden relative">
      <div className="cyber-grid-overlay" />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black tracking-tighter text-white flex items-center gap-4 italic uppercase">
                  <div className="relative">
                    <Activity className="w-8 h-8 text-primary" />
                    <div className="absolute inset-0 bg-primary/20 blur-sm rounded-full animate-pulse" />
                  </div>
                  Live Threat Monitor
                </h1>
                <p className="text-muted-foreground text-[10px] font-mono uppercase tracking-[0.3em] mt-1 opacity-70">
                  Global Sensor Network // Real-time Ingress Stream
                </p>
              </div>
              
                <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-1.5 rounded border border-emerald-500/30">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-emerald-500 font-black uppercase tracking-widest tabular-nums">
                    Perimeter: Secure
                  </span>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
              <div className="xl:col-span-3 rounded-2xl overflow-hidden border border-white/10 bg-black/40 backdrop-blur-md relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
                <ThreatMap events={events} />
              </div>


              <div className="flex flex-col gap-6">
                <div className="cyber-card p-5 rounded-xl">
                  <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
                    <Shield className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Defense Parameters</span>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: "Total Blocked", value: liveStats.totalBlocked.toLocaleString(), color: "text-emerald-500" },
                      { label: "Active Attacks", value: liveStats.activeAttacks, color: "text-amber-500" },
                      { label: "Critical Threats", value: liveStats.criticalThreats, color: "text-red-500" },
                      { label: "Top Origin", value: liveStats.topAttacker, color: "text-primary" }
                    ].map((stat, i) => (
                      <div key={i} className="flex justify-between items-end border-b border-white/5 pb-1">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</span>
                        <span className={cn("text-xs font-mono font-bold tabular-nums", stat.color)}>{stat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cyber-card p-5 rounded-xl flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Ingress Log</span>
                    </div>
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                  </div>
                  <div className="space-y-3 overflow-y-auto pr-2 scrollbar-hide">
                    {attackLog.map((attack) => (
                      <div 
                        key={attack.id} 
                        className="group relative p-2 rounded hover:bg-white/[0.03] transition-all cursor-pointer border border-transparent hover:border-white/10"
                        onClick={() => {
                          const realEvent = events.find(e => (e.id || e._id) === attack.id);
                          if (realEvent) setSelectedEvent(realEvent);
                        }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[8px] font-mono text-muted-foreground uppercase tabular-nums">{attack.time}</span>
                          <span className={cn("text-[8px] font-black px-1 rounded uppercase tracking-tighter", 
                            attack.severity.toUpperCase() === "CRITICAL" ? "text-red-500 bg-red-500/10" :
                            attack.severity.toUpperCase() === "HIGH" ? "text-orange-500 bg-orange-500/10" :
                            "text-primary bg-primary/10"
                          )}>
                            {attack.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-white/90">
                          <span className="text-primary truncate max-w-[80px]">{attack.origin}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-muted-foreground opacity-30" />
                          <span className="truncate">{attack.target}</span>
                        </div>
                        <div className="flex justify-between mt-1 pt-1 border-t border-white/5">
                           <span className="text-[8px] font-mono text-muted-foreground uppercase">{attack.type}</span>
                           <span className="text-[8px] font-black text-emerald-500 uppercase italic opacity-70">//{attack.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cyber-card p-5 rounded-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 transition-transform group-hover:scale-110">
                    <Zap className="w-16 h-16 text-primary" />
                  </div>
                  <div className="relative z-10 space-y-3 text-center">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Predictive Load</h3>
                    <div className="text-4xl font-black font-mono tracking-tighter text-white shadow-primary/20 transition-all">
                      {Math.max(5, liveStats.criticalThreats * 4.2).toFixed(1)}<span className="text-primary text-xl">%</span>
                    </div>
                    <p className="text-[8px] font-mono text-muted-foreground uppercase leading-tight">
                      Anomaly probability variance based on <br /> {liveStats.activeAttacks} current ingress vectors
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <PremiumIntelligenceModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </div>
  );
}


