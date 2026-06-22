import { useState, useEffect, useCallback } from 'react';
import type { Idea, Connection, Evolution, Insight, IdeaStatus, IdeaType, ConnectionType, CaptureInput, Stats } from '../shared/types';

const API = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${url}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await fetchJson<Idea[]>('/ideas');
    setIdeas(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addIdea = useCallback(async (input: CaptureInput) => {
    const idea = await fetchJson<Idea>('/ideas', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setIdeas(prev => [idea, ...prev]);
    return idea;
  }, []);

  const updateIdea = useCallback(async (id: string, updates: Partial<Idea>) => {
    const updated = await fetchJson<Idea>(`/ideas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    setIdeas(prev => prev.map(i => i.id === id ? updated : i));
    return updated;
  }, []);

  const removeIdea = useCallback(async (id: string) => {
    await fetchJson(`/ideas/${id}`, { method: 'DELETE' });
    setIdeas(prev => prev.filter(i => i.id !== id));
  }, []);

  return { ideas, loading, refresh, addIdea, updateIdea, removeIdea };
}

export function useConnections() {
  const [connections, setConnections] = useState<Connection[]>([]);

  const refresh = useCallback(async () => {
    const data = await fetchJson<Connection[]>('/connections');
    setConnections(data);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addConnection = useCallback(async (data: { source_id: string; target_id: string; type: ConnectionType; strength?: number; description?: string }) => {
    const conn = await fetchJson<Connection>('/connections', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setConnections(prev => [...prev, conn]);
    return conn;
  }, []);

  const removeConnection = useCallback(async (id: string) => {
    await fetchJson(`/connections/${id}`, { method: 'DELETE' });
    setConnections(prev => prev.filter(c => c.id !== id));
  }, []);

  return { connections, refresh, addConnection, removeConnection };
}

export function useIdeaDetail(id: string | null) {
  const [detail, setDetail] = useState<(Idea & { connections: Connection[]; evolutions: Evolution[] }) | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) { setDetail(null); return; }
    setLoading(true);
    fetchJson<Idea & { connections: Connection[]; evolutions: Evolution[] }>(`/ideas/${id}`)
      .then(data => { setDetail(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  return { detail, loading };
}

export function useInsights() {
  const [insights, setInsights] = useState<Insight[]>([]);

  const refresh = useCallback(async () => {
    const data = await fetchJson<Insight[]>('/insights');
    setInsights(data);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const dismiss = useCallback(async (id: string) => {
    await fetchJson(`/insights/${id}/dismiss`, { method: 'PUT' });
    setInsights(prev => prev.filter(i => i.id !== id));
  }, []);

  return { insights, refresh, dismiss };
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetchJson<Stats>('/stats').then(setStats).catch(() => {});
  }, []);

  return stats;
}
