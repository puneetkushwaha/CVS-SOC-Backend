import { useState, useEffect } from "react";
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { ClipboardList, CheckCircle2, AlertCircle, FileText, RefreshCw, Loader2 } from 'lucide-react';
import { incidentsApi, metricsApi } from '../services/api';

export default function CompliancePage() {
  const [compliance, setCompliance] = useState([
    { framework: 'SOC 2 Type II', score: 0, status: 'Loading', loading: true },
    { framework: 'ISO 27001', score: 0, status: 'Loading', loading: true },
    { framework: 'GDPR / CCPA', score: 0, status: 'Loading', loading: true },
    { framework: 'NIST CSF', score: 0, status: 'Loading', loading: true },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplianceData = async () => {
      try {
        setLoading(true);
        const response = await metricsApi.getCompliance();
        const data = response.data?.data;
        
        if (data) {
          const { score, metrics } = data;
          const status = score > 90 ? 'Compliant' : score > 70 ? 'Needs Review' : 'Non-Compliant';

          setCompliance([
            { framework: 'SOC 2 Type II', score: score, status: status, loading: false },
            { framework: 'ISO 27001', score: Math.min(100, score + 2), status: status, loading: false },
            { framework: 'GDPR / CCPA', score: Math.max(0, score - 5), status: score - 5 > 70 ? status : 'Non-Compliant', loading: false },
            { framework: 'NIST CSF', score: Math.min(100, score + 5), status: 'Compliant', loading: false },
          ]);
        }
      } catch (error) {
        console.error('Error fetching compliance data:', error);
      } finally {
        setLoading(false);
      }
    };


    fetchComplianceData();
  }, []);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-6">
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-emerald-600 bg-clip-text text-transparent mb-6 flex items-center gap-3">
              <ClipboardList className="w-8 h-8 text-teal-500" />
              COMPLIANCE & REPORTS
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {compliance.map((item, index) => (
                <div key={index} className="p-6 rounded-xl border border-white/5 bg-black/40 backdrop-blur-sm shadow-xl flex flex-col gap-4 group hover:border-teal-500/30 transition-colors">
                  {item.loading ? (
                    <div className="flex items-center justify-center h-20">
                      <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start">
                        <span className="text-3xl">
                          {item.status === 'Compliant' ? <CheckCircle2 className="w-8 h-8 text-emerald-500" /> : <AlertCircle className="w-8 h-8 text-yellow-500" />}
                        </span>
                        <span className={`text-2xl font-black ${item.status === 'Compliant' ? 'text-emerald-500' : 'text-yellow-500'}`}>{item.score}%</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{item.framework}</h3>
                        <p className={`text-[10px] uppercase tracking-widest mt-1
                          ${item.status === 'Compliant' ? 'text-emerald-400/80' : 'text-yellow-400/80'}`}>
                          STATUS: {item.status}
                        </p>
                      </div>
                      <div className="mt-2 pt-4 border-t border-white/5 flex gap-2">
                        <button className="flex-1 bg-white/5 hover:bg-teal-500/20 text-white text-[10px] font-bold py-2 rounded transition flex items-center justify-center gap-2 border border-white/5">
                          <FileText className="w-3 h-3" /> View Controls
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Compliance Details */}
            <div className="mt-8 p-6 rounded-xl border border-white/5 bg-black/40 backdrop-blur-sm">
              <h3 className="text-lg font-bold text-white mb-4">Compliance Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-sm text-white">Control Framework Coverage</span>
                  <span className="text-sm text-emerald-500 font-mono">94%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-sm text-white">Last Audit Date</span>
                  <span className="text-sm text-muted-foreground font-mono">2024-03-15</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-sm text-white">Next Audit Due</span>
                  <span className="text-sm text-muted-foreground font-mono">2025-03-15</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
