import React, { useState } from 'react';
import {
  X,
  Search,
  Check,
  Smile,
  FileText,
  Folder,
  Save,
  Download,
  Upload,
  Printer,
  Calendar,
  Clock,
  Mail,
  Phone,
  MessageCircle,
  Share2,
  Bookmark,
  Heart,
  Star,
  ThumbsUp,
  Award,
  Zap,
  Globe,
  Lock,
  Unlock,
  Key,
  Shield,
  User,
  Users,
  Settings,
  Sliders,
  Bell,
  Camera,
  Video,
  Music,
  Headphones,
  Mic,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Cpu,
  Database,
  Cloud,
  Wifi,
  BarChart,
  PieChart,
  LineChart,
  TrendingUp,
  DollarSign,
  CreditCard,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Gift,
  CheckCircle,
  AlertCircle,
  Info,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Compass,
  MapPin,
  Flag,
  Sun,
  Moon,
  CloudRain,
  Feather,
  Book,
  GraduationCap,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { CustomColorsSection } from '../shared/CustomColorsSection';

export interface IconItem {
  name: string;
  category: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  svgPath?: string;
}

const ICONS_CATALOG: IconItem[] = [
  // Office & Productivity
  { name: 'File', category: 'Office', icon: FileText },
  { name: 'Folder', category: 'Office', icon: Folder },
  { name: 'Save', category: 'Office', icon: Save },
  { name: 'Download', category: 'Office', icon: Download },
  { name: 'Upload', category: 'Office', icon: Upload },
  { name: 'Print', category: 'Office', icon: Printer },
  { name: 'Calendar', category: 'Office', icon: Calendar },
  { name: 'Clock', category: 'Office', icon: Clock },
  { name: 'Book', category: 'Office', icon: Book },
  { name: 'Layers', category: 'Office', icon: Layers },
  { name: 'Bookmark', category: 'Office', icon: Bookmark },

  // Communication & Social
  { name: 'Mail', category: 'Communication', icon: Mail },
  { name: 'Phone', category: 'Communication', icon: Phone },
  { name: 'Chat', category: 'Communication', icon: MessageCircle },
  { name: 'Share', category: 'Communication', icon: Share2 },
  { name: 'Bell', category: 'Communication', icon: Bell },
  { name: 'Globe', category: 'Communication', icon: Globe },
  { name: 'Flag', category: 'Communication', icon: Flag },

  // Business & Analytics
  { name: 'Bar Chart', category: 'Business', icon: BarChart },
  { name: 'Pie Chart', category: 'Business', icon: PieChart },
  { name: 'Line Chart', category: 'Business', icon: LineChart },
  { name: 'Growth', category: 'Business', icon: TrendingUp },
  { name: 'Currency', category: 'Business', icon: DollarSign },
  { name: 'Credit Card', category: 'Business', icon: CreditCard },
  { name: 'Shopping Cart', category: 'Business', icon: ShoppingCart },
  { name: 'Shopping Bag', category: 'Business', icon: ShoppingBag },
  { name: 'Price Tag', category: 'Business', icon: Tag },
  { name: 'Briefcase', category: 'Business', icon: Briefcase },
  { name: 'Gift', category: 'Business', icon: Gift },

  // Technology & Devices
  { name: 'Monitor', category: 'Technology', icon: Monitor },
  { name: 'Smartphone', category: 'Technology', icon: Smartphone },
  { name: 'Tablet', category: 'Technology', icon: Tablet },
  { name: 'Laptop', category: 'Technology', icon: Laptop },
  { name: 'Processor', category: 'Technology', icon: Cpu },
  { name: 'Database', category: 'Technology', icon: Database },
  { name: 'Cloud', category: 'Technology', icon: Cloud },
  { name: 'Wifi', category: 'Technology', icon: Wifi },
  { name: 'Lightning', category: 'Technology', icon: Zap },
  { name: 'Sparkles', category: 'Technology', icon: Sparkles },

  // People & Interface
  { name: 'Smile', category: 'Interface', icon: Smile },
  { name: 'User', category: 'Interface', icon: User },
  { name: 'Team', category: 'Interface', icon: Users },
  { name: 'Heart', category: 'Interface', icon: Heart },
  { name: 'Star', category: 'Interface', icon: Star },
  { name: 'Like', category: 'Interface', icon: ThumbsUp },
  { name: 'Badge', category: 'Interface', icon: Award },
  { name: 'Settings', category: 'Interface', icon: Settings },
  { name: 'Sliders', category: 'Interface', icon: Sliders },
  { name: 'Lock', category: 'Interface', icon: Lock },
  { name: 'Unlock', category: 'Interface', icon: Unlock },
  { name: 'Key', category: 'Interface', icon: Key },
  { name: 'Shield', category: 'Interface', icon: Shield },
  { name: 'Check', category: 'Interface', icon: CheckCircle },
  { name: 'Alert', category: 'Interface', icon: AlertCircle },
  { name: 'Info', category: 'Interface', icon: Info },
  { name: 'Help', category: 'Interface', icon: HelpCircle },

  // Media & Arrows
  { name: 'Camera', category: 'Media', icon: Camera },
  { name: 'Video', category: 'Media', icon: Video },
  { name: 'Music', category: 'Media', icon: Music },
  { name: 'Audio', category: 'Media', icon: Headphones },
  { name: 'Microphone', category: 'Media', icon: Mic },
  { name: 'Arrow Right', category: 'Arrows', icon: ArrowRight },
  { name: 'Arrow Left', category: 'Arrows', icon: ArrowLeft },
  { name: 'Arrow Up', category: 'Arrows', icon: ArrowUp },
  { name: 'Arrow Down', category: 'Arrows', icon: ArrowDown },
  { name: 'Next', category: 'Arrows', icon: ChevronRight },
  { name: 'Compass', category: 'Arrows', icon: Compass },
  { name: 'Location', category: 'Arrows', icon: MapPin },
  { name: 'Sun', category: 'Nature', icon: Sun },
  { name: 'Moon', category: 'Nature', icon: Moon },
  { name: 'Rain', category: 'Nature', icon: CloudRain },
  { name: 'Feather', category: 'Nature', icon: Feather },
  { name: 'Education', category: 'Education', icon: GraduationCap },
];

const CATEGORIES = ['All', 'Office', 'Business', 'Communication', 'Technology', 'Interface', 'Media', 'Arrows', 'Nature'];

interface IconLibraryModalProps {
  onInsertIcon: (svgHtml: string) => void;
}

export const IconLibraryModal: React.FC<IconLibraryModalProps> = ({ onInsertIcon }) => {
  const { isIconLibraryOpen, setIconLibraryOpen } = useDocumentStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIconName, setSelectedIconName] = useState<string>('Smile');
  const [iconColor, setIconColor] = useState<string>('#185ABD');
  const [iconSize, setIconSize] = useState<number>(32);

  const previewSvgContainerRef = React.useRef<HTMLDivElement>(null);

  if (!isIconLibraryOpen) return null;

  const filteredIcons = ICONS_CATALOG.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleInsert = () => {
    let svgHtml = '';
    if (previewSvgContainerRef.current) {
      const svgEl = previewSvgContainerRef.current.querySelector('svg');
      if (svgEl) {
        const clone = svgEl.cloneNode(true) as SVGSVGElement;
        clone.setAttribute('width', '1.15em');
        clone.setAttribute('height', '1.15em');
        clone.style.width = '1.15em';
        clone.style.height = '1.15em';
        clone.style.display = 'inline-block';
        clone.style.verticalAlign = '-0.18em';
        clone.style.color = iconColor;
        clone.style.stroke = iconColor;
        svgHtml = clone.outerHTML;
      }
    }
    if (!svgHtml) {
      svgHtml = `<svg width="1.15em" height="1.15em" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 1.15em; height: 1.15em; display: inline-block; vertical-align: -0.18em;"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;
    }
    const initialFontSize = iconSize > 24 ? `${iconSize}px` : 'inherit';
    const iconSpan = `<span class="docx-inline-icon inline-block align-middle mx-1 cursor-pointer" contenteditable="false" style="display: inline-block; vertical-align: middle; line-height: 1; font-size: ${initialFontSize}; cursor: pointer;" data-icon="${selectedIconName}">${svgHtml}</span>&nbsp;`;
    onInsertIcon(iconSpan);
    setIconLibraryOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs select-none animate-in fade-in duration-100"
      onClick={() => setIconLibraryOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-300 rounded-lg shadow-2xl w-[640px] max-w-[95vw] h-[520px] text-slate-800 text-xs flex flex-col overflow-hidden"
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-slate-50 dark:bg-[#252526] dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full border border-blue-500 bg-blue-50 flex items-center justify-center">
              <Smile className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <span className="font-semibold text-slate-800 text-sm">Stock Icons Library</span>
          </div>
          <button
            onClick={() => setIconLibraryOpen(false)}
            className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Categories Bar */}
        <div className="p-3 border-b border-slate-200 space-y-2 bg-white dark:bg-[#1E1E1E] dark:border-slate-700">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search icons (e.g. smile, chart, mail, user, folder)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-blue-200"
            />
          </div>

          {/* Categories Pill list */}
          <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap transition cursor-pointer flex items-center gap-1 ${
                  selectedCategory === cat
                    ? 'bg-[#185ABD] text-white font-medium shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {selectedCategory === cat && <Check className="w-3 h-3 text-white" />}
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid & Preview Sidebar */}
        <div className="flex flex-1 overflow-hidden">
          {/* Icon Grid */}
          <div className="flex-1 p-3 overflow-y-auto grid grid-cols-6 gap-2">
            {filteredIcons.map((item) => {
              const IconComp = item.icon;
              const isSelected = selectedIconName === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setSelectedIconName(item.name)}
                  onDoubleClick={handleInsert}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-lg border transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 border-[#185ABD] ring-2 ring-[#185ABD]/30 font-medium'
                      : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  title={item.name}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1 right-1" />
                  )}
                  <IconComp className="w-6 h-6 text-slate-700" style={isSelected ? { color: iconColor } : {}} />
                  <span className="text-[10px] text-slate-500 mt-1 truncate max-w-full">{item.name}</span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Properties */}
          <div className="w-52 p-3 border-l border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#252526] flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-[11px] font-semibold text-slate-600 block">Selected Icon</span>

              {/* Preview Box */}
              <div
                ref={previewSvgContainerRef}
                className="w-full h-24 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border border-slate-200 rounded-lg shadow-2xs flex flex-col items-center justify-center"
              >
                {(() => {
                  const item = ICONS_CATALOG.find((i) => i.name === selectedIconName) || ICONS_CATALOG[0];
                  const Comp = item.icon;
                  return (
                    <>
                      <Comp style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }} />
                      <span className="text-[10px] text-slate-500 mt-1 font-medium">{item.name}</span>
                    </>
                  );
                })()}
              </div>

              {/* Color Tint */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                  Icon Color
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={iconColor}
                    onChange={(e) => setIconColor(e.target.value)}
                    className="w-7 h-7 p-0.5 border border-slate-300 dark:border-slate-700 rounded cursor-pointer bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100"
                  />
                  <div className="flex gap-1">
                    {['#185ABD', '#000000', '#C00000', '#2E7D32', '#7030A0', '#D97706'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setIconColor(c)}
                        className="w-4 h-6 rounded-xs border border-slate-300 hover:scale-110 transition"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                </div>
                <CustomColorsSection
                  currentColor={iconColor}
                  onSelectColor={(hex) => setIconColor(hex)}
                  editorTitle="Custom Icon Color"
                  swatchClassName="w-5 h-5"
                />
              </div>

              {/* Size */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                  Size: {iconSize}px
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {[20, 28, 36, 48].map((s) => (
                    <button
                      key={s}
                      onClick={() => setIconSize(s)}
                      className={`py-1 text-center border rounded text-[10px] font-mono cursor-pointer transition ${
                        iconSize === s ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold' : 'border-slate-200 bg-white'
                      }`}
                    >
                      {s}px
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 space-y-1.5">
              <button
                onClick={handleInsert}
                className="w-full py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white rounded font-medium shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Insert Icon</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
