import { useState, useEffect } from 'react';
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { 
  ShieldAlert, Plus, CheckCircle2, ChevronRight, 
  User, AlertCircle, RefreshCw, Terminal, 
  Activity, Zap, Filter
} from 'lucide-react';
import { cn } from '../utils/utils';
import { incidentsApi } from '../services/api';
import { IncidentDetailModal } from '../components/dashboard/IncidentDetailModal';
import { Button as UIButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedIncident, setSelectedIncident] = useState(null);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await incidentsApi.getAll(params);
      setIncidents(response.data?.data || []);
    } catch (err) {
      console.error('Error fetching incidents:', err);
      setError(err.response?.data?.error || 'Failed to load incidents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [filter]);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-white relative">
      <div className="cyber-grid-overlay" />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-8">
            
            {/* Elite Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
               <div>
                  <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]">
                       <ShieldAlert className="w-8 h-8 text-primary" />
                    </div>
                    Incident_Management
                  </h1>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.4em] mt-3 opacity-60">
                     Active Case Repository // High-Confidence Signals
                  </p>
               </div>
               
               <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 focus-within:border-primary/50 transition-all">
                     <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                     <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-transparent text-[10px] font-black uppercase tracking-widest text-white/80 focus:outline-none cursor-pointer appearance-none pr-4"
                     >
                        <option value="all" className="bg-[#0A0F1E]">ALL_STATUS</option>
                        <option value="NEW" className="bg-[#0A0F1E]">NEW_SIG</option>
                        <option value="INVESTIGATING" className="bg-[#0A0F1E]">ANALYZING</option>
                        <option value="CONTAINED" className="bg-[#0A0F1E]">MITIGATED</option>
                        <option value="CLOSED" className="bg-[#0A0F1E]">ARCHIVED</option>
                     </select>
                  </div>
                  
                  <UIButton 
                    onClick={fetchIncidents}
                    variant="ghost" 
                    className="h-10 w-10 p-0 rounded-lg border border-white/10 hover:border-primary/30"
                  >
                    <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                  </UIButton>

                  <UIButton className="h-10 px-6 bg-primary hover:bg-primary/90 text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-lg shadow-[0_0_20px_rgba(var(--primary-rgb),0.4)] transition-all flex items-center gap-2">
                    <Plus className="w-4 h-4 text-black" /> New_Case
                  </UIButton>
               </div>
            </div>
            
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-[11px] font-bold text-red-500 uppercase tracking-widest">{error}</p>
              </div>
            )}

            {/* Incident Stream Card */}
            <div className="cyber-card overflow-hidden">
              <div className="scanline opacity-[0.03]" />
              
              {loading ? (
                <div className="p-20 text-center flex flex-col items-center gap-4">
                  <RefreshCw className="w-10 h-10 animate-spin text-primary/40" />
                  <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Indexing Secure Vault...</p>
                </div>
              ) : incidents.length === 0 ? (
                <div className="p-20 text-center flex flex-col items-center gap-4">
                  <div className="p-4 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                     <CheckCircle2 className="w-10 h-10 text-emerald-500/40" />
                  </div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Perimeter Clear: 0 Active Signals</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white/2 text-[9px] font-black uppercase tracking-[0.2em] text-primary/40 italic border-b border-white/5">
                    <tr>
                      <th className="px-8 py-5">UID</th>
                      <th className="px-6 py-5">Case_Identity</th>
                      <th className="px-6 py-5 text-center">Impact_Lvl</th>
                      <th className="px-6 py-5 text-center">Lifecycle_Ph</th>
                      <th className="px-6 py-5">Operative</th>
                      <th className="px-6 py-5">Temporal_Sig</th>
                      <th className="px-6 py-5 text-right pr-12">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.02]">
                    {incidents.map((inc, index) => (
                      <tr 
                        key={inc.id || index} 
                        className="group hover:bg-white/[0.03] transition-all cursor-pointer relative"
                        onClick={() => setSelectedIncident(inc)}
                      >
                        <td className="px-8 py-5 relative">
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <span className="font-mono text-[10px] font-black text-primary/60 group-hover:text-primary transition-colors tabular-nums">
                             {inc.id || (inc._id ? inc._id.slice(-8) : '---')}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                           <div className="space-y-0.5">
                              <div className="text-[11px] font-black text-white/90 group-hover:text-primary transition-colors uppercase tracking-tight italic">{inc.title}</div>
                              <div className="text-[8px] font-mono text-muted-foreground truncate max-w-[250px] opacity-40">{inc.description?.slice(0, 50)}...</div>
                           </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <Badge className={cn("text-[9px] font-black border-none rounded px-2 tracking-tighter", 
                            inc.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 
                            inc.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' :
                            'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                          )}>
                            {inc.severity || 'LOW'}
                          </Badge>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center justify-center gap-2.5">
                            <div className={cn("w-1.5 h-1.5 rounded-full", 
                              inc.status === 'NEW' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' :
                              inc.status === 'INVESTIGATING' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse' :
                              'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                            )}></div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-white/70 italic opacity-80">{inc.status || 'NEW'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                             <div className="w-6 h-6 rounded border border-white/10 flex items-center justify-center bg-white/5">
                                <User className="w-3 h-3 text-muted-foreground/60" />
                             </div>
                             <span className="text-[10px] font-black text-white/60 tracking-tight uppercase">
                               {inc.assigned_to || '---'}
                             </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-[9px] font-mono tabular-nums text-muted-foreground/60">
                           {new Date(inc.createdAt).toLocaleString([], { hour12: false, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-6 py-5 text-right pr-12">
                           <span className="text-[9px] font-black text-primary/40 group-hover:text-primary transition-all px-3 py-1.5 rounded border border-white/5 bg-white/2">
                              OPEN_FILE
                           </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <IncidentDetailModal 
              isOpen={!!selectedIncident}
              onClose={() => setSelectedIncident(null)}
              incident={selectedIncident}
              onUpdate={() => {
                fetchIncidents();
                setSelectedIncident(null);
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

