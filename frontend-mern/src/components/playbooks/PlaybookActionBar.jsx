import React, { useState } from 'react';
import { Play, Download, ExternalLink, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';

export const PlaybookActionBar = ({ playbook, onRun, onDownload, onOpenOriginal, onBack, isDownloading }) => {
  const [isReviewed, setIsReviewed] = useState(false);

  const handleMarkReviewed = () => {
    setIsReviewed(true);
  };

  return (
    <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/95 to-transparent pt-8 pb-4 -mt-8 z-50">
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all border border-white/10 text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleMarkReviewed}
              disabled={isReviewed}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                isReviewed
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                  : 'bg-white/5 hover:bg-emerald-500/20 text-gray-300 hover:text-emerald-400 border border-white/10 hover:border-emerald-500/30'
              }`}
            >
              <CheckCircle className={`w-4 h-4 ${isReviewed ? 'fill-current' : ''}`} />
              {isReviewed ? 'Marked as Reviewed' : 'Mark as Reviewed'}
            </button>

            <button
              onClick={onOpenOriginal}
              disabled={isDownloading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-gray-300 hover:text-blue-400 transition-all border border-white/10 hover:border-blue-500/30 text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              Original Document
            </button>

            <button
              onClick={onDownload}
              disabled={isDownloading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-purple-500/20 text-gray-300 hover:text-purple-400 transition-all border border-white/10 hover:border-purple-500/30 text-sm font-medium"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Download
            </button>

            <button
              onClick={onRun}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 text-sm font-bold"
            >
              <Play className="w-4 h-4" />
              Run Playbook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaybookActionBar;
