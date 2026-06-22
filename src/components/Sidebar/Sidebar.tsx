import React, { useState } from 'react';
import type { Stats } from '../../shared/types';
import { FiChevronLeft, FiChevronRight, FiSearch, FiFilter } from 'react-icons/fi';

interface Props {
  stats: Stats | null;
  filterStatus: string | null;
  filterType: string | null;
  onFilterStatus: (status: string | null) => void;
  onFilterType: (type: string | null) => void;
  searchQuery: string;
  onSearch: (query: string) => void;
}

const STATUS_INFO: Record<string, { icon: string; label: string; color: string }> = {
  seed: { icon: '🌱', label: 'Семена', color: 'status-seed' },
  growing: { icon: '🌿', label: 'Ростки', color: 'status-growing' },
  blooming: { icon: '🌸', label: 'Цветы', color: 'status-blooming' },
  dormant: { icon: '💤', label: 'Спящие', color: 'status-dormant' },
  harvested: { icon: '🌾', label: 'Урожай', color: 'status-harvested' },
};

const TYPE_INFO: Record<string, { icon: string; label: string }> = {
  thought: { icon: '💭', label: 'Мысли' },
  observation: { icon: '👁', label: 'Наблюдения' },
  project: { icon: '🔧', label: 'Проекты' },
  question: { icon: '❓', label: 'Вопросы' },
  dream: { icon: '✨', label: 'Мечты' },
  reference: { icon: '📎', label: 'Ссылки' },
};

export default function Sidebar({ stats, filterStatus, filterType, onFilterStatus, onFilterType, searchQuery, onSearch }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="fixed left-0 top-0 bottom-0 w-12 glass border-r border-stone/40 z-30 flex flex-col items-center py-4">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg hover:bg-stone/40 text-ash hover:text-snow transition-colors"
        >
          <FiChevronRight size={16} />
        </button>
        {stats && (
          <div className="mt-4 space-y-3 text-center">
            <div>
              <p className="text-bloom text-lg font-bold">{stats.totalIdeas}</p>
              <p className="text-ash text-[8px] uppercase">всего</p>
            </div>
            <div>
              <p className="text-petal text-lg font-bold">{stats.totalConnections}</p>
              <p className="text-ash text-[8px] uppercase">связей</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed left-0 top-0 bottom-0 w-64 glass border-r border-stone/40 z-30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-stone/40">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌱</span>
          <div>
            <h1 className="text-snow text-sm font-semibold">Сад идей</h1>
            <p className="text-ash text-[10px]">Исследуйте свои мысли</p>
          </div>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          className="p-1.5 rounded-lg hover:bg-stone/40 text-ash hover:text-snow transition-colors"
        >
          <FiChevronLeft size={14} />
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-stone/40">
        <div className="relative">
          <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearch(e.target.value)}
            placeholder="Найти идею..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone/20 border border-stone/30 text-snow text-xs placeholder-ash focus:outline-none focus:border-sprout/40 transition-colors"
          />
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="p-3 border-b border-stone/40">
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded-xl bg-stone/15">
              <p className="text-bloom text-lg font-bold">{stats.totalIdeas}</p>
              <p className="text-ash text-[9px] uppercase tracking-wider">идей</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-stone/15">
              <p className="text-petal text-lg font-bold">{stats.totalConnections}</p>
              <p className="text-ash text-[9px] uppercase tracking-wider">связей</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-stone/15">
              <p className="text-sun text-lg font-bold">{stats.totalInsights}</p>
              <p className="text-ash text-[9px] uppercase tracking-wider">инсайтов</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Status filter */}
        <div>
          <p className="text-ash text-[10px] font-medium uppercase tracking-wider mb-2 flex items-center gap-1">
            <FiFilter size={10} /> По статусу
          </p>
          <div className="space-y-0.5">
            {Object.entries(STATUS_INFO).map(([key, info]) => (
              <button
                key={key}
                onClick={() => onFilterStatus(filterStatus === key ? null : key)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  filterStatus === key
                    ? 'bg-stone/40 text-snow'
                    : 'hover:bg-stone/20 text-cloud'
                }`}
              >
                <span>{info.icon}</span>
                <span className={info.color}>{info.label}</span>
                <span className="ml-auto text-ash text-[10px]">
                  {(stats?.ideasByStatus as Record<string, number>)?.[key] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Type filter */}
        <div>
          <p className="text-ash text-[10px] font-medium uppercase tracking-wider mb-2">По типу</p>
          <div className="space-y-0.5">
            {Object.entries(TYPE_INFO).map(([key, info]) => (
              <button
                key={key}
                onClick={() => onFilterType(filterType === key ? null : key)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  filterType === key
                    ? 'bg-stone/40 text-snow'
                    : 'hover:bg-stone/20 text-cloud'
                }`}
              >
                <span>{info.icon}</span>
                <span>{info.label}</span>
                <span className="ml-auto text-ash text-[10px]">
                  {(stats?.ideasByType as Record<string, number>)?.[key] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Top tags */}
        {stats && stats.topTags.length > 0 && (
          <div>
            <p className="text-ash text-[10px] font-medium uppercase tracking-wider mb-2">Популярные теги</p>
            <div className="flex flex-wrap gap-1">
              {stats.topTags.map(({ tag, count }) => (
                <span key={tag} className="tag">
                  {tag} <span className="text-bloom/40 ml-0.5">{count}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-stone/40">
        <p className="text-ash text-[9px] text-center">
          Нажмите <span className="kbd">Space</span> чтобы посадить идею
        </p>
      </div>
    </div>
  );
}
