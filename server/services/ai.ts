import type { Idea, ConnectionType } from '../../src/shared/types.js';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

interface AnalysisResult {
  summary: string;
  tags: string[];
  type: string;
  connections: Array<{ target_id: string; type: ConnectionType; strength: number; description: string }>;
}

async function groqChat(systemPrompt: string, userMessage: string): Promise<string | null> {
  if (!GROQ_API_KEY) return null;

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('Groq chat error:', res.status, err);
    return null;
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || null;
}

export async function analyzeIdea(content: string, existingIdeas: Idea[]): Promise<AnalysisResult> {
  const ideasContext = existingIdeas
    .slice(0, 20)
    .map(i => `ID: ${i.id}\nContent: ${i.content}\nSummary: ${i.processed_summary || '—'}\nTags: ${i.tags.join(', ')}`)
    .join('\n\n');

  const systemPrompt = `Ты — аналитик идей. Проанализируй входящую мысль и верни JSON:
{
  "summary": "краткая суть идеи (1 предложение)",
  "tags": ["тег1", "тег2", "тег3"],
  "type": "thought|observation|project|question|dream|reference",
  "connections": [
    {
      "target_id": "id существующей идеи",
      "type": "similarity|goal|tool|origin|temporal|interest|contrast|inspiration",
      "strength": 0.7,
      "description": "почему связь"
    }
  ]
}

Существующие идеи:
${ideasContext}

Правила:
- tags: 2-5 тегов на русском, lowercase
- connections: только если есть реальная связь (strength > 0.3)
- type: определи по содержанию
- summary: точно передаёт суть, 1 предложение
- Если нет связей — верни пустой массив connections`;

  try {
    const raw = await groqChat(systemPrompt, content);
    if (!raw) return localAnalysis(content, existingIdeas);

    const result = JSON.parse(raw);
    return {
      summary: result.summary || content.slice(0, 100),
      tags: result.tags || [],
      type: result.type || 'thought',
      connections: result.connections || [],
    };
  } catch (err) {
    console.error('AI analysis failed, using local:', err);
    return localAnalysis(content, existingIdeas);
  }
}

export async function generateInsights(ideas: Idea[]): Promise<string[]> {
  const ideasContext = ideas
    .slice(0, 30)
    .map(i => `ID: ${i.id}\nContent: ${i.content}\nStatus: ${i.status}\nTags: ${i.tags.join(', ')}`)
    .join('\n\n');

  const systemPrompt = `Ты — аналитик паттернов. Проанализируй список идей пользователя и найди:
1. Повторяющиеся темы (если ideas затрагивают одну тему ≥3 раза)
2. Неожиданные связи между разными идеями
3. Возможные MVP или следующие шаги

Верни JSON:
{
  "patterns": ["закономерность 1", "закономерность 2"],
  "connections": ["idea_id1 → idea_id2: почему связаны"],
  "suggestions": ["предложение 1", "предложение 2"]
}

Максимум 3 пункта в каждом массиве. Если ничего интересного — верни пустые массивы.

Идеи:
${ideasContext}`;

  try {
    const raw = await groqChat(systemPrompt, 'Найди паттерны и связи.');
    if (!raw) return [];

    const result = JSON.parse(raw);
    const insights: string[] = [];
    for (const p of result.patterns || []) insights.push(`🔍 Паттерн: ${p}`);
    for (const c of result.connections || []) insights.push(`🔗 Связь: ${c}`);
    for (const s of result.suggestions || []) insights.push(`💡 Идея: ${s}`);
    return insights.slice(0, 5);
  } catch (err) {
    console.error('Insight generation failed:', err);
    return [];
  }
}

function localAnalysis(content: string, existingIdeas: Idea[]): AnalysisResult {
  const words = content.toLowerCase().split(/\s+/);
  const wordCounts: Record<string, number> = {};
  for (const w of words) {
    if (w.length > 3) wordCounts[w] = (wordCounts[w] || 0) + 1;
  }

  const tags = Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w);

  let type: string = 'thought';
  if (content.includes('?')) type = 'question';
  else if (content.toLowerCase().includes('mvp') || content.toLowerCase().includes('проект')) type = 'project';
  else if (content.toLowerCase().includes('наблюд') || content.toLowerCase().includes('заметил')) type = 'observation';
  else if (content.toLowerCase().includes('мечт') || content.toLowerCase().includes('а что если')) type = 'dream';

  const connections: AnalysisResult['connections'] = [];
  for (const idea of existingIdeas) {
    const ideaWords = idea.content.toLowerCase().split(/\s+/);
    let overlap = 0;
    for (const w of words) {
      if (ideaWords.includes(w) && w.length > 3) overlap++;
    }
    const strength = Math.min(overlap / Math.max(words.length, 1), 1);
    if (strength > 0.15) {
      connections.push({
        target_id: idea.id,
        type: 'similarity',
        strength: Math.round(strength * 100) / 100,
        description: 'Общие ключевые слова',
      });
    }
  }

  return {
    summary: content.length > 120 ? content.slice(0, 117) + '...' : content,
    tags,
    type,
    connections: connections.slice(0, 5),
  };
}
