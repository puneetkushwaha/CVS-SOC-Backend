import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { BookOpen, Search, Filter, Shield, AlertCircle, Terminal, Play, Eye, RefreshCw } from 'lucide-react';
import { playbooksApi } from '../services/api';
import { Button } from '../components/ui/Button';
import { Plus } from 'lucide-react';
import { cn } from '../utils/utils';
import playbookData from '../data/playbooks.json';

const defaultCategories = ['All', 'Malware', 'Network', 'Identity', 'Web App', 'Social Engineering'];

export default function PlaybooksPage() {
  const navigate = useNavigate();
  const [playbooks, setPlaybooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const fetchPlaybooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await playbooksApi.getAll();

      if (response.data?.data && response.data.data.length > 0) {
        setPlaybooks(response.data.data);
      } else {
        setPlaybooks(playbookData || []);
      }
    } catch (err) {
      console.error('Error fetching playbooks:', err);
      setPlaybooks(playbookData || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaybooks();
  }, []);

  const categories = [...new Set(playbooks.map(pb => pb.category).filter(Boolean)), 'All'].sort();
  const finalCategories = categories.length > 1 ? categories : defaultCategories;

  const filteredPlaybooks = playbooks.filter(pb => {
    const matchesSearch = (pb.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pb.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || pb.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400 relative">
      <div className="cyber-grid-overlay" />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-4xl font-black italic tracking-tighter text-white flex items-center gap-4 uppercase">
                  <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/20">
                    <Terminal className="w-10 h-10 text-emerald-500" />
                  </div>
                  Playbook_Engine
                </h1>
                <p className="text-muted-foreground text-[10px] font-mono uppercase tracking-[0.4em] mt-3 opacity-60">
                  Automated Response Protocols // Neural Remediation
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-emerald-400 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search protocols..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-[10px] font-mono uppercase w-64 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                  />
                </div>
                <Button
                  onClick={fetchPlaybooks}
                  variant="ghost"
                  className="h-10 w-10 p-0 rounded-lg border border-white/10 hover:border-emerald-500/30"
                >
                  <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                </Button>
                <Button className="h-10 px-6 bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-lg shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center gap-2">
                  <Plus className="w-4 h-4 text-black" /> New_Protocol
                </Button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-[11px] font-bold text-red-500 uppercase tracking-widest">{error}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-8">
              {finalCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn("px-4 py-1.5 rounded text-[9px] font-black uppercase tracking-[0.2em] transition-all border", 
                    activeCategory === cat
                      ? 'bg-emerald-500 text-black border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                      : 'bg-white/5 text-muted-foreground border-white/10 hover:border-emerald-500/30 hover:text-white'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-64 rounded-2xl border border-white/5 bg-white/[0.02] animate-pulse" />
                ))}
              </div>
            ) : filteredPlaybooks.length === 0 ? (
              <div className="py-20 text-center space-y-4 opacity-50">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="text-[10px] font-mono uppercase tracking-widest">No matching protocols detected.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filteredPlaybooks.map((pb) => (
                  <div
                    key={pb.id || pb._id}
                    className="cyber-card p-6 flex flex-col h-full relative group hover:border-emerald-500/40 transition-all duration-500"
                    onClick={() => navigate(`/playbooks/${pb.id || pb._id}`)}
                  >
                    <div className="scanline opacity-[0.03]" />
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-all duration-700 group-hover:scale-150">
                      <Shield className="w-24 h-24 text-emerald-500" />
                    </div>

                    <div className="flex justify-between items-start mb-6 relative z-10">
                      <span className="text-[9px] font-mono text-emerald-500/70 tracking-[0.2em] border border-emerald-500/20 px-2 py-0.5 rounded bg-emerald-500/5">
                        {pb.id || (pb._id ? pb._id.slice(-6) : '---')}
                      </span>
                      <span className={cn("text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-tighter italic shadow-sm", 
                        pb.severity === 'CRITICAL' || pb.severity === 'P1' ? 'bg-red-500/20 text-red-500' :
                        pb.severity === 'HIGH' || pb.severity === 'P2' ? 'bg-orange-500/20 text-orange-500' :
                        'bg-emerald-500/20 text-emerald-400'
                      )}>
                        {pb.severity || 'MEDIUM'}
                      </span>
                    </div>

                    <h3 className="text-xl font-black italic text-white/90 group-hover:text-emerald-400 transition-colors uppercase tracking-tight mb-2 relative z-10">
                      {pb.name}
                    </h3>
                    <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-4 opacity-50 relative z-10">
                       // CLASS: {pb.category || 'GENERAL'}
                    </div>
                    <p className="text-xs text-muted-foreground/80 mb-8 line-clamp-3 leading-relaxed flex-grow relative z-10 italic">
                      {pb.description}
                    </p>

                    <div className="flex gap-3 mt-auto relative z-10">
                       <Button className="flex-1 h-10 bg-white/5 hover:bg-emerald-500/10 text-[9px] font-black uppercase tracking-[0.2em] border border-white/5 hover:border-emerald-500/30 transition-all">
                          OPEN_PROTOCOL
                       </Button>
                       <Button className="w-10 h-10 p-0 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-black border border-emerald-500/20 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                          <Play className="w-4 h-4 fill-current" />
                       </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
