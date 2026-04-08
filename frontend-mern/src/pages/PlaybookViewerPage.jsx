import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { PlaybookViewerHeader } from '../components/playbooks/PlaybookViewerHeader';
import { PlaybookSummaryCard } from '../components/playbooks/PlaybookSummaryCard';
import { PlaybookContentRenderer } from '../components/playbooks/PlaybookContentRenderer';
import { PlaybookTocSidebar } from '../components/playbooks/PlaybookTocSidebar';
import { PlaybookActionBar } from '../components/playbooks/PlaybookActionBar';
import { playbookService } from '../services/playbookService';
import { playbooksApi } from '../services/api';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import playbookData from '../data/playbooks.json';

export default function PlaybookViewerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [playbook, setPlaybook] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const fetchPlaybookData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching playbook with ID:', id);
      
      let playbookDataItem = playbookData.find(pb => pb.id === id || pb._id === id);
      console.log('Found in local data:', playbookDataItem);
      
      if (!playbookDataItem && id.includes('-')) {
        playbookDataItem = playbookData.find(pb => 
          pb.name?.toLowerCase().replace(/\s+/g, '-') === id ||
          pb.id?.toLowerCase() === id.toLowerCase()
        );
      }

      if (!playbookDataItem) {
        try {
          const response = await playbooksApi.getById(id);
          if (response.data?.data) {
            playbookDataItem = response.data.data;
          }
        } catch (apiErr) {
          console.log('Using local playbook data, API error:', apiErr.message);
        }
      }

      if (playbookDataItem) {
        const enrichedPlaybook = {
          ...playbookDataItem,
          slug: playbookDataItem.name?.toLowerCase().replace(/\s+/g, '-') || id
        };
        setPlaybook(enrichedPlaybook);
        
        try {
          console.log('Fetching docx content for:', id);
          const contentResponse = await playbookService.getPlaybookContent(id);
          console.log('Content response:', contentResponse);
          
          if (contentResponse?.success && contentResponse?.data?.content) {
            setContent(contentResponse.data.content);
          } else {
            console.log('No content in response, response was:', contentResponse);
          }
        } catch (contentErr) {
          console.error('Error fetching docx content:', contentErr);
        }
      } else {
        setError('Playbook not found - ID: ' + id);
      }
    } catch (err) {
      console.error('Error loading playbook:', err);
      setError('Failed to load playbook: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPlaybookData();
  }, [fetchPlaybookData]);

  const handleRunPlaybook = () => {
    console.log('Running playbook:', playbook?.name);
    alert(`Executing playbook: ${playbook?.name}\n\nThis feature will be implemented in a future update.`);
  };

  const handleDownload = async () => {
    if (!playbook) return;
    
    setIsDownloading(true);
    try {
      await playbookService.downloadPlaybook(id, playbook.name || playbook.slug);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to download playbook');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleOpenOriginal = async () => {
    if (!playbook) return;
    
    setIsDownloading(true);
    try {
      await playbookService.downloadPlaybook(id, playbook.name || playbook.slug);
    } catch (err) {
      console.error('Failed to open original:', err);
      alert('Failed to open original document');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleBack = () => {
    navigate('/playbooks');
  };

  const handleSectionClick = (sectionId) => {
    const element = document.getElementById(sectionId) || 
                   document.querySelector(`[data-section="${sectionId}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
            <div className="max-w-[1600px] mx-auto">
              <div className="animate-pulse space-y-6">
                <div className="h-32 bg-white/10 rounded-2xl"></div>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className="lg:col-span-3 space-y-4">
                    <div className="h-8 bg-white/10 rounded w-1/3"></div>
                    <div className="h-4 bg-white/10 rounded w-full"></div>
                    <div className="h-4 bg-white/10 rounded w-3/4"></div>
                    <div className="h-64 bg-white/10 rounded w-full"></div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-48 bg-white/10 rounded-xl"></div>
                    <div className="h-32 bg-white/10 rounded-xl"></div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
            <div className="max-w-[1600px] mx-auto">
              <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Error Loading Playbook</h2>
                <p className="text-muted-foreground mb-4">{error}</p>
                <button
                  onClick={handleBack}
                  className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
                >
                  Back to Playbooks
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!playbook) {
    return (
      <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
            <div className="max-w-[1600px] mx-auto">
              <div className="p-8 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-center">
                <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Playbook Not Found</h2>
                <p className="text-muted-foreground mb-4">The requested playbook could not be found.</p>
                <button
                  onClick={handleBack}
                  className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
                >
                  Back to Playbooks
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-400 relative">
      <div className="cyber-grid-overlay" />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto space-y-8">
            <PlaybookViewerHeader 
              playbook={playbook} 
              onBack={handleBack} 
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                <div className="cyber-card p-8 min-h-[600px] relative overflow-hidden">
                  <div className="scanline opacity-[0.02]" />
                  <PlaybookContentRenderer 
                    content={content} 
                    isLoading={loading}
                    playbook={playbook}
                  />
                </div>
              </div>

              <div className="space-y-8">
                <div className="cyber-card p-6">
                  <PlaybookTocSidebar 
                    content={content}
                    onSectionClick={handleSectionClick}
                  />
                </div>
                <div className="cyber-card p-6">
                  <PlaybookSummaryCard playbook={playbook} />
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-white/5 pt-8">
              <PlaybookActionBar
                playbook={playbook}
                onRun={handleRunPlaybook}
                onDownload={handleDownload}
                onOpenOriginal={handleOpenOriginal}
                onBack={handleBack}
                isDownloading={isDownloading}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
