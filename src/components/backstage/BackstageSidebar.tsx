import React from 'react';
import {
  ArrowLeft,
  Home,
  Info,
  FilePlus,
  FolderOpen,
  Save,
  Download,
  Printer,
  Share2,
  X,
  User,
  Sliders,
  Puzzle,
} from 'lucide-react';
import { BackstageSection } from '../../types/document';
import { useHoverTooltip } from '../shared/SidebarTooltip';

interface BackstageSidebarProps {
  activeSection: BackstageSection;
  onClose: () => void;
  onSelectSection: (id: BackstageSection) => void;
  onImmediateSave: () => void;
  onCloseDocument: () => void;
}

export const BackstageSidebar: React.FC<BackstageSidebarProps> = ({
  activeSection,
  onClose,
  onSelectSection,
  onImmediateSave,
  onCloseDocument,
}) => {
  const { getTooltipProps, renderTooltip } = useHoverTooltip();

  const navItems: {
    id: BackstageSection;
    label: string;
    tooltip: string;
    shortcut?: string;
    icon: React.ReactNode;
    isActionOnly?: boolean;
  }[] = [
    { id: 'home', label: 'Home', tooltip: 'Recent & pinned documents', icon: <Home className="w-4 h-4 text-sky-300" /> },
    { id: 'new', label: 'New', tooltip: 'Create a new document from template', icon: <FilePlus className="w-4 h-4 text-emerald-300" /> },
    { id: 'open', label: 'Open', tooltip: 'Browse and open existing documents', shortcut: 'Ctrl+O', icon: <FolderOpen className="w-4 h-4 text-amber-300" /> },
    { id: 'info', label: 'Info', tooltip: 'Document properties, stats & protection', icon: <Info className="w-4 h-4 text-cyan-300" /> },
    { id: 'save', label: 'Save', tooltip: 'Save current document', shortcut: 'Ctrl+S', icon: <Save className="w-4 h-4 text-blue-200" />, isActionOnly: true },
    { id: 'save_as', label: 'Save As', tooltip: 'Export or save a copy of this document', icon: <Download className="w-4 h-4 text-indigo-300" /> },
    { id: 'print', label: 'Print', tooltip: 'Print preview & page settings', shortcut: 'Ctrl+P', icon: <Printer className="w-4 h-4 text-teal-300" /> },
    { id: 'share', label: 'Share', tooltip: 'Share & distribute document', icon: <Share2 className="w-4 h-4 text-pink-300" /> },
  ];

  const bottomNavItems: {
    id: BackstageSection;
    label: string;
    tooltip: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'plugins', label: 'Plugins', tooltip: 'Browse, install & update plugins', icon: <Puzzle className="w-4 h-4 text-violet-300" /> },
    { id: 'account', label: 'Account', tooltip: 'User profile & theme account details', icon: <User className="w-4 h-4 text-amber-300" /> },
    { id: 'options', label: 'Options', tooltip: 'Signet Word settings & preferences', icon: <Sliders className="w-4 h-4 text-cyan-300" /> },
  ];

  return (
    <div className="w-48 bg-backstage-sidebar-bg flex flex-col justify-between py-4 px-2.5 border-r border-backstage-border shrink-0">
      <div>
        {/* Circular Back Button (←) - Authentically Styled */}
        <div className="px-2 mb-6">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-white/80 hover:border-white hover:bg-white/15 flex items-center justify-center text-white transition shadow-sm cursor-pointer"
            {...getTooltipProps('Return to document', { placement: 'right', shortcut: 'Esc' })}
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Primary Navigation Items */}
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'save') {
                    onImmediateSave();
                  } else {
                    onSelectSection(item.id);
                  }
                }}
                className={`w-full text-left px-3 py-2 rounded-md text-[13px] tracking-wide transition flex items-center gap-3 cursor-pointer ${
                  isActive
                    ? 'bg-backstage-sidebar-active text-white font-medium shadow-2xs'
                    : 'text-white/90 hover:bg-backstage-sidebar-hover hover:text-white'
                }`}
                {...getTooltipProps(item.tooltip, { placement: 'right', shortcut: item.shortcut })}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section (Close, Account, Options) */}
      <div className="pt-2">
        {/* Close Button Aligned to Bottom */}
        <button
          onClick={onCloseDocument}
          className="w-full text-left px-3 py-2 rounded-md text-[13px] tracking-wide transition flex items-center gap-3 cursor-pointer text-white/90 hover:bg-rose-500/20 hover:text-white mb-1"
          {...getTooltipProps('Close document', { placement: 'right' })}
        >
          <span className="shrink-0"><X className="w-4 h-4 text-rose-300" /></span>
          <span>Close</span>
        </button>

        <div className="h-px bg-white/25 mx-2 my-2" />

        <nav className="space-y-1">
          {bottomNavItems.map((item) => {
            const isActive = activeSection === item.id;
            const isOptions = item.id === 'options';
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`w-full text-left px-3 py-2 text-[13px] tracking-wide transition flex items-center gap-3 cursor-pointer ${
                  isOptions
                    ? isActive
                      ? 'border-2 border-white bg-backstage-sidebar-active text-white font-semibold rounded-md'
                      : 'border border-white/60 hover:border-white text-white/95 hover:bg-backstage-sidebar-hover rounded-md'
                    : isActive
                    ? 'bg-backstage-sidebar-active text-white font-medium rounded-md'
                    : 'text-white/90 hover:bg-backstage-sidebar-hover hover:text-white rounded-md'
                }`}
                {...getTooltipProps(item.tooltip, { placement: 'right' })}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="text-[10px] text-white/50 px-3 pt-3 flex items-center gap-1.5">
          <img src="/app-icon.png" alt="Signet Word" className="w-3.5 h-3.5 object-contain opacity-90" />
          <span>Signet Word</span>
        </div>
      </div>
      {renderTooltip()}
    </div>
  );
};
