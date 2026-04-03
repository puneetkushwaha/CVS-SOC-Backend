import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { KPICards } from "../components/dashboard/KPICards";
import { Charts } from "../components/dashboard/Charts";
import { AlertFeed } from "../components/dashboard/AlertFeed";
import { useSocket } from "../hooks/useSocket";
import { useSplunkAlertPolling } from "../hooks/useSplunkAlertPolling";
import { AlertToast } from "../components/alerts/AlertToast";

// Mapping from alert types to playbook IDs
const alertToPlaybookMap = {
  'DNS Tunneling': 'IR-PB-002',
  'Brute Force': 'IR-PB-010',
  'Command Injection': 'IR-PB-003',
  'Data Exfiltration': 'IR-PB-015',
  'DDoS': 'IR-PB-007',
  'Insider Threat': 'IR-PB-014',
  'Malware': 'IR-PB-006',
  'Phishing': 'IR-PB-005',
  'Port Scan': 'IR-PB-011',
  'Privilege Escalation': 'IR-PB-012',
  'Ransomware': 'IR-PB-013',
  'SQL Injection': 'IR-PB-009',
  'Unauthorized Access': 'IR-PB-004',
  'XSS': 'IR-PB-008',
  'Unknown Threat': 'IR-PB-001' // Default fallback
};

export default function Home() {
  const navigate = useNavigate();
  const { events, metrics, isConnected, loading, error, refreshData } = useSocket();

  const { newAlert, clearNewAlert } = useSplunkAlertPolling(true);

  const handleViewPlaybook = useCallback((alert) => {
    // Map alert type to playbook ID
    const playbookId = alertToPlaybookMap[alert.type] || alertToPlaybookMap['Unknown Threat'];
    navigate(`/playbooks/${playbookId}/view`);
  }, [navigate]);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-primary">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary-foreground bg-clip-text text-transparent">
                  VIGILANCE COMMAND
                </h1>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.2em]">Security Operations Center Dashboard</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-white/5 px-4 py-1.5 rounded-full border border-white/5 shadow-sm">
                  <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-pulse'}`} />
                  <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
                    {isConnected ? "Engine: Connected" : "Engine: Disconnected"}
                  </span>
                </div>

                <div className="hidden lg:flex items-center gap-4 text-[9px] font-bold text-muted-foreground/40 tracking-widest uppercase">
                  <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-primary" /> SYSTEM NOMINAL</span>
                  <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-emerald-500" /> SENSORS ACTIVE</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">Error loading data: {error}</p>
                <button
                  onClick={refreshData}
                  className="mt-2 text-xs text-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            )}

            <KPICards metrics={metrics} loading={loading} />

            <Charts />

            <div className="h-[500px]">
              <AlertFeed events={events} />
            </div>
          </div>
        </main>
      </div>

      <AlertToast
        alert={newAlert}
        isVisible={!!newAlert}
        onDismiss={clearNewAlert}
        onViewPlaybook={handleViewPlaybook}
      />
    </div>
  );
}
