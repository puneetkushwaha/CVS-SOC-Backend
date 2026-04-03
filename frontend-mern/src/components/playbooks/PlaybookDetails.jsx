import React, { useState } from 'react';
import { BookOpen, CheckCircle2, AlertTriangle, Shield, Terminal, ArrowLeft, Play, Info } from 'lucide-react';

export const PlaybookDetails = ({ playbook, onBack }) => {
  const [activeTab, setActiveTab] = useState('investigation');

  if (!playbook) return null;

  const renderSection = () => {
    switch (activeTab) {
      case 'investigation':
        return (
          <div className="space-y-4">
            {playbook.investigation_steps?.map((step) => (
              <div key={step.order} className="p-4 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    {step.order}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                      {step.action}
                      {step.automated && <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded italic">AUTOMATED</span>}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'containment':
        return (
          <div className="space-y-4">
            {playbook.containment_steps?.length > 0 ? (
              playbook.containment_steps.map((step) => (
                <div key={step.order} className="p-4 rounded-lg bg-red-500/5 border border-red-500/10 hover:border-red-500/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold">
                      {step.order}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-white mb-2">{step.action}</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-muted-foreground">No specific containment steps defined. Refer to general IR policy.</div>
            )}
          </div>
        );
      case 'prevention':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {playbook.prevention_controls?.map((control, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/10 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-white text-sm">{control.control}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${control.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                      control.priority === 'High' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>{control.priority}</span>
                </div>
                <div className="text-[10px] text-blue-400 uppercase font-mono mb-2">{control.type}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {control.description}
                </p>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-white transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Playbooks
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          <div className="p-8 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 backdrop-blur-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <BookOpen className="w-32 h-32 text-emerald-500" />
            </div>

            <div className="relative z-10">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-emerald-500 text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter">
                  {playbook.category}
                </span>
                <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter border ${playbook.severity === 'CRITICAL' || playbook.severity === 'P1' ? 'border-red-500 text-red-500 bg-red-500/10' :
                    playbook.severity === 'HIGH' || playbook.severity === 'P2' ? 'border-orange-500 text-orange-500 bg-orange-500/10' :
                      'border-emerald-500 text-emerald-500 bg-emerald-500/10'
                  }`}>
                  {playbook.severity} SEVERITY
                </span>
                <span className="border border-white/20 text-muted-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                  {playbook.id}
                </span>
              </div>

              <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
                {playbook.name}
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                {playbook.description}
              </p>
            </div>
          </div>

          <div className="flex border-b border-white/10 gap-8">
            {['investigation', 'containment', 'prevention'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-emerald-400' : 'text-muted-foreground hover:text-white'
                  }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                )}
              </button>
            ))}
          </div>

          <div className="min-h-[400px]">
            {renderSection()}
          </div>
        </div>

        {/* Right Column: Metadata & Actions */}
        <div className="space-y-6">
          <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-xl flex items-center justify-center gap-3 group">
            <Play className="w-5 h-5 group-hover:scale-125 transition-transform" />
            EXECUTE PLAYBOOK
          </button>

          <div className="p-6 rounded-xl bg-white/5 border border-white/10 space-y-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-400" />
              INTELLIGENCE SUMMARY
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">Source Standards</label>
                <div className="text-sm text-white font-mono">{playbook.source} / NIST 800-61</div>
              </div>

              {playbook.mitre_techniques?.length > 0 && (
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">MITRE ATT&CK</label>
                  <div className="flex flex-wrap gap-2">
                    {playbook.mitre_techniques.map((t, i) => (
                      <span key={i} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded font-mono border border-emerald-500/20">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">Last Updated</label>
                <div className="text-sm text-white font-mono">2026-03-23</div>
              </div>

              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">Author</label>
                <div className="text-sm text-white font-mono">SOC Engineering Team</div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-orange-500/5 border border-orange-500/20">
            <h3 className="text-sm font-bold text-orange-400 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4" />
              CRITICAL NOTICE
            </h3>
            <p className="text-xs text-orange-300/80 leading-relaxed italic">
              "This playbook provides a structured response. Always exercise professional judgment and escalate to Tier 3 if anomalous lateral movement is detected."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
