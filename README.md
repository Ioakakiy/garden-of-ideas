# Сад идей

Внешний мозг для хранения, развития и соединения мыслей. Не заметочник, не TODO — исследовательская среда, которая помогает идеям не теряться, а эволюционировать.

## Оглавление

- [Философия](#философия)
- [Возможности](#возможности)
- [Архитектура](#архитектура)
- [Быстрый старт](#быстрый-старт)
- [Telegram-бот](#telegram-бот)
- [Структура проекта](#структура-проекта)
- [Модель данных](#модель-данных)
- [API](#api)
- [AI-модуль](#ai-модуль)
- [Карта идей](#карта-идей)
- [Горячие клавиши](#горячие-клавиши)

---

## Философия

Человек — не архитектор, а **садовник**. Он сеет семена (быстрые захваты), а система — садовник, который:

- находит связи между мыслями
- замечает повторяющиеся интересы
- предлагает направления развития
- не навязывает структуру

### Жизненный цикл идеи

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

## Возможности

### Интерактивная карта

Главная навигация — force-directed граф на D3.js. Каждая идея — узел, связи — рёбра.

- **Цвет узла** = статус идеи
- **Размер узла** = количество связей
- **Тип иконки** = тип идеи (💭 мысль, 👁 наблюдение, 🔧 проект, ❓ вопрос, ✨ мечта, 📎 ссылка)
- Drag & drop, zoom, hover-тултипы
- Клик по узлу → панель деталей

### Быстрый захват

- **Space** — открыть модальное окно ввода
- **Ctrl+Enter** — сохранить
- Принимает текст без требований к оформлению
- Авто-определение типа идеи

### Панель деталей (правый сайдбар)

- Исходный контент (редактируется по клику)
- AI-резюме (краткая суть)
- Статус с выпадающим меню
- Теги
- Связанные идеи с типами связей
- Таймлайн эволюции (когда создана, как менялась)

### AI-анализ (Groq)

При создании идеи система автоматически:

- выделяет краткое резюме
- извлекает теги
- определяет тип
- ищет связи с существующими идеями
- определяет силу и тип связи

### Инсайты

Система находит:

- повторяющиеся паттерны в интересах
- неожиданные связи между идеями
- возможные MVP и следующие шаги

### Telegram-бот

Быстрая точка входа — отправляйте идеи прямо из Telegram:

- Текст → сразу сохраняется
- Голосовое → транскрибация (Groq Whisper) → сохраняется
- Пересылка → сохраняется как идея
- Ссылки, фото с подписью, файлы

---

## Архитектура

```
┌─────────────────────────────────────────────┐
│                  Клиент                     │
│  React + TypeScript + D3.js + Tailwind CSS  │
│                                             │
│  ┌──────┐ ┌──────────┐ ┌───────────────┐   │
│  │ Map  │ │ Capture  │ │  IdeaDetail   │   │
│  │(D3)  │ │ (Modal)  │ │  (Sidebar)    │   │
│  └──┬───┘ └────┬─────┘ └──────┬────────┘   │
│     │          │              │             │
│     └──────────┼──────────────┘             │
│                │ fetch()                    │
├────────────────┼────────────────────────────┤
│                ▼                            │
│           Express API                       │
│           (server/)                         │
│                                             │
│  ┌────────┐ ┌──────┐ ┌──────────────────┐  │
│  │  AI    │ │  TG  │ │   Transcription  │  │
│  │ (Groq) │ │ Bot  │ │   (Groq Whisper) │  │
│  └───┬────┘ └──┬───┘ └────────┬─────────┘  │
│      │         │              │             │
│      └─────────┼──────────────┘             │
│                │                            │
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
| AI | Groq (llama-3.3-70b-versatile) |
| Транскрибация | Groq (whisper-large-v3) |
| Telegram | grammy |

---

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
TELEGRAM_BOT_TOKEN=ваш_токен
TELEGRAM_ALLOWED_USERS=ваш_telegram_id

# Groq (получите ключ на console.groq.com)
GROQ_API_KEY=gsk_...

# Сервер
PORT=5151
```

### 3. Запуск

```bash
npm run dev
```

Откройте `http://localhost:5151` в браузере.

### Windows (двойной клик)

Запустите `start.bat`.

---

## Telegram-бот

Подробная инструкция: [TELEGRAM.md](./TELEGRAM.md)

### Быстрый старт

1. Создайте бота в [@BotFather](https://t.me/BotFather)
2. Скопируйте токен в `.env`
3. Узнайте свой Telegram ID через [@userinfobot](https://t.me/userinfobot)
4. Добавьте ID в `TELEGRAM_ALLOWED_USERS`
5. Перезапустите сервер

### Команды

| Команда | Описание |
|---------|----------|
| `/start` | Приветствие |
| `/help` | Справка |
| `/list` | Последние 10 идей |
| `/stats` | Статистика сада |

### Входящие данные

| Тип | Действие |
|-----|----------|
| Текст | Сохраняется как идея |
| Голосовое | Транскрибация → сохранение |
| Пересылка | Сохранение как идея |
| Ссылка | Тип `reference` |
| Фото с подписью | Идея из подписи |
| Файл с подписью | Идея из подписи |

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
│
├── src/
│   ├── main.tsx              # Точка входа React
│   ├── App.tsx               # Корневой компонент
│   ├── index.css             # Глобальные стили + Tailwind
│   │
│   ├── shared/
│   │   └── types.ts          # Общие типы (Idea, Connection, ...)
│   │
│   ├── components/
│   │   ├── Map/
│   │   │   └── IdeaMap.tsx   # D3 force-directed граф
│   │   ├── Capture/
│   │   │   └── QuickCapture.tsx  # Модальное окно ввода
│   │   ├── IdeaPanel/
│   │   │   └── IdeaDetail.tsx    # Панель деталей идеи
│   │   ├── Sidebar/
│   │   │   └── Sidebar.tsx       # Левый сайдбар (фильтры, статистика)
│   │   └── Insights/
│   │       └── InsightCards.tsx  # Карточки инсайтов
│   │
│   └── hooks/
│       └── useApi.ts         # React-хуки для API
│
├── public/
│   └── favicon.svg           # Иконка (граф связей)
│
├── data/                     # SQLite база (создаётся автоматически)
├── .env                      # Конфигурация (создайте из .env.example)
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── start.bat                 # Запуск на Windows
└── TELEGRAM.md               # Документация по Telegram-боту
```

---

## Модель данных

### Ideas

```typescript
interface Idea {
  id: string;               // nanoid
  content: string;          // Исходный текст
  processed_summary?: string; // AI-резюме
  type: IdeaType;           // thought | observation | project | question | dream | reference
  status: IdeaStatus;       // seed | growing | blooming | dormant | harvested
  tags: string[];           // AI-извлечённые теги
  created_at: string;       // ISO timestamp
  updated_at: string;       // ISO timestamp
  parent_id?: string;       // Если идея — развитие другой
  x?: number;               // Позиция на карте
  y?: number;
}
```

### Connections

```typescript
interface Connection {
  id: string;
  source_id: string;        // ID первой идеи
  target_id: string;        // ID второй идеи
  type: ConnectionType;     // similarity | goal | tool | origin | temporal | interest | contrast | inspiration
  strength: number;         // 0.0 — 1.0
  description?: string;     // Почему связь
  created_at: string;
}
```

### Evolutions

```typescript
interface Evolution {
  id: string;
  idea_id: string;
  type: EvolutionType;      // created | modified | connected | split | merged | dormant | revived | status_change | note_added
  snapshot?: string;        // Содержимое на этом этапе
  note?: string;            // Комментарий
  timestamp: string;
}
```

### Insights

```typescript
interface Insight {
  id: string;
  type: InsightType;        // pattern | connection | experiment | mvp | question | dormancy_warning | resurrection
  content: string;
  idea_ids: string[];       // Связанные идеи
  created_at: string;
  dismissed: boolean;
}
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

### Статистика

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/stats` | Общая статистика |

### Анализ

| Метод | Путь | Описание |
|-------|------|----------|
| `POST` | `/api/analyze` | Проанализировать текст (AI) |

---

## AI-модуль

Все AI-вызовы идут через **Groq** (быстро, бесплатно).

### Анализ идей

При POST `/api/ideas` автоматически запускается фоновый анализ:

1. **Резюме** — краткая суть (1 предложение)
2. **Теги** — 2-5 тегов на русском
3. **Тип** — thought / observation / project / question / dream / reference
4. **Связи** — поиск похожих идей с определением типа и силы связи

Модель: `llama-3.3-70b-versatile`

### Транскрибация

Голосовые сообщения транскрибируются через Groq Whisper.

Модель: `whisper-large-v3`

### Генерация инсайтов

POST `/api/insights/generate` — анализирует все идеи и находит:

- Повторяющиеся паттерны
- Неожиданные связи
- Возможные MVP

### Fallback

Если Groq недоступен, используется локальный анализ:

- Определение типа по ключевым словам
- Извлечение тегов по частоте слов
- Поиск связей по пересечению слов

---

## Карта идей

### Визуализация

- **D3.js force-directed graph** — физическая модель с отталкиванием и притяжением
- Узлы отталкиваются друг от друга (`forceManyBody`)
- Связи притягивают узлы (`forceLink`)
- Столкновение узлов предотвращает наложение (`forceCollide`)
- Центр тяжести удерживает граф в поле зрения (`forceCenter`)

### Цвета узлов

| Статус | Цвет | HEX |
|--------|------|-----|
| seed | Зелёный | `#52b788` |
| growing | Жёлтый | `#e9c46a` |
| blooming | Оранжевый | `#d4a373` |
| dormant | Серый | `#484f58` |
| harvested | Синий | `#264653` |

### Цвета связей

| Тип | Цвет |
|-----|------|
| similarity | Зелёный (прозрачный) |
| goal | Жёлтый |
| origin | Оранжевый |
| inspiration | Зелёный (яркий) |
| contrast | Красный |
| interest | Голубой |
| temporal | Серый (пунктир) |
| tool | Тёмно-синий |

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

### Docker (coming soon)

---

## Лицензия

MIT

Автор: **Ioakakiy**


