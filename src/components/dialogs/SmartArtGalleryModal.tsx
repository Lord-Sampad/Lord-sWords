import React from 'react';
import { X } from 'lucide-react';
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
    isSmartArtActive,
  } = useDocumentStore();

  if (!isSmartArtGalleryOpen) return null;

  const layouts: LayoutItem[] = [
    // 1. Basic List (3 boxes top, 2 boxes bottom)
    {
      id: 'basic_list',
      title: 'Basic List',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="4" y="4" width="14" height="12" rx="1.5" fill="#1B6E96" />
          <rect x="23" y="4" width="14" height="12" rx="1.5" fill="#1B6E96" />
          <rect x="42" y="4" width="14" height="12" rx="1.5" fill="#1B6E96" />
          <rect x="13.5" y="22" width="14" height="12" rx="1.5" fill="#1B6E96" />
          <rect x="32.5" y="22" width="14" height="12" rx="1.5" fill="#1B6E96" />
        </svg>
      ),
    },
    // 2. Basic Process (3 horizontal blocks)
    {
      id: 'basic_process',
      title: 'Basic Process',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="5" y="14" width="13" height="13" rx="2" fill="#1B6E96" />
          <line x1="18" y1="20.5" x2="23" y2="20.5" stroke="#1B6E96" stroke-width="2" />
          <rect x="23" y="14" width="13" height="13" rx="2" fill="#1B6E96" />
          <line x1="36" y1="20.5" x2="41" y2="20.5" stroke="#1B6E96" stroke-width="2" />
          <rect x="41" y="14" width="13" height="13" rx="2" fill="#1B6E96" />
        </svg>
      ),
    },
    // 3. Basic Cycle (5 circles in ring)
    {
      id: 'basic_cycle',
      title: 'Basic Cycle',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <circle cx="30" cy="21" r="14" stroke="#475569" stroke-width="1.5" fill="none" />
          <circle cx="30" cy="8" r="5.5" fill="#1B6E96" />
          <circle cx="43" cy="17" r="5.5" fill="#1B6E96" />
          <circle cx="38" cy="32" r="5.5" fill="#1B6E96" />
          <circle cx="22" cy="32" r="5.5" fill="#1B6E96" />
          <circle cx="17" cy="17" r="5.5" fill="#1B6E96" />
        </svg>
      ),
    },
    // 4. Hierarchy (top root branching to 3 children)
    {
      id: 'hierarchy',
      title: 'Hierarchy',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="22" y="5" width="16" height="10" rx="1.5" fill="#1B6E96" />
          <path d="M30 15 V 23 M13 23 H 47 M13 23 V 28 M30 23 V 28 M47 23 V 28" stroke="#94A3B8" stroke-width="1.5" />
          <rect x="6" y="28" width="14" height="10" rx="1.5" fill="#1B6E96" />
          <rect x="23" y="28" width="14" height="10" rx="1.5" fill="#1B6E96" />
          <rect x="40" y="28" width="14" height="10" rx="1.5" fill="#1B6E96" />
        </svg>
      ),
    },
    // 5. Basic Pyramid (triangle with 3 tiers)
    {
      id: 'basic_pyramid',
      title: 'Basic Pyramid',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          {/* Outer triangle outline */}
          <polygon points="30,4 52,38 8,38" fill="none" stroke="#FFFFFF" stroke-width="1.5" />
          {/* Top tier */}
          <polygon points="30,5 37,16 23,16" fill="#1B6E96" />
          {/* Middle tier */}
          <polygon points="22.5,17.5 37.5,17.5 44,27 16,27" fill="#1B6E96" />
          {/* Bottom tier */}
          <polygon points="15,28.5 45,28.5 50.5,37 9.5,37" fill="#1B6E96" />
        </svg>
      ),
    },
    // 6. Basic Radial (center circle with 4 surrounding satellites)
    {
      id: 'basic_radial',
      title: 'Basic Radial',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <line x1="30" y1="21" x2="30" y2="7" stroke="#94A3B8" stroke-width="1.5" />
          <line x1="30" y1="21" x2="30" y2="35" stroke="#94A3B8" stroke-width="1.5" />
          <line x1="30" y1="21" x2="16" y2="21" stroke="#94A3B8" stroke-width="1.5" />
          <line x1="30" y1="21" x2="44" y2="21" stroke="#94A3B8" stroke-width="1.5" />
          <circle cx="30" cy="21" r="7" fill="#1B6E96" />
          <circle cx="30" cy="7" r="4.5" fill="#1B6E96" />
          <circle cx="30" cy="35" r="4.5" fill="#1B6E96" />
          <circle cx="16" cy="21" r="4.5" fill="#1B6E96" />
          <circle cx="44" cy="21" r="4.5" fill="#1B6E96" />
        </svg>
      ),
    },
    // 7. Basic Matrix (2x2 grid of 4 squares)
    {
      id: 'basic_matrix',
      title: 'Basic Matrix',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <rect x="15" y="7" width="13" height="13" rx="2" fill="#1B6E96" />
          <rect x="32" y="7" width="13" height="13" rx="2" fill="#1B6E96" />
          <rect x="15" y="23" width="13" height="13" rx="2" fill="#1B6E96" />
          <rect x="32" y="23" width="13" height="13" rx="2" fill="#1B6E96" />
        </svg>
      ),
    },
    // 8. Basic Venn (3 overlapping circles)
    {
      id: 'basic_venn',
      title: 'Basic Venn',
      iconSvg: (
        <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
          <circle cx="25" cy="24" r="11" fill="#1B6E96" opacity="0.65" stroke="#1B6E96" stroke-width="1" />
          <circle cx="35" cy="24" r="11" fill="#1B6E96" opacity="0.65" stroke="#1B6E96" stroke-width="1" />
          <circle cx="30" cy="16" r="11" fill="#1B6E96" opacity="0.65" stroke="#1B6E96" stroke-width="1" />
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs animate-in fade-in duration-100">
      <div
        className="bg-[#1C1C1D] text-white border border-[#333333] rounded-xl shadow-2xl p-5 w-[420px] select-none"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#2C2C2D]">
          <div>
            <h3 className="font-semibold text-sm text-zinc-100 tracking-tight">
              Choose a SmartArt Graphic
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Select a graphic layout to visually communicate information
            </p>
          </div>
          <button
            onClick={() => setSmartArtGalleryOpen(false)}
            className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Column Grid matching image_cbc277e9.png */}
        <div className="grid grid-cols-3 gap-2.5">
          {layouts.map((lo) => {
            const isSelected = smartArtLayout === lo.id;

            return (
              <button
                key={lo.id}
                onClick={() => handleSelect(lo.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition cursor-pointer group text-center ${
                  isSelected
                    ? 'bg-[#263554] border-blue-500 ring-2 ring-blue-500/40'
                    : 'bg-[#222223] border-[#2F2F30] hover:bg-[#2A2A2C] hover:border-[#444446]'
                }`}
              >
                <div className="flex items-center justify-center h-12 w-full group-hover:scale-105 transition-transform">
                  {lo.iconSvg}
                </div>
                <span
                  className={`text-[11px] font-medium mt-1.5 transition ${
                    isSelected ? 'text-blue-300 font-semibold' : 'text-zinc-300 group-hover:text-white'
                  }`}
                >
                  {lo.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom footer button */}
        <div className="mt-4 pt-3 border-t border-[#2C2C2D] flex justify-end gap-2">
          <button
            onClick={() => setSmartArtGalleryOpen(false)}
            className="px-3 py-1.5 text-xs text-zinc-300 hover:text-white bg-[#2A2A2C] hover:bg-[#343436] rounded border border-[#3A3A3C] transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
