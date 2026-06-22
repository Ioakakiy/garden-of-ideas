import React from 'react';
import type { Insight } from '../../shared/types';
import { FiX, FiZap, FiGitBranch, FiCpu, FiHelpCircle, FiRefreshCw } from 'react-icons/fi';

interface Props {
  insights: Insight[];
  onDismiss: (id: string) => void;
  onSelectIdea: (id: string) => void;
}

const INSIGHT_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; label: string }> = {
  pattern: {
    icon: <FiCpu size={14} />,
    color: 'text-petal',
    bg: 'bg-petal/10',
    label: 'Закономерность',
  },
  connection: {
    icon: <FiGitBranch size={14} />,
    color: 'text-bloom',
    bg: 'bg-bloom/10',
    label: 'Связь',
  },
  experiment: {
    icon: <FiZap size={14} />,
    color: 'text-sun',
    bg: 'bg-sun/10',
    label: 'Эксперимент',
  },
  mvp: {
    icon: <FiZap size={14} />,
    color: 'text-petal',
    bg: 'bg-petal/10',
    label: 'MVP',
  },
  question: {
    icon: <FiHelpCircle size={14} />,
    color: 'text-mist',
    bg: 'bg-mist/10',
    label: 'Вопрос',
  },
  dormancy_warning: {
    icon: <FiRefreshCw size={14} />,
    color: 'text-ash',
    bg: 'bg-ash/10',
    label: 'Забытая идея',
  },
  resurrection: {
    icon: <FiRefreshCw size={14} />,
    color: 'text-bloom',
    bg: 'bg-bloom/10',
    label: 'Воскрешение',
  },
};

export default function InsightCards({ insights, onDismiss, onSelectIdea }: Props) {
  if (insights.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-30 w-80 space-y-2">
      {insights.slice(0, 3).map((insight, i) => {
        const config = INSIGHT_CONFIG[insight.type] || INSIGHT_CONFIG.pattern;
        return (
          <div
            key={insight.id}
            className="insight-card rounded-xl p-3 animate-slide-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start gap-2">
              <div className={`p-1.5 rounded-lg ${config.bg} ${config.color} shrink-0`}>
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`text-[10px] font-medium uppercase tracking-wider ${config.color}`}>
                    {config.label}
                  </span>
                </div>
                <p className="text-cloud text-xs leading-relaxed">{insight.content}</p>

                {insight.idea_ids.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {insight.idea_ids.slice(0, 2).map(id => (
                      <button
                        key={id}
                        onClick={() => onSelectIdea(id)}
                        className="text-[10px] text-bloom/60 hover:text-bloom transition-colors underline underline-offset-2"
                      >
                        {id.slice(0, 8)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => onDismiss(insight.id)}
                className="p-1 rounded-lg hover:bg-stone/40 text-ash hover:text-snow transition-colors shrink-0"
              >
                <FiX size={12} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
