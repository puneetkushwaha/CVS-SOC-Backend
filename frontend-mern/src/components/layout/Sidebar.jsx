import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from "../../utils/utils";
import { Button } from "../ui/Button";
import {
  LayoutDashboard,
  Map,
  BarChart3,
  AlertTriangle,
  BookOpen,
  Search,
  ShieldAlert,
  Plug,
  Settings,
  ClipboardList,
  BrainCircuit,
  Terminal,
  Server,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", subLabel: "Overview Metrics", href: "/" },
  { icon: Map, label: "Threat Map", subLabel: "Global Attacks", href: "/threat-map" },
  { icon: BarChart3, label: "Analytics", subLabel: "Stats & Trends", href: "/analytics" },
  { icon: AlertTriangle, label: "Alert Center", subLabel: "All Security Events", href: "/alerts" },
  { icon: BookOpen, label: "Playbooks", subLabel: "Response Guides", href: "/playbooks" },
  { icon: Search, label: "Threat Hunting", subLabel: "Verified Threats Only", href: "/hunting" },
  { icon: ShieldAlert, label: "Incidents", subLabel: "Active Investigations", href: "/incidents" },
  { icon: Plug, label: "Integration Hub", subLabel: "Connect Third-party Tools", href: "/integrations" },
  { icon: Server, label: "SIEM Integration", subLabel: "Splunk & Log Pipeline", href: "/siem-integration" },
  { icon: Settings, label: "Settings", subLabel: "System Config", href: "/settings" },
  { icon: ClipboardList, label: "Compliance", subLabel: "Audit Reports", href: "/compliance" },
  { icon: BrainCircuit, label: "AI Insights", subLabel: "Smart Context", href: "/ai-insights" },
  { icon: Terminal, label: "Log Explorer", subLabel: "Raw Data Search", href: "/logs" },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-white/5 bg-background/60 backdrop-blur-md transition-all duration-300 relative group",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex flex-col flex-1 p-2 gap-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link key={item.label} to={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-4 h-14 px-3 hover:bg-primary/5 hover:text-primary transition-all duration-200",
                isCollapsed ? "justify-center" : "",
                location.pathname === item.href && "bg-primary/10 text-primary border-l-2 border-primary"
              )}
            >
              <item.icon className="w-4 h-4 min-w-[16px]" />
              {!isCollapsed && (
                <div className="flex flex-col items-start overflow-hidden">
                  <span className="text-[11px] font-bold uppercase tracking-tight truncate">{item.label}</span>
                  <span className="text-[9px] text-muted-foreground/60 font-medium truncate">{item.subLabel}</span>
                </div>
              )}
            </Button>
          </Link>
        ))}
      </div>

      <div className="p-2 border-t border-white/5">
        <Button
          variant="ghost"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full h-8 flex items-center justify-center hover:bg-white/5 text-muted-foreground"
        >
          {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </Button>
      </div>
    </aside>
  );
}
