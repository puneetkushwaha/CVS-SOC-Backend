import React from 'react';
import { ArrowLeft, Shield, FileText, Clock, CheckCircle } from 'lucide-react';

export const PlaybookViewerHeader = ({ playbook, onBack }) => {
  const getSeverityClass = (severity) => {
    const sev = severity?.toUpperCase();
    if (sev === 'CRITICAL' || sev === 'P1') {
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    }
    if (sev === 'HIGH' || sev === 'P2') {
      return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    }
    if (sev === 'MEDIUM' || sev === 'P3') {
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    }
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/50 via-emerald-900/30 to-black border border-emerald-500/20 p-6 mb-6">
      <div className="absolute top-0 right-0 p-6 opacity-10">
        <Shield className="w-32 h-32 text-emerald-500" />
      </div>

      <div className="relative z-10">
        <button 
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-muted-foreground hover:text-white transition-colors group text-sm"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Playbooks
        </button>

        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-2">
            <FileText className="w-3 h-3" />
            {playbook.id || playbook._id || 'IR-PB-XXX'}
          </span>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border ${getSeverityClass(playbook.severity)}`}>
            {playbook.severity || 'MEDIUM'} SEVERITY
          </span>
          <span className="bg-blue-500/10 text-blue-400 text-[10px] font-mono px-3 py-1 rounded-full border border-blue-500/20 flex items-center gap-2">
            <CheckCircle className="w-3 h-3" />
            APPROVED
          </span>
        </div>

        <h1 className="text-3xl font-black text-white mb-2 tracking-tight flex items-center gap-3">
          {playbook.name}
          <span className="text-lg font-semibold text-muted-foreground font-normal">
            Playbook
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {playbook.category || 'General'}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Last Updated: {playbook.last_updated || '2026-03-23'}
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent"></div>
    </div>
  );
};

export default PlaybookViewerHeader;
