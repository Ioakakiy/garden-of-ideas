<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Сад идей — внешний мозг для хранения и соединения мыслей">
</p>

<p align="center">
  <a href="#быстрый-старт">Быстрый старт</a> ·
  <a href="#возможности">Возможности</a> ·
  <a href="#архитектура">Архитектура</a> ·
  <a href="#api">API</a> ·
  <a href="#деплой">Деплой</a>
</p>

---

**Сад идей** — интерактивная карта, где мысли превращаются в проекты. Не заметочник, не TODO-лист — исследовательская среда, которая помогает идеям не теряться, а эволюционировать. AI находит связи между мыслями, замечает повторяющиеся паттерны и подсказывает направления развития.

**Стек:** React 18 · TypeScript · D3.js · Tailwind CSS · Express.js · SQLite · Groq AI · Telegram (grammy)

---

<p align="center">
  <img src="./assets/readme/section-features.svg" width="100%" alt="Возможности — интерактивная карта, быстрый захват, AI-анализ, Telegram-бот">
</p>

## Возможности

### 🗺️ Интерактивная карта

Главная навигация — force-directed граф на D3.js. Каждая идея — узел, связи — рёбра.

| Элемент | Значение |
|---------|----------|
| Цвет узла | Статус идеи (🌱 семя · 🌿 росток · 🌸 цветок · 💤 покой · 🌾 урожай) |
| Размер узла | Количество связей |
| Тип иконки | 💭 мысль · 👁 наблюдение · 🔧 проект · ❓ вопрос · ✨ мечта · 📎 ссылка |

Drag & drop, zoom, hover-тултипы. Клик по узлу → панель деталей.

### ⚡ Быстрый захват

Нажмите **Space** — откроется модальное окно. Напишите что угодно, **Ctrl+Enter** — сохранено. Без требований к оформлению. Тип идеи определяется автоматически.

### 🧠 AI-анализ (Groq)

При создании идеи система автоматически:

- Выделяет краткое резюме
- Извлекает теги (2–5 на русском)
- Определяет тип
- Ищет связи с существующими идеями с типом и силой связи

Модель: `llama-3.3-70b-versatile`

### 💬 Telegram-бот

Быстрая точка входа — отправляйте идеи прямо из Telegram:

| Тип входящих | Действие |
|-------------|----------|
| Текст | Сохраняется как идея |
| Голосовое | Транскрибация (Groq Whisper) → сохранение |
| Пересылка | Сохранение как идея |
| Ссылка | Тип `reference` |
| Фото с подписью | Идея из подписи |

### 🔮 Инсайты

Система находит повторяющиеся паттерны, неожиданные связи и возможные MVP.

---

<p align="center">
  <img src="./assets/readme/section-lifecycle.svg" width="100%" alt="Жизненный цикл идеи — от семени до урожая">
</p>

## Жизненный цикл идеи

```
🌱 Семя → 🌿 Росток → 🌸 Цветок → 💤 Покой → 🌾 Урожай
```

| Статус | Описание |
|--------|----------|
| `seed` | Только что посажена. Сырая мысль без оформления. |
| `growing` | Развивается. Появились связи, теги, резюме. |
| `blooming` | Активно используется. Много связей, развивается. |
| `dormant` | Забыта. Но не мертва — может вернуться. |
| `harvested` | Завершена. Результат получен. |

---

<p align="center">
  <img src="./assets/readme/section-quickstart.svg" width="100%" alt="Быстрый старт — три шага до запуска">
</p>

## Быстрый старт

### 1. Установка

```bash
git clone <repo-url>
cd garden-of-ideas
npm install
```

### 2. Настройка

```bash
cp .env.example .env
```

Заполните `.env`:

```bash
# Telegram Bot (создайте в @BotFather)
TELEGRAM_BOT_TOKEN=***
TELEGRAM_ALLOWED_USERS=ваш_telegram_id

# Groq (получите ключ на console.groq.com)
GROQ_API_KEY=***

# Сервер
PORT=5151
```

### 3. Запуск

```bash
npm run dev
```

Откройте `http://localhost:5151` в браузере.

---

<p align="center">
  <img src="./assets/readme/section-architecture.svg" width="100%" alt="Архитектура — клиент-серверная модель с AI-модулем">
</p>

## Архитектура

```
┌─────────────────────────────────────────────┐
│                  Клиент                     │
│  React + TypeScript + D3.js + Tailwind CSS  │
├─────────────────────────────────────────────┤
│              Express API (server/)          │
│  ┌────────┐ ┌──────┐ ┌──────────────────┐  │
│  │  AI    │ │  TG  │ │   Transcription  │  │
│  │ (Groq) │ │ Bot  │ │   (Groq Whisper) │  │
│  └───┬────┘ └──┬───┘ └────────┬─────────┘  │
│      └─────────┼──────────────┘             │
│           SQLite (better-sqlite3)           │
└─────────────────────────────────────────────┘
```

### Стек технологий

| Компонент | Технология |
|-----------|-----------|
| Фронтенд | React 18, TypeScript, Vite |
| Стили | Tailwind CSS |
| Граф | D3.js (force-directed) |
| Бэкенд | Express.js |
| БД | SQLite (better-sqlite3) |
| AI | Groq (`llama-3.3-70b-versatile`) |
| Транскрибация | Groq (`whisper-large-v3`) |
| Telegram | grammy |

---

## Структура проекта

```
garden-of-ideas/
├── server/
│   ├── index.ts              # Express сервер + API маршруты
│   ├── db.ts                 # SQLite: схема, миграции, запросы
│   └── services/
│       ├── ai.ts             # AI-анализ идей (Groq)
│       ├── telegram.ts       # Telegram-бот (grammy)
│       └── transcribe.ts     # Транскрибация аудио (Groq Whisper)
├── src/
│   ├── main.tsx              # Точка входа React
│   ├── App.tsx               # Корневой компонент
│   ├── components/
│   │   ├── Map/IdeaMap.tsx   # D3 force-directed граф
│   │   ├── Capture/QuickCapture.tsx
│   │   ├── IdeaPanel/IdeaDetail.tsx
│   │   ├── Sidebar/Sidebar.tsx
│   │   └── Insights/InsightCards.tsx
│   └── hooks/useApi.ts       # React-хуки для API
├── data/                     # SQLite база (создаётся автоматически)
└── .env                      # Конфигурация
```

---

## API

### Идеи

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/ideas` | Все идеи |
| `GET` | `/api/ideas/:id` | Идея + связи + эволюция |
| `POST` | `/api/ideas` | Создать идею |
| `PUT` | `/api/ideas/:id` | Обновить идею |
| `DELETE` | `/api/ideas/:id` | Удалить идею |

### Связи

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/connections` | Все связи |
| `POST` | `/api/connections` | Создать связь |
| `DELETE` | `/api/connections/:id` | Удалить связь |

### Инсайты

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/insights` | Активные инсайты |
| `PUT` | `/api/insights/:id/dismiss` | Отклонить инсайт |
| `POST` | `/api/insights/generate` | Сгенерировать инсайты (AI) |

### Статистика и анализ

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/stats` | Общая статистика |
| `POST` | `/api/analyze` | Проанализировать текст (AI) |

---

## Модель данных

```typescript
interface Idea {
  id: string;                 // nanoid
  content: string;            // Исходный текст
  processed_summary?: string; // AI-резюме
  type: IdeaType;             // thought | observation | project | question | dream | reference
  status: IdeaStatus;         // seed | growing | blooming | dormant | harvested
  tags: string[];             // AI-извлечённые теги
  created_at: string;
  updated_at: string;
  parent_id?: string;
  x?: number;                 // Позиция на карте
  y?: number;
}

interface Connection {
  id: string;
  source_id: string;
  target_id: string;
  type: ConnectionType;       // similarity | goal | tool | origin | temporal | interest | contrast | inspiration
  strength: number;           // 0.0 — 1.0
  description?: string;
  created_at: string;
}

interface Evolution {
  id: string;
  idea_id: string;
  type: EvolutionType;        // created | modified | connected | split | merged | dormant | revived | status_change | note_added
  snapshot?: string;
  note?: string;
  timestamp: string;
}

interface Insight {
  id: string;
  type: InsightType;          // pattern | connection | experiment | mvp | question | dormancy_warning | resurrection
  content: string;
  idea_ids: string[];
  created_at: string;
  dismissed: boolean;
}
```

---

## Горячие клавиши

| Клавиша | Действие |
|---------|----------|
| `Space` | Открыть окно быстрого захвата |
| `Ctrl+Enter` | Сохранить идею (в модальном окне) |
| `Escape` | Закрыть модальное окно / панель |

---

## Деплой

### VPS

```bash
# Установить Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Клонировать и установить
git clone <repo>
cd garden-of-ideas
npm install

# Настроить .env
cp .env.example .env
nano .env

# Собрать фронтенд
npm run build

# Запустить (pm2 или systemd)
pm2 start "npx tsx server/index.ts" --name garden
```

### Telegram-бот

Подробная инструкция: [TELEGRAM.md](./TELEGRAM.md)

---

## Лицензия

MIT · Автор: **Ioakakiy**
