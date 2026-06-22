import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import type { Idea, Connection, IdeaStatus } from '../../shared/types';
import type { MapNode, MapLink } from '../../shared/types';

interface Props {
  ideas: Idea[];
  connections: Connection[];
  selectedIdeaId: string | null;
  onSelectIdea: (id: string) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
}

const STATUS_COLORS: Record<IdeaStatus, string> = {
  seed: '#52b788',
  growing: '#e9c46a',
  blooming: '#d4a373',
  dormant: '#484f58',
  harvested: '#264653',
};

const STATUS_SIZES: Record<IdeaStatus, number> = {
  seed: 18,
  growing: 24,
  blooming: 30,
  dormant: 14,
  harvested: 16,
};

const CONNECTION_COLORS: Record<string, string> = {
  similarity: 'rgba(82, 183, 136, 0.4)',
  goal: 'rgba(233, 196, 106, 0.4)',
  tool: 'rgba(38, 70, 83, 0.5)',
  origin: 'rgba(212, 163, 115, 0.4)',
  temporal: 'rgba(139, 148, 158, 0.3)',
  interest: 'rgba(168, 218, 220, 0.4)',
  contrast: 'rgba(231, 111, 81, 0.3)',
  inspiration: 'rgba(82, 183, 136, 0.5)',
};

export default function IdeaMap({ ideas, connections, selectedIdeaId, onSelectIdea, onMoveNode }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const simulationRef = useRef<d3.Simulation<MapNode, MapLink> | null>(null);
  const nodesRef = useRef<MapNode[]>([]);
  const linksRef = useRef<MapLink[]>([]);

  // Build graph data
  const { nodes, links } = useMemo(() => {
    const nodeMap = new Map<string, MapNode>();
    const connectionCount = new Map<string, number>();

    for (const conn of connections) {
      connectionCount.set(conn.source_id, (connectionCount.get(conn.source_id) || 0) + 1);
      connectionCount.set(conn.target_id, (connectionCount.get(conn.target_id) || 0) + 1);
    }

    for (const idea of ideas) {
      nodeMap.set(idea.id, {
        id: idea.id,
        content: idea.content,
        status: idea.status,
        type: idea.type,
        tags: idea.tags,
        connectionCount: connectionCount.get(idea.id) || 0,
        x: idea.x,
        y: idea.y,
      });
    }

    const linkData: MapLink[] = connections
      .filter(c => nodeMap.has(c.source_id) && nodeMap.has(c.target_id))
      .map(c => ({
        id: c.id,
        source: c.source_id,
        target: c.target_id,
        type: c.type,
        strength: c.strength,
      }));

    return { nodes: Array.from(nodeMap.values()), links: linkData };
  }, [ideas, connections]);

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // D3 simulation
  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;

    // Defs for glow
    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const g = svg.append('g');

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Initialize positions for nodes without coordinates
    const centerX = width / 2;
    const centerY = height / 2;
    for (const node of nodes) {
      if (node.x === undefined || node.y === undefined) {
        node.x = centerX + (Math.random() - 0.5) * 400;
        node.y = centerY + (Math.random() - 0.5) * 400;
      }
    }

    // Force simulation
    const simulation = d3.forceSimulation<MapNode, MapLink>(nodes)
      .force('link', d3.forceLink<MapNode, MapLink>(links)
        .id(d => d.id)
        .distance(120)
        .strength(d => (d as MapLink).strength * 0.3))
      .force('charge', d3.forceManyBody()
        .strength(-200)
        .distanceMax(400))
      .force('center', d3.forceCenter(centerX, centerY).strength(0.05))
      .force('collision', d3.forceCollide<MapNode>().radius(d => STATUS_SIZES[d.status] + 15))
      .force('x', d3.forceX(centerX).strength(0.02))
      .force('y', d3.forceY(centerY).strength(0.02));

    simulationRef.current = simulation;

    // Draw links
    const linkGroup = g.append('g').attr('class', 'links');
    const linkElements = linkGroup.selectAll('line')
      .data(links)
      .join('line')
      .attr('class', 'map-edge')
      .attr('stroke', d => CONNECTION_COLORS[d.type] || 'rgba(139,148,158,0.2)')
      .attr('stroke-width', d => Math.max(1, d.strength * 3))
      .attr('stroke-dasharray', d => d.type === 'temporal' ? '4,4' : 'none')
      .attr('opacity', 0.6);

    // Draw nodes
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const nodeElements = nodeGroup.selectAll('g')
      .data(nodes)
      .join('g')
      .attr('class', 'map-node')
      .call(d3.drag<any, MapNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }))
      .on('click', (event, d) => {
        event.stopPropagation();
        onSelectIdea(d.id);
      })
      .on('mouseenter', (_, d) => setHoveredNode(d.id))
      .on('mouseleave', () => setHoveredNode(null));

    // Node circles
    nodeElements.append('circle')
      .attr('r', d => STATUS_SIZES[d.status])
      .attr('fill', d => STATUS_COLORS[d.status])
      .attr('opacity', 0.85)
      .attr('stroke', d => d.id === selectedIdeaId ? '#fff' : 'transparent')
      .attr('stroke-width', d => d.id === selectedIdeaId ? 2.5 : 0)
      .attr('filter', d => d.status === 'blooming' ? 'url(#glow)' : null);

    // Inner dot for seed
    nodeElements.filter(d => d.status === 'seed')
      .append('circle')
      .attr('r', 4)
      .attr('fill', '#fff')
      .attr('opacity', 0.6);

    // Type icon (tiny text)
    const typeIcons: Record<string, string> = {
      thought: '💭',
      observation: '👁',
      project: '🔧',
      question: '❓',
      dream: '✨',
      reference: '📎',
    };

    nodeElements.append('text')
      .text(d => typeIcons[d.type] || '')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', d => STATUS_SIZES[d.status] * 0.7)
      .attr('pointer-events', 'none')
      .attr('opacity', 0.9);

    // Labels
    nodeElements.append('text')
      .text(d => {
        const text = d.content;
        return text.length > 30 ? text.slice(0, 27) + '...' : text;
      })
      .attr('text-anchor', 'middle')
      .attr('y', d => STATUS_SIZES[d.status] + 14)
      .attr('font-size', '10px')
      .attr('fill', '#8b949e')
      .attr('pointer-events', 'none')
      .attr('opacity', d => d.id === hoveredNode || d.id === selectedIdeaId ? 1 : 0);

    // Tick
    simulation.on('tick', () => {
      linkElements
        .attr('x1', d => (d.source as MapNode).x!)
        .attr('y1', d => (d.source as MapNode).y!)
        .attr('x2', d => (d.target as MapNode).x!)
        .attr('y2', d => (d.target as MapNode).y!);

      nodeElements.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Click background to deselect
    svg.on('click', () => onSelectIdea(''));

    nodesRef.current = nodes;
    linksRef.current = links;

    return () => {
      simulation.stop();
    };
  }, [nodes, links, dimensions, selectedIdeaId, hoveredNode, onSelectIdea]);

  return (
    <div ref={containerRef} className="w-full h-full relative map-container">
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0"
      />

      {/* Tooltip */}
      {hoveredNode && (() => {
        const node = nodes.find(n => n.id === hoveredNode);
        if (!node) return null;
        const idx = nodes.indexOf(node);
        return (
          <div
            className="tooltip glass rounded-lg p-3 animate-fade-in"
            style={{
              left: (node.x || 0) + 40,
              top: (node.y || 0) - 20,
            }}
          >
            <p className="text-snow text-sm font-medium mb-1">{node.content.slice(0, 80)}</p>
            <div className="flex gap-2 items-center">
              <span className={`text-xs status-${node.status}`}>{node.status}</span>
              <span className="text-ash text-xs">•</span>
              <span className="text-ash text-xs">{node.connectionCount} связей</span>
            </div>
            {node.tags.length > 0 && (
              <div className="flex gap-1 mt-2 flex-wrap">
                {node.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
