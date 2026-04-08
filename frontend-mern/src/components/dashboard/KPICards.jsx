import { motion } from "framer-motion";
import { 
  Activity, 
  AlertCircle, 
  FolderOpen, 
  ShieldCheck, 
  Timer, 
  Zap, 
  Monitor, 
  Bug,
} from "lucide-react";
import { Card, CardContent } from "../ui/Card";
import { cn } from "../../utils/utils";

function KPICard({ title, value, icon: Icon, trend, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="bg-card/30 backdrop-blur-sm relative overflow-hidden group border-none shadow-sm hover:shadow-md transition-shadow">
        <div className={cn("absolute top-0 left-0 w-1 h-full opacity-60", color)} />
        <CardContent className="p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
              {title}
            </span>
            <Icon className={cn("w-3.5 h-3.5", color.replace("bg-", "text-"))} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-mono font-bold tracking-tight text-foreground">
              {value}
            </span>
            <span className={cn(
              "text-[9px] font-mono",
              trend?.includes("+") ? "text-emerald-500" : trend?.includes("-") ? "text-destructive" : "text-muted-foreground"
            )}>
              {trend}
            </span>
          </div>
          <div className="w-full h-0.5 bg-muted/20 mt-2 rounded-full overflow-hidden">
            <motion.div
              className={cn("h-full", color)}
              initial={{ width: 0 }}
              animate={{ width: "65%" }}
              transition={{ duration: 1, delay: delay + 0.5 }}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function KPICards({ metrics, loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-8 gap-4 mb-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-card/30 backdrop-blur-sm rounded-lg p-4 animate-pulse">
            <div className="h-3 w-20 bg-muted rounded mb-3"></div>
            <div className="h-6 w-16 bg-muted rounded"></div>
          </div>
        ))}
      </div>
    );
  }
  const kpis = [
    {
      title: "Total Events Today",
      value: metrics?.total_events?.toLocaleString() || "0",
      icon: Activity,
      trend: "+12%",
      color: "bg-primary",
    },
    {
      title: "Active Alerts",
      value: metrics?.active_alerts || "0",
      icon: AlertCircle,
      trend: "+5",
      color: "bg-destructive",
    },
    {
      title: "Open Incidents",
      value: metrics?.open_incidents || "0",
      icon: FolderOpen,
      trend: "stable",
      color: "bg-amber-500",
    },
    {
      title: "Threats Blocked",
      value: metrics?.threats_blocked || "---",
      icon: ShieldCheck,
      trend: "+150",
      color: "bg-emerald-500",
    },
    {
      title: "MTTD",
      value: metrics?.mttd || "00:00:00",
      icon: Timer,
      trend: "-2m",
      color: "bg-blue-500",
    },
    {
      title: "MTTR",
      value: metrics?.mttr || "00:00:00",
      icon: Zap,
      trend: "-15m",
      color: "bg-purple-500",
    },
    {
      title: "Endpoints Monitored",
      value: metrics?.endpoints || "---",
      icon: Monitor,
      trend: "100%",
      color: "bg-cyan-500",
    },
    {
      title: "CVEs Tracked",
      value: metrics?.cves_today || "0",
      icon: Bug,
      trend: "NVD Feed",
      color: "bg-rose-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-8 gap-4 mb-6">
      {kpis.map((kpi, index) => (
        <KPICard key={kpi.title} {...kpi} delay={index * 0.05} />
      ))}
    </div>
  );
}
