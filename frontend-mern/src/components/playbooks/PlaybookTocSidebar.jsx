import React, { useState, useEffect } from 'react';
import { List, ChevronRight } from 'lucide-react';

export const PlaybookTocSidebar = ({ content, onSectionClick }) => {
  const [headings, setHeadings] = useState([]);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    if (!content) {
      setHeadings([]);
      return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const headingElements = doc.querySelectorAll('h1, h2, h3');

    const extractedHeadings = [];
    headingElements.forEach((heading, index) => {
      const text = heading.textContent.trim();
      const level = parseInt(heading.tagName.charAt(1));
      
      if (text && text.length > 2) {
        const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        extractedHeadings.push({
          id: slug || `section-${index}`,
          text,
          level
        });
      }
    });

    setHeadings(extractedHeadings);
  }, [content]);

  const handleClick = (heading) => {
    setActiveSection(heading.id);
    if (onSectionClick) {
      onSectionClick(heading.id);
    }
  };

  if (headings.length === 0) {
    return null;
  }

  const getIndent = (level) => {
    switch (level) {
      case 1: return 'pl-0';
      case 2: return 'pl-3';
      case 3: return 'pl-6';
      default: return 'pl-0';
    }
  };

  const getIcon = (level) => {
    switch (level) {
      case 1:
        return <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>;
      case 2:
        return <div className="w-1 h-1 rounded-full bg-emerald-400/70"></div>;
      case 3:
        return <div className="w-0.5 h-0.5 rounded-full bg-emerald-300/50"></div>;
      default:
        return <div className="w-1 h-1 rounded-full bg-emerald-500"></div>;
    }
  };

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 sticky top-4">
      <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
        <List className="w-4 h-4" />
        Contents
      </h3>
      
      <nav className="space-y-1 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {headings.map((heading, index) => (
          <button
            key={`${heading.id}-${index}`}
            onClick={() => handleClick(heading)}
            className={`w-full text-left text-sm py-1.5 px-2 rounded transition-all flex items-center gap-2 group ${
              activeSection === heading.id
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            } ${getIndent(heading.level)}`}
          >
            {getIcon(heading.level)}
            <span className="truncate">{heading.text}</span>
            <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity ml-auto" />
          </button>
        ))}
      </nav>

      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="text-xs text-muted-foreground">
          {headings.length} sections
        </div>
      </div>
    </div>
  );
};

export default PlaybookTocSidebar;
