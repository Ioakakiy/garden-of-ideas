import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useIdeas, useConnections, useIdeaDetail, useInsights, useStats } from './hooks/useApi';
import IdeaMap from './components/Map/IdeaMap';
import QuickCapture from './components/Capture/QuickCapture';
import IdeaDetail from './components/IdeaPanel/IdeaDetail';
import InsightCards from './components/Insights/InsightCards';
import Sidebar from './components/Sidebar/Sidebar';

export default function App() {
  const { ideas, loading, addIdea, updateIdea, removeIdea, refresh: refreshIdeas } = useIdeas();
  const { connections, refresh: refreshConnections } = useConnections();
  const { insights, dismiss: dismissInsight } = useInsights();
  const stats = useStats();

  const [captureOpen, setCaptureOpen] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { detail: selectedDetail } = useIdeaDetail(selectedIdeaId);

  // Keyboard shortcut: Space to open capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !captureOpen && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setCaptureOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [captureOpen]);

  // Filter ideas
  const filteredIdeas = useMemo(() => {
    let result = ideas;
    if (filterStatus) result = result.filter(i => i.status === filterStatus);
    if (filterType) result = result.filter(i => i.type === filterType);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i =>
        i.content.toLowerCase().includes(q) ||
        i.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [ideas, filterStatus, filterType, searchQuery]);

  // Filter connections to match filtered ideas
  const filteredConnections = useMemo(() => {
    const ideaIds = new Set(filteredIdeas.map(i => i.id));
    return connections.filter(c => ideaIds.has(c.source_id) && ideaIds.has(c.target_id));
  }, [connections, filteredIdeas]);

  const handleCapture = useCallback(async (data: { content: string; type?: any; parent_id?: string }) => {
    await addIdea(data);
    await refreshConnections();
  }, [addIdea, refreshConnections]);

  const handleSelectIdea = useCallback((id: string) => {
    setSelectedIdeaId(id || null);
  }, []);

  const handleUpdateIdea = useCallback(async (id: string, updates: any) => {
    await updateIdea(id, updates);
    await refreshConnections();
  }, [updateIdea, refreshConnections]);

  const handleDeleteIdea = useCallback(async (id: string) => {
    await removeIdea(id);
    setSelectedIdeaId(null);
    await refreshConnections();
  }, [removeIdea, refreshConnections]);

  const handleMoveNode = useCallback((id: string, x: number, y: number) => {
    // Positions are managed by D3, we just save them
    updateIdea(id, { x, y } as any).catch(() => {});
  }, [updateIdea]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-night">
        <div className="text-center animate-pulse-soft">
          <span className="text-4xl block mb-4">🌱</span>
          <p className="text-ash text-sm">Растворяем семена...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-night relative overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        stats={stats}
        filterStatus={filterStatus}
        filterType={filterType}
        onFilterStatus={setFilterStatus}
        onFilterType={setFilterType}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* Main map area */}
      <div className="absolute inset-0 ml-64">
        <IdeaMap
          ideas={filteredIdeas}
          connections={filteredConnections}
          selectedIdeaId={selectedIdeaId}
          onSelectIdea={handleSelectIdea}
          onMoveNode={handleMoveNode}
        />

        {/* Floating capture button */}
        <button
          onClick={() => setCaptureOpen(true)}
          className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-sprout hover:bg-bloom/80 text-night shadow-lg shadow-sprout/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          title="Посадить идею (Space)"
        >
          <span className="text-2xl font-light">+</span>
        </button>

        {/* Idea count */}
        {filteredIdeas.length !== ideas.length && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 glass rounded-full px-4 py-1.5 text-xs text-ash">
            Показано {filteredIdeas.length} из {ideas.length} идей
          </div>
        )}
      </div>

      {/* Quick Capture Modal */}
      <QuickCapture
        isOpen={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onSubmit={handleCapture}
      />

      {/* Idea Detail Panel */}
      {selectedDetail && (
        <IdeaDetail
          idea={selectedDetail}
          allIdeas={ideas}
          onClose={() => setSelectedIdeaId(null)}
          onUpdate={handleUpdateIdea}
          onDelete={handleDeleteIdea}
          onSelectIdea={handleSelectIdea}
        />
      )}

      {/* Insight Cards */}
      <InsightCards
        insights={insights}
        onDismiss={dismissInsight}
        onSelectIdea={handleSelectIdea}
      />
    </div>
  );
}
