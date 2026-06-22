import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getAllIdeas, getIdea, createIdea, updateIdea, deleteIdea,
  getAllConnections, getConnectionsForIdea, createConnection, deleteConnection,
  getEvolutions, getAllInsights, dismissInsight, getStats,
} from './db.js';
import { analyzeIdea, generateInsights } from './services/ai.js';
import { initBot } from './services/telegram.js';
import { nanoid } from 'nanoid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve static files in production
app.use(express.static(path.join(__dirname, '..', 'dist')));

// ---- Ideas ----

app.get('/api/ideas', (req, res) => {
  const ideas = getAllIdeas();
  res.json(ideas);
});

app.get('/api/ideas/:id', (req, res) => {
  const idea = getIdea(req.params.id);
  if (!idea) return res.status(404).json({ error: 'Not found' });

  const connections = getConnectionsForIdea(req.params.id);
  const evolutions = getEvolutions(req.params.id);

  res.json({ ...idea, connections, evolutions });
});

app.post('/api/ideas', async (req, res) => {
  const { content, type, parent_id } = req.body;
  if (!content) return res.status(400).json({ error: 'content required' });

  const idea = createIdea({ content, type, parent_id });

  // Run AI analysis in background
  const allIdeas = getAllIdeas();
  analyzeIdea(content, allIdeas.filter(i => i.id !== idea.id)).then(analysis => {
    updateIdea(idea.id, {
      processed_summary: analysis.summary,
      tags: analysis.tags.length > 0 ? analysis.tags : idea.tags,
    });

    for (const conn of analysis.connections) {
      createConnection({
        source_id: idea.id,
        target_id: conn.target_id,
        type: conn.type,
        strength: conn.strength,
        description: conn.description,
      });
    }
  }).catch(err => console.error('Background analysis failed:', err));

  res.json(idea);
});

app.put('/api/ideas/:id', (req, res) => {
  const updated = updateIdea(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

app.delete('/api/ideas/:id', (req, res) => {
  const deleted = deleteIdea(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// ---- Connections ----

app.get('/api/connections', (req, res) => {
  res.json(getAllConnections());
});

app.post('/api/connections', (req, res) => {
  const { source_id, target_id, type, strength, description } = req.body;
  if (!source_id || !target_id) return res.status(400).json({ error: 'source_id and target_id required' });
  const conn = createConnection({ source_id, target_id, type, strength, description });
  res.json(conn);
});

app.delete('/api/connections/:id', (req, res) => {
  const deleted = deleteConnection(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// ---- Insights ----

app.get('/api/insights', (_req, res) => {
  res.json(getAllInsights());
});

app.put('/api/insights/:id/dismiss', (req, res) => {
  const dismissed = dismissInsight(req.params.id);
  if (!dismissed) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// ---- Stats ----

app.get('/api/stats', (_req, res) => {
  res.json(getStats());
});

// ---- Analysis ----

app.post('/api/analyze', async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'content required' });

  const allIdeas = getAllIdeas();
  const analysis = await analyzeIdea(content, allIdeas);
  res.json(analysis);
});

app.post('/api/insights/generate', async (_req, res) => {
  const allIdeas = getAllIdeas();
  const insights = await generateInsights(allIdeas);
  res.json({ insights });
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

const PORT = parseInt(process.env.PORT || '5151', 10);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌱 Garden server running on http://localhost:${PORT}`);

  // Start Telegram bot if token provided
  initBot();
});
