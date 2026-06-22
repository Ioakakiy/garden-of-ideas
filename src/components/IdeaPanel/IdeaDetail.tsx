import React, { useState } from 'react';
import type { Idea, Connection, Evolution, IdeaStatus, IdeaType } from '../../shared/types';
import { FiX, FiGitBranch, FiClock, FiTag, FiArrowRight, FiMoreHorizontal, FiTrash2, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface Props {
  idea: Idea & { connections: Connection[]; evolutions: Evolution[] };
  allIdeas: Idea[];
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Idea>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSelectIdea: (id: string) => void;
}

const STATUS_OPTIONS: Array<{ value: IdeaStatus; label: string; icon: string; color: string }> = [
  { value: 'seed', label: 'Семя', icon: '🌱', color: 'text-bloom' },
  { value: 'growing', label: 'Росток', icon: '🌿', color: 'text-petal' },
  { value: 'blooming', label: 'Цветёт', icon: '🌸', color: 'text-sun' },
  { value: 'dormant', label: 'Спит', icon: '💤', color: 'text-ash' },
  { value: 'harvested', label: 'Урожай', icon: '🌾', color: 'text-water' },
];

const TYPE_LABELS: Record<IdeaType, string> = {
  thought: '💭 Мысль',
  observation: '👁 Наблюдение',
  project: '🔧 Проект',
  question: '❓ Вопрос',
  reference: '📎 Ссылка',
  dream: '✨ Мечта',
};

const CONNECTION_LABELS: Record<string, string> = {
  similarity: 'Похожий смысл',
  goal: 'Общая цель',
  tool: 'Одинаковые инструменты',
  origin: 'Происхождение',
  temporal: 'Временная близость',
  interest: 'Совпадение интересов',
  contrast: 'Противоположность',
  inspiration: 'Вдохновение',
};

export default function IdeaDetail({ idea, allIdeas, onClose, onUpdate, onDelete, onSelectIdea }: Props) {
  const [editingContent, setEditingContent] = useState(false);
  const [content, setContent] = useState(idea.content);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showEvolution, setShowEvolution] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const connectedIdeas = idea.connections
    .map(c => {
      const targetId = c.source_id === idea.id ? c.target_id : c.source_id;
      const target = allIdeas.find(i => i.id === targetId);
      return { connection: c, idea: target };
    })
    .filter(c => c.idea);

  const handleSaveContent = async () => {
    if (content !== idea.content) {
      await onUpdate(idea.id, { content });
    }
    setEditingContent(false);
  };

  const handleStatusChange = async (status: IdeaStatus) => {
    await onUpdate(idea.id, { status });
    setShowStatusMenu(false);
  };

  const handleDelete = async () => {
    if (confirmDelete) {
      await onDelete(idea.id);
      onClose();
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="fixed right-0 top-0 bottom-0 w-full max-w-md glass border-l border-stone/40 z-40 flex flex-col animate-slide-right">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-stone/40">
        <div className="flex items-center gap-2">
          <span className="text-lg">
            {STATUS_OPTIONS.find(s => s.value === idea.status)?.icon}
          </span>
          <span className="text-snow font-medium text-sm">Детали идеи</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            className={`p-1.5 rounded-lg transition-colors ${
              confirmDelete
                ? 'bg-fire/20 text-fire hover:bg-fire/30'
                : 'hover:bg-stone/40 text-ash hover:text-snow'
            }`}
            title={confirmDelete ? 'Нажмите ещё раз для удаления' : 'Удалить'}
          >
            <FiTrash2 size={14} />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone/40 text-ash hover:text-snow transition-colors"
          >
            <FiX size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Content */}
        <div>
          {editingContent ? (
            <div>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="capture-input w-full rounded-xl px-3 py-2 text-snow text-sm leading-relaxed resize-none"
                rows={4}
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSaveContent}
                  className="px-3 py-1 rounded-lg bg-sprout/20 text-bloom text-xs hover:bg-sprout/30 transition-colors"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => { setContent(idea.content); setEditingContent(false); }}
                  className="px-3 py-1 rounded-lg bg-stone/20 text-ash text-xs hover:bg-stone/30 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <p
              className="text-snow text-sm leading-relaxed cursor-pointer hover:text-white transition-colors"
              onClick={() => setEditingContent(true)}
            >
              {idea.content}
            </p>
          )}
        </div>

        {/* Summary */}
        {idea.processed_summary && (
          <div className="p-3 rounded-xl bg-sprout/5 border border-sprout/10">
            <p className="text-bloom/80 text-xs font-medium mb-1">AI-резюме</p>
            <p className="text-cloud text-xs leading-relaxed">{idea.processed_summary}</p>
          </div>
        )}

        {/* Status */}
        <div className="relative">
          <p className="text-ash text-xs font-medium mb-2 uppercase tracking-wider">Статус</p>
          <button
            onClick={() => setShowStatusMenu(!showStatusMenu)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors status-bg-${idea.status}`}
          >
            <span>{STATUS_OPTIONS.find(s => s.value === idea.status)?.icon}</span>
            <span className={`status-${idea.status} font-medium`}>
              {STATUS_OPTIONS.find(s => s.value === idea.status)?.label}
            </span>
            <FiChevronDown size={12} className="text-ash ml-auto" />
          </button>

          {showStatusMenu && (
            <div className="absolute top-full left-0 right-0 mt-1 p-1 glass rounded-xl z-10 animate-slide-up">
              {STATUS_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleStatusChange(opt.value)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    idea.status === opt.value ? 'bg-stone/40' : 'hover:bg-stone/30'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span className={opt.color}>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Type & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-ash text-xs font-medium mb-1 uppercase tracking-wider">Тип</p>
            <p className="text-cloud text-sm">{TYPE_LABELS[idea.type]}</p>
          </div>
          <div>
            <p className="text-ash text-xs font-medium mb-1 uppercase tracking-wider">Создано</p>
            <p className="text-cloud text-sm">
              {new Date(idea.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
            </p>
          </div>
        </div>

        {/* Tags */}
        {idea.tags.length > 0 && (
          <div>
            <p className="text-ash text-xs font-medium mb-2 uppercase tracking-wider flex items-center gap-1">
              <FiTag size={10} /> Теги
            </p>
            <div className="flex flex-wrap gap-1">
              {idea.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        )}

        {/* Connections */}
        <div>
          <p className="text-ash text-xs font-medium mb-2 uppercase tracking-wider flex items-center gap-1">
            <FiGitBranch size={10} /> Связи ({connectedIdeas.length})
          </p>
          {connectedIdeas.length === 0 ? (
            <p className="text-ash text-xs italic">Пока нет связей</p>
          ) : (
            <div className="space-y-2">
              {connectedIdeas.map(({ connection, idea: target }) => (
                <button
                  key={connection.id}
                  onClick={() => onSelectIdea(target!.id)}
                  className="w-full p-3 rounded-xl bg-stone/20 hover:bg-stone/30 transition-colors text-left group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-ash">{CONNECTION_LABELS[connection.type]}</span>
                    <span className="text-xs text-ash">•</span>
                    <span className="text-xs text-ash">{Math.round(connection.strength * 100)}%</span>
                  </div>
                  <p className="text-cloud text-xs line-clamp-2 group-hover:text-snow transition-colors">
                    {target!.content}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className={`text-xs status-${target!.status}`}>
                      {STATUS_OPTIONS.find(s => s.value === target!.status)?.icon}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Evolution */}
        <div>
          <button
            onClick={() => setShowEvolution(!showEvolution)}
            className="flex items-center gap-1 text-ash text-xs font-medium mb-2 uppercase tracking-wider hover:text-cloud transition-colors"
          >
            <FiClock size={10} /> Эволюция ({idea.evolutions.length})
            {showEvolution ? <FiChevronUp size={10} /> : <FiChevronDown size={10} />}
          </button>

          {showEvolution && (
            <div className="relative pl-4 border-l border-stone/40 space-y-3">
              {idea.evolutions.map((evo, i) => (
                <div key={evo.id} className="relative">
                  <div className="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-sprout/60" />
                  <p className="text-ash text-[10px] uppercase tracking-wider">
                    {new Date(evo.timestamp).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-cloud text-xs mt-0.5">
                    {evo.type === 'created' && 'Создано'}
                    {evo.type === 'modified' && 'Изменено'}
                    {evo.type === 'status_change' && `Статус: ${evo.note}`}
                    {evo.type === 'note_added' && evo.note}
                    {evo.type === 'connected' && 'Связано с другой идеей'}
                  </p>
                  {evo.snapshot && evo.type !== 'created' && (
                    <p className="text-ash text-xs mt-0.5 line-clamp-2 italic">"{evo.snapshot}"</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer hint */}
      <div className="p-3 border-t border-stone/40 text-center">
        <p className="text-ash text-[10px]">
          Нажмите на текст чтобы редактировать · Статус меняется через выпадающее меню
        </p>
      </div>
    </div>
  );
}
