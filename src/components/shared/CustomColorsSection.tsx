import React from 'react';
import { Plus } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface CustomColorsSectionProps {
  currentColor?: string;
  onSelectColor: (hex: string) => void;
  onBeforeOpenEditor?: () => void;
  editorTitle?: string;
  swatchClassName?: string;
  preserveSelection?: boolean;
  className?: string;
  roundSwatches?: boolean;
}

export const CustomColorsSection: React.FC<CustomColorsSectionProps> = ({
  currentColor,
  onSelectColor,
  onBeforeOpenEditor,
  editorTitle = 'Custom Color',
  swatchClassName = 'w-5 h-5',
  preserveSelection = false,
  className = '',
  roundSwatches = false,
}) => {
  const customColors = useDocumentStore((s) => s.customColors);
  const openCustomColorEditor = useDocumentStore((s) => s.openCustomColorEditor);

  const guardMouseDown = (e: React.MouseEvent) => {
    if (preserveSelection) {
      e.preventDefault();
    }
    e.stopPropagation();
  };

  const normalizedCurrent = (currentColor || '').trim().toUpperCase();
  const radiusCls = roundSwatches ? 'rounded-full' : 'rounded-xs';

  return (
    <div
      className={`pt-1.5 mt-1.5 border-t border-slate-200 dark:border-slate-700 ${className}`}
      onMouseDown={guardMouseDown}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Custom
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {customColors.map((hex) => {
          const isSelected = normalizedCurrent === hex.toUpperCase();
          return (
            <button
              key={hex}
              type="button"
              onMouseDown={guardMouseDown}
              onClick={() => onSelectColor(hex)}
              style={{ backgroundColor: hex }}
              className={`${swatchClassName} ${radiusCls} border transition hover:scale-110 cursor-pointer shrink-0 ${
                isSelected
                  ? 'border-brand-primary ring-2 ring-brand-primary/40'
                  : 'border-slate-300 dark:border-slate-600'
              }`}
              title={`Custom: ${hex}`}
            />
          );
        })}
        <button
          type="button"
          onMouseDown={guardMouseDown}
          onClick={() => {
            onBeforeOpenEditor?.();
            openCustomColorEditor({
              initialColor: currentColor,
              title: editorTitle,
              onApply: onSelectColor,
            });
          }}
          className={`${swatchClassName} ${radiusCls} border border-dashed border-slate-400 dark:border-slate-500 bg-slate-50 dark:bg-slate-800 hover:bg-brand-primary/10 hover:border-brand-primary text-slate-600 dark:text-slate-300 hover:text-brand-primary flex items-center justify-center transition cursor-pointer shrink-0`}
          title="Add custom color"
          aria-label="Add custom color"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
