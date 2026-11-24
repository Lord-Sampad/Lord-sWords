import React, { useState } from 'react';
import { X, Image as ImageIcon, Search, Check, ExternalLink } from 'lucide-react';

interface StockImagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (imgHtml: string) => void;
}

interface StockPhoto {
  id: string;
  category: string;
  title: string;
  url: string;
  author: string;
}

const STOCK_PHOTOS: StockPhoto[] = [
  // Business
  {
    id: 'b1',
    category: 'Business',
    title: 'Modern Architecture & Glass Tower',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
    author: 'Sean Pollock',
  },
  {
    id: 'b2',
    category: 'Business',
    title: 'Executive Financial Charts & Laptop',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    author: 'Luke Chesser',
  },
  {
    id: 'b3',
    category: 'Business',
    title: 'Collaborative Team Conference',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
    author: 'Annie Spratt',
  },
  // Technology
  {
    id: 't1',
    category: 'Technology',
    title: 'Clean Minimal Workspace & Keyboard',
    url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
    author: 'Ilya Pavlov',
  },
  {
    id: 't2',
    category: 'Technology',
    title: 'Abstract Digital Circuit Network',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
    author: 'Alexandre Debiève',
  },
  {
    id: 't3',
    category: 'Technology',
    title: 'Modern Software Development Code',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    author: 'Florian Olivo',
  },
  // Nature
  {
    id: 'n1',
    category: 'Nature',
    title: 'Scenic Mountain Peaks at Sunrise',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    author: 'Kalen Emsley',
  },
  {
    id: 'n2',
    category: 'Nature',
    title: 'Tranquil Emerald Pine Forest',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80',
    author: 'Sebastian Unrau',
  },
  {
    id: 'n3',
    category: 'Nature',
    title: 'Ocean Coastal Waves & Sunset',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    author: 'Sean Oulashin',
  },
  // Minimal & Abstract
  {
    id: 'm1',
    category: 'Abstract',
    title: 'Fluid Gradient Pastel Waves',
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80',
    author: 'Pawel Czerwinski',
  },
  {
    id: 'm2',
    category: 'Abstract',
    title: 'Architectural Geometric Shadows',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
    author: 'Simone Hutsch',
  },
];

export const StockImagesModal: React.FC<StockImagesModalProps> = ({ isOpen, onClose, onInsert }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<StockPhoto | null>(STOCK_PHOTOS[0]);
  const [customUrl, setCustomUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'stock' | 'custom'>('stock');

  if (!isOpen) return null;

  const categories = ['All', 'Business', 'Technology', 'Nature', 'Abstract'];

  const filtered = STOCK_PHOTOS.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleInsert = () => {
    if (activeTab === 'custom') {
      if (!customUrl.trim()) return;
      const html = `<div class="doc-image-wrapper" style="text-align: center; margin: 16px 0;"><img src="${customUrl.trim()}" alt="Inserted Image" style="max-width: 100%; height: auto; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" /></div><p></p>`;
      onInsert(html);
      onClose();
      return;
    }

    if (selectedPhoto) {
      const html = `<div class="doc-image-wrapper" style="text-align: center; margin: 16px 0;"><img src="${selectedPhoto.url}" alt="${selectedPhoto.title}" style="max-width: 100%; height: auto; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" /><p style="font-size: 11px; color: #64748B; margin-top: 6px; font-style: italic;">Photo by ${selectedPhoto.author} via Unsplash</p></div><p></p>`;
      onInsert(html);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Insert Picture & Stock Photography</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 pt-2 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('stock')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t border-t border-x transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'stock' ? 'bg-white border-slate-200 text-[#185ABD]' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {activeTab === 'stock' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
            <span>Curated Stock Images</span>
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t border-t border-x transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'custom' ? 'bg-white border-slate-200 text-[#185ABD]' : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {activeTab === 'custom' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
            <span>Image from Web URL</span>
          </button>
        </div>

        {activeTab === 'stock' ? (
          <div>
            {/* Filter Bar */}
            <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 dark:bg-[#252526] dark:border-slate-700">
              <div className="flex items-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 text-xs rounded transition flex items-center gap-1 cursor-pointer ${
                      selectedCategory === cat ? 'bg-[#185ABD] text-white font-medium shadow-2xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {selectedCategory === cat && <Check className="w-3 h-3 text-white" />}
                    <span>{cat}</span>
                  </button>
                ))}
              </div>

              <div className="relative w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
                <input
                  type="text"
                  placeholder="Search pictures..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-7 pr-2.5 py-1 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                />
              </div>
            </div>

            {/* Photos Grid */}
            <div className="p-4 grid grid-cols-3 gap-3 max-h-[380px] overflow-y-auto">
              {filtered.map((photo) => {
                const isSelected = selectedPhoto?.id === photo.id;
                return (
                  <div
                    key={photo.id}
                    onClick={() => setSelectedPhoto(photo)}
                    className={`group relative rounded-md overflow-hidden border-2 cursor-pointer transition shadow-2xs ${
                      isSelected ? 'border-[#185ABD] ring-2 ring-[#185ABD]/40' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <div className="aspect-4/3 w-full bg-slate-200 overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                        loading="lazy"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white">
                      <span className="text-[11px] font-medium block truncate">{photo.title}</span>
                      <span className="text-[9px] text-white/70 block">By {photo.author}</span>
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-[#185ABD] text-white w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Custom Image from Web URL */
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paste any Image Web Address (URL):
              </label>
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:border-[#185ABD] outline-none"
              />
            </div>

            {customUrl && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded text-center dark:bg-[#252526] dark:border-slate-700">
                <span className="text-[11px] text-slate-500 block mb-2 font-medium">Image Preview:</span>
                <img
                  src={customUrl}
                  alt="Custom URL Preview"
                  className="max-h-48 mx-auto rounded shadow-sm border border-slate-200"
                  onError={(e) => {
                    // @ts-ignore
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
          <span className="text-xs text-slate-500">
            {activeTab === 'stock' && selectedPhoto
              ? `Selected: "${selectedPhoto.title}"`
              : 'Select a picture to insert into your document.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              disabled={activeTab === 'stock' ? !selectedPhoto : !customUrl.trim()}
              className="px-4 py-1.5 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] disabled:opacity-40 disabled:hover:bg-[#185ABD] text-white rounded shadow-sm flex items-center gap-1.5 transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Picture</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
