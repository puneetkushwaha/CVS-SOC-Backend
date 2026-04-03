import React from 'react';
import { Target, AlertTriangle, Lightbulb, Tag } from 'lucide-react';

export const PlaybookSummaryCard = ({ playbook }) => {
  const defaultTags = {
    'brute-force': ['credential-stuffing', 'login-abuse', 'auth-anomaly'],
    'dns-tunneling': ['data-exfiltration', 'c2-channel', 'dns-abuse'],
    'phishing': ['social-engineering', 'credential-theft', 'malware-delivery'],
    'malware': ['ransomware', 'trojan', 'spyware'],
    'ddos': ['volumetric', 'amplification', 'botnet'],
    'data-exfiltration': ['data-theft', 'unauthorized-transfer', 'dlp-violation'],
    'insider-threat': ['privilege-abuse', 'data-misuse', 'internal-threat'],
    'command-injection': ['rce', 'os-command', 'web-attack'],
    'sql-injection': ['web-attack', 'data-breach', 'database-attack'],
    'xss': ['cross-site-scripting', 'web-attack', 'session-hijack'],
    'port-scan': ['reconnaissance', 'network-scanning', 'enumeration'],
    'privilege-escalation': ['vertical-privilege', 'permission-escalation', 'root-access'],
    'ransomware': ['encryption', 'data-hostage', 'crypto-locking'],
    'unauthorized-access': ['access-violation', 'permission-bypass', 'intrusion']
  };

  const slug = playbook.slug || playbook.name?.toLowerCase().replace(/\s+/g, '-') || '';
  const tags = playbook.tags?.length > 0 
    ? playbook.tags 
    : defaultTags[slug] || ['incident-response', 'soc-playbook'];

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-5">
      <h3 className="text-sm font-bold text-white flex items-center gap-2">
        <Target className="w-4 h-4 text-emerald-400" />
        INTELLIGENCE SUMMARY
      </h3>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1 flex items-center gap-1">
            <Lightbulb className="w-3 h-3" />
            Purpose
          </label>
          <p className="text-sm text-gray-300 leading-relaxed">
            {playbook.description || 'Incident response playbook for handling and mitigating security incidents.'}
          </p>
        </div>

        <div>
          <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            When to Use
          </label>
          <p className="text-sm text-gray-300 leading-relaxed">
            Execute this playbook when {playbook.name?.toLowerCase() || 'this threat type'} is detected or suspected in the environment.
          </p>
        </div>

        <div>
          <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-2 flex items-center gap-1">
            <Tag className="w-3 h-3" />
            Tags
          </label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded font-mono border border-emerald-500/20"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {playbook.mitre_techniques?.length > 0 && (
          <div>
            <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-2">
              MITRE ATT&CK
            </label>
            <div className="flex flex-wrap gap-2">
              {playbook.mitre_techniques.map((technique, idx) => (
                <a
                  key={idx}
                  href={technique.startsWith('http') ? technique : `https://attack.mitre.org/${technique}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] bg-red-500/10 text-red-400 px-2 py-1 rounded font-mono border border-red-500/20 hover:bg-red-500/20 transition-colors"
                >
                  {technique.split('/').pop()}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-white/5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
                Author
              </label>
              <div className="text-sm text-white font-mono">SOC Team</div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
                Version
              </label>
              <div className="text-sm text-white font-mono">1.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaybookSummaryCard;
