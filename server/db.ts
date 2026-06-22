import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import type { Idea, Connection, Evolution, Insight, InsightType, IdeaStatus, IdeaType, ConnectionType } from '../src/shared/types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'garden.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
    seedDemoData();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ideas (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      processed_summary TEXT,
      type TEXT NOT NULL DEFAULT 'thought',
      status TEXT NOT NULL DEFAULT 'seed',
      tags TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      parent_id TEXT REFERENCES ideas(id),
      x REAL,
      y REAL
    );

    CREATE TABLE IF NOT EXISTS connections (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      target_id TEXT NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'similarity',
      strength REAL NOT NULL DEFAULT 0.5,
      description TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS evolutions (
      id TEXT PRIMARY KEY,
      idea_id TEXT NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      snapshot TEXT,
      note TEXT,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS insights (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      idea_ids TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      dismissed INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_connections_source ON connections(source_id);
    CREATE INDEX IF NOT EXISTS idx_connections_target ON connections(target_id);
    CREATE INDEX IF NOT EXISTS idx_evolutions_idea ON evolutions(idea_id);
    CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);
  `);
}

function seedDemoData() {
  const count = db.prepare('SELECT COUNT(*) as c FROM ideas').get() as { c: number };
  if (count.c > 0) return;

  const now = new Date().toISOString();
  const ideas: Array<{ id: string; content: string; summary: string; type: IdeaType; status: IdeaStatus; tags: string[]; created: string }> = [
    {
      id: 'demo-1',
      content: 'Система, которая помогает людям не терять мысли. Не заметочник, а внешний мозг.',
      summary: 'Идея системы-внешнего-мозга для хранения и развития мыслей',
      type: 'project',
      status: 'blooming',
      tags: ['внешний мозг', 'продукт', 'мышление'],
      created: '2024-11-01T10:00:00Z',
    },
    {
      id: 'demo-2',
      content: 'Интерактивная карта вместо списка. Путешествие по мыслям, а не прокрутка заметок.',
      summary: 'Карточный интерфейс как основная метафора навигации',
      type: 'thought',
      status: 'growing',
      tags: ['интерфейс', 'карта', 'UX'],
      created: '2024-11-02T14:30:00Z',
    },
    {
      id: 'demo-3',
      content: 'Когда идея долго не используется — она не умирает, а засыпает. Нужно уметь её будить.',
      summary: 'Концепция «спящих» идей как состояния, а не удаления',
      type: 'observation',
      status: 'blooming',
      tags: ['жизненный цикл', 'дизайн', 'эмоции'],
      created: '2024-11-03T09:15:00Z',
    },
    {
      id: 'demo-4',
      content: 'Система должна замечать повторяющиеся интересы. Если я третий раз думаю про ботов — надо сказать.',
      summary: 'Автоматическое обнаружение паттернов в интересах пользователя',
      type: 'thought',
      status: 'growing',
      tags: ['паттерны', 'аналитика', 'интересы'],
      created: '2024-11-04T16:45:00Z',
    },
    {
      id: 'demo-5',
      content: 'Что если голосовые заметки автоматически транскрибируются и связываются с предыдущими мыслями?',
      summary: 'Голосовой ввод с автотранскрипцией и автоматическими связями',
      type: 'question',
      status: 'seed',
      tags: ['голос', 'транскрипция', 'автоматизация'],
      created: '2024-11-05T11:20:00Z',
    },
    {
      id: 'demo-6',
      content: 'MVP: простой текстовый ввод + карта связей + AI-анализ. Без голоса, без файлов, без таймлайна.',
      summary: 'Минимально жизнеспособная версия для быстрого тестирования',
      type: 'project',
      status: 'growing',
      tags: ['MVP', 'приоритет', 'разработка'],
      created: '2024-11-06T08:00:00Z',
    },
    {
      id: 'demo-7',
      content: 'Каждая идея может быть разорвана на части и каждая часть — отдельная идея. Фрактальность мышления.',
      summary: 'Фрактальный подход: идеи можно дробить и объединять',
      type: 'observation',
      status: 'seed',
      tags: ['фракталы', 'структура', 'гибкость'],
      created: '2024-11-07T13:00:00Z',
    },
    {
      id: 'demo-8',
      content: 'Дизайн как сад: не архитектор проектирует здание, а садовник ухаживает за ростом.',
      summary: 'Метафора садовника как основа дизайна системы',
      type: 'dream',
      status: 'blooming',
      tags: ['метафора', 'дизайн', 'философия'],
      created: '2024-11-08T15:30:00Z',
    },
  ];

  const insertIdea = db.prepare(`
    INSERT INTO ideas (id, content, processed_summary, type, status, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEvolution = db.prepare(`
    INSERT INTO evolutions (id, idea_id, type, snapshot, note, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertConnection = db.prepare(`
    INSERT INTO connections (id, source_id, target_id, type, strength, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertInsight = db.prepare(`
    INSERT INTO insights (id, type, content, idea_ids, created_at, dismissed)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    for (const idea of ideas) {
      insertIdea.run(idea.id, idea.content, idea.summary, idea.type, idea.status, JSON.stringify(idea.tags), idea.created, now);
      insertEvolution.run(nanoid(), idea.id, 'created', idea.content, null, idea.created);
    }

    const connections: Array<[string, string, ConnectionType, number]> = [
      ['demo-1', 'demo-2', 'goal', 0.9],
      ['demo-1', 'demo-3', 'inspiration', 0.7],
      ['demo-1', 'demo-8', 'origin', 0.95],
      ['demo-2', 'demo-6', 'goal', 0.8],
      ['demo-3', 'demo-7', 'similarity', 0.6],
      ['demo-4', 'demo-1', 'tool', 0.7],
      ['demo-5', 'demo-1', 'inspiration', 0.5],
      ['demo-6', 'demo-1', 'origin', 0.85],
      ['demo-7', 'demo-2', 'contrast', 0.4],
      ['demo-8', 'demo-3', 'interest', 0.75],
      ['demo-4', 'demo-3', 'similarity', 0.65],
      ['demo-5', 'demo-4', 'interest', 0.55],
    ];

    for (const [src, tgt, type, strength] of connections) {
      insertConnection.run(nanoid(), src, tgt, type, strength, now);
    }

    const insightData: Array<{ id: string; type: InsightType; content: string; ideaIds: string[] }> = [
      { id: nanoid(), type: 'pattern', content: 'Вы часто думаете об «автоматизации» и «связывании». Это может быть ключевая тема вашей системы.', ideaIds: ['demo-4', 'demo-5'] },
      { id: nanoid(), type: 'connection', content: 'Идея «внешнего мозга» и «фрактальности мышления» связаны: система должна помнить не только мысли, но и их структуру.', ideaIds: ['demo-1', 'demo-7'] },
      { id: nanoid(), type: 'mvp', content: 'Текстовый ввод + карта + AI уже дают 80% ценности. Начните с этого.', ideaIds: ['demo-6', 'demo-1'] },
    ];

    for (const ins of insightData) {
      insertInsight.run(ins.id, ins.type, ins.content, JSON.stringify(ins.ideaIds), now, 0);
    }
  });

  transaction();
}

// ---- Query helpers ----

export function getAllIdeas(): Idea[] {
  const rows = getDb().prepare('SELECT * FROM ideas ORDER BY created_at DESC').all() as any[];
  return rows.map(r => ({
    ...r,
    tags: JSON.parse(r.tags),
    x: r.x ?? undefined,
    y: r.y ?? undefined,
  }));
}

export function getIdea(id: string): Idea | undefined {
  const row = getDb().prepare('SELECT * FROM ideas WHERE id = ?').get(id) as any;
  if (!row) return undefined;
  return { ...row, tags: JSON.parse(row.tags), x: row.x ?? undefined, y: row.y ?? undefined };
}

export function createIdea(data: { content: string; type?: IdeaType; parent_id?: string }): Idea {
  const id = nanoid();
  const now = new Date().toISOString();
  const type = data.type || 'thought';
  const status: IdeaStatus = 'seed';
  const tags: string[] = [];

  getDb().prepare(`
    INSERT INTO ideas (id, content, type, status, tags, created_at, updated_at, parent_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.content, type, status, JSON.stringify(tags), now, now, data.parent_id || null);

  getDb().prepare(`
    INSERT INTO evolutions (id, idea_id, type, snapshot, timestamp)
    VALUES (?, ?, 'created', ?, ?)
  `).run(nanoid(), id, data.content, now);

  return getIdea(id)!;
}

export function updateIdea(id: string, updates: Partial<Pick<Idea, 'content' | 'type' | 'status' | 'processed_summary' | 'tags' | 'x' | 'y'>>): Idea | undefined {
  const existing = getIdea(id);
  if (!existing) return undefined;

  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.content !== undefined) { fields.push('content = ?'); values.push(updates.content); }
  if (updates.type !== undefined) { fields.push('type = ?'); values.push(updates.type); }
  if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }
  if (updates.processed_summary !== undefined) { fields.push('processed_summary = ?'); values.push(updates.processed_summary); }
  if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(updates.tags)); }
  if (updates.x !== undefined) { fields.push('x = ?'); values.push(updates.x); }
  if (updates.y !== undefined) { fields.push('y = ?'); values.push(updates.y); }

  fields.push('updated_at = ?');
  values.push(now);
  values.push(id);

  getDb().prepare(`UPDATE ideas SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  if (updates.status && updates.status !== existing.status) {
    getDb().prepare(`
      INSERT INTO evolutions (id, idea_id, type, snapshot, note, timestamp)
      VALUES (?, ?, 'status_change', ?, ?, ?)
    `).run(nanoid(), id, existing.status, `Статус изменён: ${existing.status} → ${updates.status}`, now);
  }

  if (updates.content && updates.content !== existing.content) {
    getDb().prepare(`
      INSERT INTO evolutions (id, idea_id, type, snapshot, timestamp)
      VALUES (?, ?, 'modified', ?, ?)
    `).run(nanoid(), id, updates.content, now);
  }

  return getIdea(id);
}

export function deleteIdea(id: string): boolean {
  const result = getDb().prepare('DELETE FROM ideas WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAllConnections(): Connection[] {
  const rows = getDb().prepare('SELECT * FROM connections').all() as any[];
  return rows;
}

export function getConnectionsForIdea(ideaId: string): Connection[] {
  return getDb().prepare(`
    SELECT * FROM connections WHERE source_id = ? OR target_id = ?
  `).all(ideaId, ideaId) as Connection[];
}

export function createConnection(data: { source_id: string; target_id: string; type: ConnectionType; strength?: number; description?: string }): Connection {
  const id = nanoid();
  const now = new Date().toISOString();
  getDb().prepare(`
    INSERT INTO connections (id, source_id, target_id, type, strength, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.source_id, data.target_id, data.type, data.strength || 0.5, data.description || null, now);
  return getDb().prepare('SELECT * FROM connections WHERE id = ?').get(id) as Connection;
}

export function deleteConnection(id: string): boolean {
  const result = getDb().prepare('DELETE FROM connections WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getEvolutions(ideaId: string): Evolution[] {
  return getDb().prepare(`
    SELECT * FROM evolutions WHERE idea_id = ? ORDER BY timestamp ASC
  `).all(ideaId) as Evolution[];
}

export function getAllInsights(): Insight[] {
  const rows = getDb().prepare('SELECT * FROM insights WHERE dismissed = 0 ORDER BY created_at DESC').all() as any[];
  return rows.map(r => ({ ...r, idea_ids: JSON.parse(r.idea_ids), dismissed: !!r.dismissed }));
}

export function dismissInsight(id: string): boolean {
  const result = getDb().prepare('UPDATE insights SET dismissed = 1 WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getStats() {
  const totalIdeas = (getDb().prepare('SELECT COUNT(*) as c FROM ideas').get() as any).c;
  const totalConnections = (getDb().prepare('SELECT COUNT(*) as c FROM connections').get() as any).c;
  const totalInsights = (getDb().prepare('SELECT COUNT(*) as c FROM insights WHERE dismissed = 0').get() as any).c;

  const statusRows = getDb().prepare('SELECT status, COUNT(*) as c FROM ideas GROUP BY status').all() as any[];
  const ideasByStatus: Record<string, number> = { seed: 0, growing: 0, blooming: 0, dormant: 0, harvested: 0 };
  for (const r of statusRows) ideasByStatus[r.status] = r.c;

  const typeRows = getDb().prepare('SELECT type, COUNT(*) as c FROM ideas GROUP BY type').all() as any[];
  const ideasByType: Record<string, number> = {};
  for (const r of typeRows) ideasByType[r.type] = r.c;

  const tagRows = getDb().prepare('SELECT tags FROM ideas').all() as any[];
  const tagCounts: Record<string, number> = {};
  for (const r of tagRows) {
    const tags = JSON.parse(r.tags);
    for (const t of tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
  }
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag, count]) => ({ tag, count }));

  return {
    totalIdeas,
    activeIdeas: ideasByStatus.growing + ideasByStatus.blooming + ideasByStatus.seed,
    dormantIdeas: ideasByStatus.dormant,
    totalConnections,
    totalInsights,
    ideasByStatus,
    ideasByType,
    topTags,
  };
}
