import React, { useEffect, useRef } from 'react';

const sectionStyles = {
  h1: 'text-2xl font-black text-emerald-400 mt-8 mb-4 pb-2 border-b border-emerald-500/30',
  h2: 'text-xl font-bold text-white mt-6 mb-3 pb-1 border-b border-white/10',
  h3: 'text-lg font-semibold text-emerald-300 mt-5 mb-2',
  h4: 'text-base font-semibold text-gray-200 mt-4 mb-2',
  p: 'text-gray-300 leading-relaxed mb-3',
  li: 'text-gray-300 leading-relaxed ml-4 mb-1',
  ul: 'list-disc list-inside mb-3 space-y-1',
  ol: 'list-decimal list-inside mb-3 space-y-1',
  table: 'w-full mb-4 border-collapse',
  th: 'bg-emerald-900/30 text-emerald-400 text-left py-2 px-3 border border-emerald-500/30 font-semibold text-sm',
  td: 'text-gray-300 py-2 px-3 border border-white/10 text-sm',
  blockquote: 'border-l-4 border-emerald-500 pl-4 my-4 text-gray-400 italic bg-emerald-500/5 py-2',
  strong: 'text-white font-semibold',
  em: 'text-gray-300 italic',
  code: 'bg-black/50 text-emerald-400 px-1 py-0.5 rounded font-mono text-sm',
  pre: 'bg-black/50 text-emerald-400 p-4 rounded-lg overflow-x-auto mb-4 font-mono text-sm'
};

const highlightSections = [
  'objective', 'scope', 'detection', 'triage', 'investigation', 
  'containment', 'eradication', 'recovery', 'escalation', 
  'indicators of compromise', 'response actions', 'notes', 'references',
  'overview', 'summary', 'overview', 'procedures', 'steps'
];

const isHighlightedSection = (text) => {
  const lower = text.toLowerCase();
  return highlightSections.some(section => lower.includes(section));
};

const getSectionType = (text) => {
  const lower = text.toLowerCase();
  if (lower.includes('containment') || lower.includes('immediate')) {
    return 'containment';
  }
  if (lower.includes('investigation') || lower.includes('investigate')) {
    return 'investigation';
  }
  if (lower.includes('detection') || lower.includes('detect')) {
    return 'detection';
  }
  if (lower.includes('remediation') || lower.includes('eradication') || lower.includes('recovery')) {
    return 'remediation';
  }
  if (lower.includes('escalation') || lower.includes('escalate')) {
    return 'escalation';
  }
  if (lower.includes('indicator') || lower.includes('ioc')) {
    return 'ioc';
  }
  return null;
};

const processHtmlContent = (html) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  const processNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent;
    }
    
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const tagName = node.tagName.toLowerCase();
    let content = Array.from(node.childNodes).map(processNode).join('');
    
    switch (tagName) {
      case 'h1':
        const sectionType1 = getSectionType(content);
        if (sectionType1) {
          return `<h1 class="${sectionStyles.h1} section-${sectionType1}" data-section="${sectionType1}">${content}</h1>`;
        }
        return `<h1 class="${sectionStyles.h1}">${content}</h1>`;
      case 'h2':
        const sectionType2 = getSectionType(content);
        if (sectionType2) {
          return `<h2 class="${sectionStyles.h2} section-${sectionType2}" data-section="${sectionType2}">${content}</h2>`;
        }
        return `<h2 class="${sectionStyles.h2}">${content}</h2>`;
      case 'h3':
        return `<h3 class="${sectionStyles.h3}">${content}</h3>`;
      case 'h4':
        return `<h4 class="${sectionStyles.h4}">${content}</h4>`;
      case 'p':
        if (isHighlightedSection(content)) {
          return `<p class="${sectionStyles.p} bg-emerald-500/5 p-3 rounded-lg border-l-2 border-emerald-500">${content}</p>`;
        }
        return `<p class="${sectionStyles.p}">${content}</p>`;
      case 'ul':
        return `<ul class="${sectionStyles.ul}">${content}</ul>`;
      case 'ol':
        return `<ol class="${sectionStyles.ol}">${content}</ol>`;
      case 'li':
        return `<li class="${sectionStyles.li}">${content}</li>`;
      case 'table':
        return `<table class="${sectionStyles.table}"><tbody>${content}</tbody></table>`;
      case 'thead':
        return `<thead>${content}</thead>`;
      case 'tbody':
        return `<tbody>${content}</tbody>`;
      case 'tr':
        return `<tr>${content}</tr>`;
      case 'th':
        return `<th class="${sectionStyles.th}">${content}</th>`;
      case 'td':
        return `<td class="${sectionStyles.td}">${content}</td>`;
      case 'blockquote':
        return `<blockquote class="${sectionStyles.blockquote}">${content}</blockquote>`;
      case 'strong':
        return `<strong class="${sectionStyles.strong}">${content}</strong>`;
      case 'em':
        return `<em class="${sectionStyles.em}">${content}</em>`;
      case 'code':
        return `<code class="${sectionStyles.code}">${content}</code>`;
      case 'pre':
        return `<pre class="${sectionStyles.pre}">${content}</pre>`;
      case 'br':
        return '<br/>';
      case 'a':
        return `<a href="${node.getAttribute('href') || '#'}" class="text-emerald-400 hover:text-emerald-300 underline" target="_blank" rel="noopener noreferrer">${content}</a>`;
      default:
        return content;
    }
  };

  return Array.from(doc.body.childNodes).map(processNode).join('');
};

const generateStructuredContent = (playbook) => {
  if (!playbook) return '';
  
  let html = '';
  
  if (playbook.description) {
    html += `<h2>Description</h2><p class="text-gray-300 leading-relaxed mb-4">${playbook.description}</p>`;
  }
  
  if (playbook.investigation_steps && playbook.investigation_steps.length > 0) {
    html += `<h2 class="text-xl font-bold text-white mt-6 mb-3 pb-1 border-b border-white/10">Investigation Steps</h2>`;
    html += `<ol class="list-decimal list-inside space-y-4">`;
    playbook.investigation_steps.forEach((step, idx) => {
      if (step.action) {
        html += `<li class="mb-4 p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">`;
        html += `<strong class="text-emerald-400 block mb-2">${step.order}. ${step.action}</strong>`;
        html += `<p class="text-gray-300 leading-relaxed">${step.description || ''}</p>`;
        html += `</li>`;
      }
    });
    html += `</ol>`;
  }
  
  if (playbook.containment_steps && playbook.containment_steps.length > 0) {
    html += `<h2 class="text-xl font-bold text-white mt-6 mb-3 pb-1 border-b border-white/10">Containment Actions</h2>`;
    html += `<ol class="list-decimal list-inside space-y-4">`;
    playbook.containment_steps.forEach((step, idx) => {
      if (step.action) {
        html += `<li class="mb-4 p-4 rounded-lg bg-red-500/5 border border-red-500/20">`;
        html += `<strong class="text-red-400 block mb-2">${step.order}. ${step.action}</strong>`;
        html += `<p class="text-gray-300 leading-relaxed">${step.description || ''}</p>`;
        html += `</li>`;
      }
    });
    html += `</ol>`;
  }
  
  if (playbook.remediation_steps && playbook.remediation_steps.length > 0) {
    html += `<h2 class="text-xl font-bold text-white mt-6 mb-3 pb-1 border-b border-white/10">Remediation Steps</h2>`;
    html += `<ol class="list-decimal list-inside space-y-4">`;
    playbook.remediation_steps.forEach((step, idx) => {
      if (step.action) {
        html += `<li class="mb-4 p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">`;
        html += `<strong class="text-blue-400 block mb-2">${step.order}. ${step.action}</strong>`;
        html += `<p class="text-gray-300 leading-relaxed">${step.description || ''}</p>`;
        html += `</li>`;
      }
    });
    html += `</ol>`;
  }
  
  if (playbook.prevention_controls && playbook.prevention_controls.length > 0) {
    html += `<h2 class="text-xl font-bold text-white mt-6 mb-3 pb-1 border-b border-white/10">Prevention Controls</h2>`;
    html += `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
    playbook.prevention_controls.forEach((control, idx) => {
      if (control.control) {
        const priorityClass = control.priority === 'Critical' ? 'bg-red-500/20 text-red-400' : 
                            control.priority === 'High' ? 'bg-orange-500/20 text-orange-400' : 
                            'bg-blue-500/20 text-blue-400';
        html += `<div class="p-4 rounded-lg bg-white/5 border border-white/10">`;
        html += `<div class="flex justify-between items-start mb-2">`;
        html += `<strong class="text-white">${control.control}</strong>`;
        if (control.priority) {
          html += `<span class="text-[10px] px-2 py-0.5 rounded ${priorityClass}">${control.priority}</span>`;
        }
        html += `</div>`;
        if (control.type) {
          html += `<div class="text-[10px] text-blue-400 uppercase font-mono mb-2">${control.type}</div>`;
        }
        if (control.description) {
          html += `<p class="text-xs text-gray-400 leading-relaxed">${control.description}</p>`;
        }
        html += `</div>`;
      }
    });
    html += `</div>`;
  }
  
  return html;
};

export const PlaybookContentRenderer = ({ content, isLoading, playbook }) => {
  const contentRef = useRef(null);

  useEffect(() => {
    if (contentRef.current) {
      const links = contentRef.current.querySelectorAll('a');
      links.forEach(link => {
        link.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      });
    }
  }, [content]);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-white/10 rounded w-1/3"></div>
        <div className="h-4 bg-white/10 rounded w-full"></div>
        <div className="h-4 bg-white/10 rounded w-3/4"></div>
        <div className="h-4 bg-white/10 rounded w-5/6"></div>
        <div className="h-32 bg-white/10 rounded w-full mt-6"></div>
        <div className="h-4 bg-white/10 rounded w-2/3"></div>
        <div className="h-4 bg-white/10 rounded w-full"></div>
      </div>
    );
  }

  let displayContent = content;
  
  if (!displayContent && playbook) {
    displayContent = generateStructuredContent(playbook);
  }

  if (!displayContent) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No content available for this playbook.</p>
      </div>
    );
  }

  const processedContent = processHtmlContent(displayContent);

  return (
    <div 
      ref={contentRef}
      className="playbook-content prose prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: processedContent }}
      style={{
        '--tw-prose-body': '#d4d4d8',
        '--tw-prose-headings': '#34d399',
        '--tw-prose-links': '#34d399',
        '--tw-prose-bold': '#ffffff',
        '--tw-prose-code': '#34d399',
        '--tw-prose-pre-bg': '#0a0a0a'
      }}
    />
  );
};

export default PlaybookContentRenderer;
