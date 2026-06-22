export type IdeaStatus = 'seed' | 'growing' | 'blooming' | 'dormant' | 'harvested';
export type IdeaType = 'thought' | 'observation' | 'project' | 'question' | 'reference' | 'dream';
export type ConnectionType = 'similarity' | 'goal' | 'tool' | 'origin' | 'temporal' | 'interest' | 'contrast' | 'inspiration';
export type EvolutionType = 'created' | 'modified' | 'connected' | 'split' | 'merged' | 'dormant' | 'revived' | 'status_change' | 'note_added';
export type InsightType = 'pattern' | 'connection' | 'experiment' | 'mvp' | 'question' | 'dormancy_warning' | 'resurrection';

export interface Idea {
  id: string;
  content: string;
  processed_summary?: string;
  type: IdeaType;
  status: IdeaStatus;
  tags: string[];
  created_at: string;
  updated_at: string;
  parent_id?: string;
  x?: number;
  y?: number;
}

export interface Connection {
  id: string;
  source_id: string;
  target_id: string;
  type: ConnectionType;
  strength: number;
  description?: string;
  created_at: string;
  source?: Idea;
  target?: Idea;
}

export interface Evolution {
  id: string;
  idea_id: string;
  type: EvolutionType;
  snapshot?: string;
  note?: string;
  timestamp: string;
}

export interface Insight {
  id: string;
  type: InsightType;
  content: string;
  idea_ids: string[];
  created_at: string;
  dismissed: boolean;
}

export interface MapNode extends d3.SimulationNodeDatum {
  id: string;
  content: string;
  status: IdeaStatus;
  type: IdeaType;
  tags: string[];
  connectionCount: number;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface MapLink extends d3.SimulationLinkDatum<MapNode> {
  id: string;
  source: string | MapNode;
  target: string | MapNode;
  type: ConnectionType;
  strength: number;
}

export interface CaptureInput {
  content: string;
  type?: IdeaType;
  parent_id?: string;
}

export interface ProcessResult {
  idea: Idea;
  connections: Connection[];
  insights: Insight[];
  similar_ideas: Idea[];
}

export interface Stats {
  totalIdeas: number;
  activeIdeas: number;
  dormantIdeas: number;
  totalConnections: number;
  totalInsights: number;
  ideasByStatus: Record<IdeaStatus, number>;
  ideasByType: Record<IdeaType, number>;
  topTags: Array<{ tag: string; count: number }>;
}
