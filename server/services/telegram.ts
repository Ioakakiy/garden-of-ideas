import { Bot, Context } from 'grammy';
import { createIdea, updateIdea, getAllIdeas, createConnection } from '../db.js';
import { analyzeIdea } from './ai.js';
import { transcribeAudio } from './transcribe.js';
import type { IdeaType } from '../../src/shared/types.js';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ALLOWED_USERS = process.env.TELEGRAM_ALLOWED_USERS?.split(',').map(Number) || [];

let bot: Bot;

export function initBot() {
  if (!BOT_TOKEN) {
    console.log('🤖 Telegram bot: нет TELEGRAM_BOT_TOKEN, пропускаем');
    return null;
  }

  bot = new Bot(BOT_TOKEN);

  // Middleware: auth check
  if (ALLOWED_USERS.length > 0) {
    bot.use(async (ctx, next) => {
      const userId = ctx.from?.id;
      if (userId && !ALLOWED_USERS.includes(userId)) {
        await ctx.reply('🔒 У вас нет доступа к этому боту.');
        return;
      }
      await next();
    });
  }

  // /start
  bot.command('start', async (ctx) => {
    await ctx.reply(
      '🌱 *Сад идей*\n\n' +
      'Отправьте текст, голосовую заметку или пересланное сообщение — ' +
      'оно сразу попадёт в ваш сад идей.\n\n' +
      'Команды:\n' +
      '/list — последние 10 идей\n' +
      '/stats — статистика сада\n' +
      '/help — помощь',
      { parse_mode: 'Markdown' }
    );
  });

  // /help
  bot.command('help', async (ctx) => {
    await ctx.reply(
      'Как использовать:\n\n' +
      '💬 *Текст* — просто напишите сообщение\n' +
      '🎤 *Голосовое* — запишите голосовую, бот транскрибирует\n' +
      '↪️ *Пересылка* — перешлите чужое сообщение\n' +
      '🔗 *Ссылка* — отправьте ссылку\n\n' +
      'Система сама свяжет новую идею с существующими.',
      { parse_mode: 'Markdown' }
    );
  });

  // /list
  bot.command('list', async (ctx) => {
    const ideas = getAllIdeas().slice(0, 10);
    if (ideas.length === 0) {
      await ctx.reply('Пока нет идей. Отправьте первую!');
      return;
    }

    const lines = ideas.map((idea, i) => {
      const status: Record<string, string> = {
        seed: '🌱', growing: '🌿', blooming: '🌸', dormant: '💤', harvested: '🌾'
      };
      return `${i + 1}. ${status[idea.status] || '🌱'} ${idea.content.slice(0, 80)}${idea.content.length > 80 ? '...' : ''}`;
    });

    await ctx.reply(
      `📋 *Последние идеи:*\n\n${lines.join('\n')}`,
      { parse_mode: 'Markdown' }
    );
  });

  // /stats
  bot.command('stats', async (ctx) => {
    const ideas = getAllIdeas();
    const statuses = ideas.reduce((acc, i) => {
      acc[i.status] = (acc[i.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    await ctx.reply(
      `📊 *Статистика сада:*\n\n` +
      `Всего идей: *${ideas.length}*\n` +
      `🌱 Семена: ${statuses.seed || 0}\n` +
      `🌿 Ростки: ${statuses.growing || 0}\n` +
      `🌸 Цветы: ${statuses.blooming || 0}\n` +
      `💤 Спящие: ${statuses.dormant || 0}\n` +
      `🌾 Урожай: ${statuses.harvested || 0}`,
      { parse_mode: 'Markdown' }
    );
  });

  // Voice messages → transcription
  bot.on('message:voice', async (ctx) => {
    const msg = ctx.message;
    if (!msg.voice) return;

    await ctx.reply('🎤 Транскрибирую голосовую заметку...');

    try {
      const text = await downloadAndTranscribe(ctx, msg.voice.file_id);
      if (!text) {
        await ctx.reply('❌ Не удалось распознать голосовую заметку.');
        return;
      }

      const idea = await saveFromBot(text, 'thought', msg.from?.id);
      await replyWithIdeaSaved(ctx, idea, text);
    } catch (err) {
      console.error('Voice transcription error:', err);
      await ctx.reply('❌ Ошибка при транскрибации. Попробуйте отправить текстом.');
    }
  });

  // Audio files (voice messages sent as audio)
  bot.on('message:audio', async (ctx) => {
    const msg = ctx.message;
    if (!msg.audio) return;

    await ctx.reply('🎤 Транскрибирую аудио...');

    try {
      const text = await downloadAndTranscribe(ctx, msg.audio.file_id);
      if (!text) {
        await ctx.reply('❌ Не удалось распознать аудио.');
        return;
      }

      const idea = await saveFromBot(text, 'thought', msg.from?.id);
      await replyWithIdeaSaved(ctx, idea, text);
    } catch (err) {
      console.error('Audio transcription error:', err);
      await ctx.reply('❌ Ошибка при транскрибации. Попробуйте отправить текстом.');
    }
  });

  // Video notes (круглые видео)
  bot.on('message:video_note', async (ctx) => {
    const msg = ctx.message;
    if (!msg.video_note) return;

    await ctx.reply('🎤 Транскрибирую видео-заметку...');

    try {
      const text = await downloadAndTranscribe(ctx, msg.video_note.file_id);
      if (!text) {
        await ctx.reply('❌ Не удалось распознать видео-заметку.');
        return;
      }

      const idea = await saveFromBot(text, 'thought', msg.from?.id);
      await replyWithIdeaSaved(ctx, idea, text);
    } catch (err) {
      console.error('Video note transcription error:', err);
      await ctx.reply('❌ Ошибка при транскрибации. Попробуйте отправить текстом.');
    }
  });

  // Text messages
  bot.on('message:text', async (ctx) => {
    const text = ctx.message.text;
    if (!text) return;

    // Detect type from content
    let type: IdeaType = 'thought';
    if (text.includes('?')) type = 'question';
    else if (text.match(/^(https?:\/\/)/)) type = 'reference';
    else if (text.toLowerCase().includes('наблюд') || text.toLowerCase().includes('заметил')) type = 'observation';
    else if (text.toLowerCase().includes('мечт') || text.toLowerCase().includes('а что если')) type = 'dream';

    const idea = await saveFromBot(text, type, ctx.message.from?.id);
    await replyWithIdeaSaved(ctx, idea);
  });

  // Non-text, non-voice messages
  bot.on('message:photo', async (ctx) => {
    const caption = ctx.message.caption;
    if (caption) {
      const idea = await saveFromBot(caption, 'thought', ctx.message.from?.id);
      await replyWithIdeaSaved(ctx, idea);
    } else {
      await ctx.reply('📷 Фото без подписи. Добавьте текст к фото, чтобы сохранить идею.');
    }
  });

  bot.on('message:document', async (ctx) => {
    const caption = ctx.message.caption;
    if (caption) {
      const idea = await saveFromBot(caption, 'reference', ctx.message.from?.id);
      await replyWithIdeaSaved(ctx, idea);
    } else {
      await ctx.reply('📎 Файл без подписи. Добавьте описание, чтобы сохранить идею.');
    }
  });

  // Error handler
  bot.catch((err) => {
    console.error('Bot error:', err);
  });

  // Register command menu
  bot.api.setMyCommands([
    { command: 'start', description: 'Начало работы' },
    { command: 'help', description: 'Как пользоваться' },
    { command: 'list', description: 'Последние 10 идей' },
    { command: 'stats', description: 'Статистика сада' },
  ]);

  // Start polling
  bot.start({
    onStart: (botInfo) => {
      console.log(`🤖 Telegram-бот запущен: @${botInfo.username}`);
    },
  });

  return bot;
}

async function downloadAndTranscribe(ctx: Context, fileId: string): Promise<string | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    return '[Голосовая заметка — нужен GROQ_API_KEY для транскрибации]';
  }

  const file = await ctx.api.getFile(fileId);
  if (!file.file_path) return null;

  const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${file.file_path}`;
  const response = await fetch(fileUrl);
  if (!response.ok) return null;

  const buffer = Buffer.from(await response.arrayBuffer());
  const ext = file.file_path.split('.').pop() || 'ogg';

  return transcribeAudio(buffer, ext);
}

async function saveFromBot(content: string, type: IdeaType, userId?: number) {
  const idea = createIdea({ content, type });

  // AI analysis in background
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
  }).catch(err => console.error('Bot AI analysis failed:', err));

  return idea;
}

async function replyWithIdeaSaved(ctx: Context, idea: any, transcribedText?: string) {
  const statusEmoji: Record<string, string> = {
    seed: '🌱', growing: '🌿', blooming: '🌸', dormant: '💤', harvested: '🌾'
  };

  let reply = `${statusEmoji[idea.status] || '🌱'} *Идея посажена!*\n\n`;

  if (transcribedText) {
    reply += `🎤 _Транскрипция:_ ${transcribedText.slice(0, 200)}\n\n`;
  }

  reply += `${idea.content.slice(0, 300)}${idea.content.length > 300 ? '...' : ''}`;

  if (idea.tags && idea.tags.length > 0) {
    reply += `\n\n🏷 ${idea.tags.join(', ')}`;
  }

  reply += `\n\n🔗 Откройте в саду: http://localhost:5151`;

  await ctx.reply(reply, { parse_mode: 'Markdown' });
}

export function getBot() {
  return bot;
}
