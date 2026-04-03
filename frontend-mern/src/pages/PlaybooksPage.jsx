import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { BookOpen, Search, Filter, Shield, AlertCircle, Terminal, Play, Eye, RefreshCw } from 'lucide-react';
import { playbooksApi } from '../services/api';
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
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent flex items-center gap-4">
                  <Terminal className="w-10 h-10 text-emerald-500" />
                  PLAYBOOK ENGINE
                </h1>
                <p className="text-muted-foreground text-sm mt-2 ml-1">Advanced incident response protocols and automated mitigation workflows.</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-emerald-400 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search playbooks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm w-64 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                  />
                </div>
                <button
                  onClick={fetchPlaybooks}
                  className="bg-white/5 hover:bg-white/10 text-white p-2.5 rounded-lg transition border border-white/10"
                  title="Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-6 rounded-lg transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2 group">
                  <span className="text-xl leading-none group-hover:rotate-90 transition-transform">+</span> NEW PLAYBOOK
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-8">
              {finalCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${activeCategory === cat
                      ? 'bg-emerald-500 text-black border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                      : 'bg-white/5 text-muted-foreground border-white/10 hover:border-emerald-500/30'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm animate-pulse">
                    <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
                    <div className="h-6 w-3/4 bg-white/10 rounded mb-2"></div>
                    <div className="h-4 w-1/2 bg-white/10 rounded"></div>
                  </div>
                ))}
              </div>
            ) : filteredPlaybooks.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground text-lg">No playbooks found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filteredPlaybooks.map((pb) => (
                  <div
                    key={pb.id}
                    className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm shadow-xl hover:bg-emerald-500/[0.02] group hover:border-emerald-500/40 transition-all duration-300 flex flex-col h-full relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-all duration-500">
                      <Shield className="w-24 h-24 text-emerald-500" />
                    </div>

                    <div className="flex justify-between items-start mb-6 relative z-10">
                      <span className="text-[10px] font-mono text-emerald-500/70 tracking-widest bg-emerald-500/05 px-2 py-0.5 rounded border border-emerald-500/10">
                        {pb.id || pb._id}
                      </span>
                      <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-tighter ${pb.severity === 'CRITICAL' || pb.severity === 'P1' ? 'bg-red-500/20 text-red-500' :
                          pb.severity === 'HIGH' || pb.severity === 'P2' ? 'bg-orange-500/20 text-orange-500' :
                            'bg-emerald-500/20 text-emerald-400'
                        }`}>
                        {pb.severity || 'MEDIUM'}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors relative z-10">
                      {pb.name}
                    </h3>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-4 font-semibold italic">{pb.category || 'General'}</div>
                    <p className="text-sm text-muted-foreground/80 mb-8 line-clamp-3 leading-relaxed flex-grow relative z-10">
                      {pb.description || "Sophisticated protocol for immediate triage and resolution."}
                    </p>

                    <div className="flex gap-3 mt-auto relative z-10">
                      <button
                        onClick={() => navigate(`/playbooks/${pb.id || pb._id}/view`)}
                        className="flex-1 bg-white/5 hover:bg-emerald-500/20 text-white text-[11px] font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-white/5 hover:border-emerald-500/30"
                      >
                        <Eye className="w-4 h-4" /> View Details
                      </button>
                      <button
                        onClick={() => navigate(`/playbooks/${pb.id || pb._id}/view`)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/20"
                        title="View / Execute Playbook"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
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
