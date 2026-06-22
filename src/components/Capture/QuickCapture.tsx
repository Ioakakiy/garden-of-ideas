import React, { useState, useEffect, useRef } from 'react';
import type { IdeaType } from '../../shared/types';
import { FiSend, FiX, FiMic, FiLink, FiImage, FiFileText } from 'react-icons/fi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { content: string; type?: IdeaType; parent_id?: string }) => Promise<void>;
  parentId?: string;
}

const TYPE_OPTIONS: Array<{ value: IdeaType; label: string; icon: string }> = [
  { value: 'thought', label: 'Мысль', icon: '💭' },
  { value: 'observation', label: 'Наблюдение', icon: '👁' },
  { value: 'project', label: 'Проект', icon: '🔧' },
  { value: 'question', label: 'Вопрос', icon: '❓' },
  { value: 'dream', label: 'Мечта', icon: '✨' },
  { value: 'reference', label: 'Ссылка', icon: '📎' },
];

export default function QuickCapture({ isOpen, onClose, onSubmit, parentId }: Props) {
  const [content, setContent] = useState('');
  const [selectedType, setSelectedType] = useState<IdeaType>('thought');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
    if (!isOpen) {
      setContent('');
      setSelectedType('thought');
      setShowTypePicker(false);
    }
  }, [isOpen]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [content]);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSubmit({ content: content.trim(), type: selectedType, parent_id: parentId });
      onClose();
    } catch (err) {
      console.error('Failed to capture idea:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-xl glass rounded-2xl shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone/40">
          <div className="flex items-center gap-2">
            <span className="text-lg">🌱</span>
            <span className="text-snow font-medium text-sm">Посадить мысль</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone/40 text-ash hover:text-snow transition-colors"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Что вы думаете?"
            className="capture-input w-full rounded-xl px-4 py-3 text-snow placeholder-ash resize-none font-sans text-sm leading-relaxed"
            rows={3}
          />

          {/* Type picker */}
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setShowTypePicker(!showTypePicker)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone/30 hover:bg-stone/50 text-cloud text-xs transition-colors"
            >
              <span>{TYPE_OPTIONS.find(t => t.value === selectedType)?.icon}</span>
              <span>{TYPE_OPTIONS.find(t => t.value === selectedType)?.label}</span>
            </button>

            <div className="flex-1" />

            <div className="flex items-center gap-1 text-ash">
              <button className="p-1.5 rounded-lg hover:bg-stone/40 hover:text-snow transition-colors" title="Добавить ссылку">
                <FiLink size={14} />
              </button>
              <button className="p-1.5 rounded-lg hover:bg-stone/40 hover:text-snow transition-colors" title="Добавить изображение">
                <FiImage size={14} />
              </button>
              <button className="p-1.5 rounded-lg hover:bg-stone/40 hover:text-snow transition-colors" title="Добавить файл">
                <FiFileText size={14} />
              </button>
            </div>
          </div>

          {/* Type dropdown */}
          {showTypePicker && (
            <div className="mt-2 p-2 glass rounded-xl animate-slide-up">
              <div className="grid grid-cols-3 gap-1">
                {TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setSelectedType(opt.value); setShowTypePicker(false); }}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedType === opt.value
                        ? 'bg-sprout/20 text-bloom'
                        : 'hover:bg-stone/40 text-cloud'
                    }`}
                  >
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-stone/40">
          <div className="flex items-center gap-2 text-ash text-xs">
            <span className="kbd">Ctrl</span>
            <span>+</span>
            <span className="kbd">Enter</span>
            <span className="ml-1">чтобы посадить</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              content.trim() && !isSubmitting
                ? 'bg-sprout hover:bg-bloom/80 text-night shadow-lg shadow-sprout/20'
                : 'bg-stone/40 text-ash cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <span className="animate-pulse-soft">🌱</span>
            ) : (
              <FiSend size={14} />
            )}
            <span>{isSubmitting ? 'Сажаю...' : 'Посадить'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
