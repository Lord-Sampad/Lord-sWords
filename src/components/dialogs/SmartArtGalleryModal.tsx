import React from 'react';
import { X, LayoutGrid, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { SmartArtLayoutType } from '../../types/document';

interface SmartArtGalleryModalProps {
  onSelectLayout?: (layout: SmartArtLayoutType) => void;
}

interface LayoutItem {
  id: SmartArtLayoutType;
  title: string;
  iconSvg: React.ReactNode;
}

export const SmartArtGalleryModal: React.FC<SmartArtGalleryModalProps> = ({ onSelectLayout }) => {
  const {
    isSmartArtGalleryOpen,
    setSmartArtGalleryOpen,
    smartArtLayout,
    setSmartArtLayout,
  } = useDocumentStore();

  if (!isSmartArtGalleryOpen) return null;

  const layouts: LayoutItem[] = [
    // 1. Basic List (3 boxes top, 2 boxes bottom)
    {
      id: 'basic_list',
      title: 'Basic List',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="4" y="4" width="14" height="12" rx="1.5" fill="#185ABD" />
          <rect x="23" y="4" width="14" height="12" rx="1.5" fill="#185ABD" />
          <rect x="42" y="4" width="14" height="12" rx="1.5" fill="#185ABD" />
          <rect x="13.5" y="22" width="14" height="12" rx="1.5" fill="#185ABD" />
          <rect x="32.5" y="22" width="14" height="12" rx="1.5" fill="#185ABD" />
        </svg>
      ),
    },
    // 2. Basic Process (3 horizontal blocks)
    {
      id: 'basic_process',
      title: 'Basic Process',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="5" y="14" width="13" height="13" rx="2" fill="#185ABD" />
          <line x1="18" y1="20.5" x2="23" y2="20.5" stroke="#185ABD" strokeWidth="2" />
          <rect x="23" y="14" width="13" height="13" rx="2" fill="#185ABD" />
          <line x1="36" y1="20.5" x2="41" y2="20.5" stroke="#185ABD" strokeWidth="2" />
          <rect x="41" y="14" width="13" height="13" rx="2" fill="#185ABD" />
        </svg>
      ),
    },
    // 3. Basic Cycle (5 circles in ring)
    {
      id: 'basic_cycle',
      title: 'Basic Cycle',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <circle cx="30" cy="21" r="14" stroke="#94A3B8" strokeWidth="1.5" fill="none" strokeDasharray="2,2" />
          <circle cx="30" cy="8" r="5" fill="#185ABD" />
          <circle cx="43" cy="17" r="5" fill="#185ABD" />
          <circle cx="38" cy="32" r="5" fill="#185ABD" />
          <circle cx="22" cy="32" r="5" fill="#185ABD" />
          <circle cx="17" cy="17" r="5" fill="#185ABD" />
        </svg>
      ),
    },
    // 4. Hierarchy (top root branching to 3 children)
    {
      id: 'hierarchy',
      title: 'Hierarchy',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="22" y="5" width="16" height="10" rx="1.5" fill="#185ABD" />
          <path d="M30 15 V 23 M13 23 H 47 M13 23 V 28 M30 23 V 28 M47 23 V 28" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="6" y="28" width="14" height="10" rx="1.5" fill="#185ABD" />
          <rect x="23" y="28" width="14" height="10" rx="1.5" fill="#185ABD" />
          <rect x="40" y="28" width="14" height="10" rx="1.5" fill="#185ABD" />
        </svg>
      ),
    },
    // 5. Basic Pyramid (triangle with 3 tiers)
    {
      id: 'basic_pyramid',
      title: 'Basic Pyramid',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <polygon points="30,5 37,16 23,16" fill="#185ABD" />
          <polygon points="22.5,17.5 37.5,17.5 44,27 16,27" fill="#2563EB" />
          <polygon points="15,28.5 45,28.5 50.5,37 9.5,37" fill="#3B82F6" />
        </svg>
      ),
    },
    // 6. Basic Radial (center circle with 4 surrounding satellites)
    {
      id: 'basic_radial',
      title: 'Basic Radial',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <line x1="30" y1="21" x2="30" y2="7" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="30" y1="21" x2="30" y2="35" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="30" y1="21" x2="16" y2="21" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="30" y1="21" x2="44" y2="21" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="30" cy="21" r="7" fill="#185ABD" />
          <circle cx="30" cy="7" r="4.5" fill="#2563EB" />
          <circle cx="30" cy="35" r="4.5" fill="#2563EB" />
          <circle cx="16" cy="21" r="4.5" fill="#2563EB" />
          <circle cx="44" cy="21" r="4.5" fill="#2563EB" />
        </svg>
      ),
    },
    // 7. Basic Matrix (2x2 grid of 4 squares)
    {
      id: 'basic_matrix',
      title: 'Basic Matrix',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="15" y="7" width="13" height="13" rx="2" fill="#185ABD" />
          <rect x="32" y="7" width="13" height="13" rx="2" fill="#2563EB" />
          <rect x="15" y="23" width="13" height="13" rx="2" fill="#3B82F6" />
          <rect x="32" y="23" width="13" height="13" rx="2" fill="#60A5FA" />
        </svg>
      ),
    },
    // 8. Basic Venn (3 overlapping circles)
    {
      id: 'basic_venn',
      title: 'Basic Venn',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <circle cx="25" cy="24" r="11" fill="#185ABD" opacity="0.65" stroke="#185ABD" strokeWidth="1" />
          <circle cx="35" cy="24" r="11" fill="#2563EB" opacity="0.65" stroke="#2563EB" strokeWidth="1" />
          <circle cx="30" cy="16" r="11" fill="#3B82F6" opacity="0.65" stroke="#3B82F6" strokeWidth="1" />
        </svg>
      ),
    },
  ];

  const handleSelect = (layoutId: SmartArtLayoutType) => {
    setSmartArtLayout(layoutId);
    onSelectLayout?.(layoutId);
    setSmartArtGalleryOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={() => setSmartArtGalleryOpen(false)}
    >
      {/* Modal Dialog in crisp White Mode */}
      <div
        className="bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-[#383838] rounded-xl shadow-2xl p-5 w-[460px] select-none animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: '0 20px 48px rgba(0, 0, 0, 0.16)' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-[#185ABD]">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 tracking-tight">
                Choose a SmartArt Layout
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Select a layout in white mode to instantly transform your graphic
              </p>
            </div>
          </div>
          <button
            onClick={() => setSmartArtGalleryOpen(false)}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1 rounded-md transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Column Grid in White Mode */}
        <div className="grid grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto p-0.5">
          {layouts.map((lo) => {
            const isSelected = smartArtLayout === lo.id;

            return (
              <button
                key={lo.id}
                onClick={() => handleSelect(lo.id)}
                className={`relative flex flex-col items-center justify-center p-3 rounded-lg border transition cursor-pointer group text-center ${
                  isSelected
                    ? 'bg-blue-50/90 border-[#185ABD] ring-2 ring-[#185ABD]/30 shadow-xs'
                    : 'bg-slate-50/80 border-slate-200 hover:bg-blue-50/40 hover:border-blue-300'
                }`}
              >
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1.5 right-1.5" />
                )}
                <div className="flex items-center justify-center h-12 w-full group-hover:scale-105 transition-transform">
                  {lo.iconSvg}
                </div>
                <span
                  className={`text-[11px] font-medium mt-1.5 transition ${
                    isSelected ? 'text-[#185ABD] font-bold' : 'text-slate-700 group-hover:text-[#185ABD]'
                  }`}
                >
                  {lo.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom footer button in White Mode */}
        <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end gap-2">
          <button
            onClick={() => setSmartArtGalleryOpen(false)}
            className="px-3.5 py-1.5 text-xs text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-200 transition cursor-pointer font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
