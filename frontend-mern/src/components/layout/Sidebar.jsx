import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/AuthContext';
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
  LogOut,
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
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-white/5 bg-gradient-to-b from-[#0b1120] to-[#060a14] backdrop-blur-xl transition-all duration-300 relative group z-50",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Brand & Toggle Section */}
      <div className={cn(
        "flex items-center p-4 border-b border-white/5 h-16",
        isCollapsed ? "justify-center" : "justify-between"
      )}>
        {!isCollapsed && (
          <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-300">
            <div className="relative group/logo">
              <div className="absolute -inset-1 bg-primary/20 rounded-lg blur-sm group-hover/logo:bg-primary/30 transition duration-300" />
              <div className="relative flex items-center justify-center w-8 h-8 bg-[#0b1120] border border-primary/20 rounded-lg">
                <ShieldAlert className="w-5 h-5 text-primary" />
              </div>
            </div>
            <span className="font-black text-lg tracking-tighter text-white">
              VIGILANCE
            </span>
          </div>
        )}
        
        {isCollapsed && (
          <div className="relative group/logo">
            <div className="absolute -inset-1 bg-primary/20 rounded-lg blur-sm" />
            <div className="relative flex items-center justify-center w-8 h-8 bg-[#0b1120] border border-primary/20 rounded-lg shadow-[0_0_15px_rgba(56,189,248,0.15)]">
              <ShieldAlert className="w-5 h-5 text-primary" />
            </div>
          </div>
        )}

        {/* Top Collapse Toggle */}
        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-white transition-all duration-200 active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation section */}
      <div className="flex flex-col flex-1 p-3 gap-1.5 overflow-y-auto scrollbar-hide py-4 shadow-inner">

        {navItems.map((item) => (
          <Link key={item.label} to={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3.5 h-11 px-3 transition-all duration-300 relative group/nav",
                "hover:bg-primary/10 hover:shadow-[0_0_20px_rgba(56,189,248,0.1)]",
                isCollapsed ? "justify-center p-0" : "",
                location.pathname === item.href ? "bg-primary/15 text-primary border-r-2 border-primary shadow-[0_0_25px_rgba(56,189,248,0.15)]" : "text-muted-foreground/60"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4 min-w-[16px] transition-all duration-500",
                location.pathname === item.href ? "scale-110 text-primary drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]" : "group-hover/nav:scale-110 group-hover/nav:text-primary"
              )} />
              {!isCollapsed && (
                <div className="flex flex-col items-start overflow-hidden">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest transition-colors duration-300",
                    location.pathname === item.href ? "text-white" : "group-hover/nav:text-white"
                  )}>{item.label}</span>
                  <span className="text-[8px] text-muted-foreground/40 font-medium truncate tracking-tight">{item.subLabel}</span>
                </div>
              )}
              {isCollapsed && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-[#0b1120] border border-white/10 rounded-lg text-[10px] font-bold tracking-wider whitespace-nowrap opacity-0 group-hover/nav:opacity-100 translate-x-[-10px] group-hover/nav:translate-x-0 pointer-events-none transition-all duration-300 z-50 shadow-2xl">
                  {item.label}
                </div>
              )}
            </Button>
          </Link>
        ))}
      </div>

      <div className="p-3 border-t border-white/5 bg-[#060a14]/40 mt-auto">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            "w-full justify-start gap-4 h-11 px-3 transition-all duration-300 group/logout hover:bg-destructive/15 text-muted-foreground/50 hover:text-destructive",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="w-4 h-4 min-w-[16px] group-hover/logout:translate-x-1 transition-transform duration-300" />
          {!isCollapsed && (
            <span className="text-[10px] font-bold uppercase tracking-widest">Sign Out</span>
          )}
        </Button>
        
        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full h-10 mt-2 flex items-center justify-center hover:bg-white/5 text-muted-foreground rounded-xl transition-all group/collapse"
          >
            <ChevronRight className="w-5 h-5 group-hover/collapse:translate-x-1 transition-transform" />
          </button>
        )}
      </div>
    </aside>
  );
}
