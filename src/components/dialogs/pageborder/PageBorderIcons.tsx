import React from 'react';

// --- Bespoke SVG Icons for Edge Controls ---
export const TopBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2" y1="2.5" x2="14" y2="2.5" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

export const BottomBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2" y1="13.5" x2="14" y2="13.5" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

export const LeftBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2.5" y1="2" x2="2.5" y2="14" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

export const RightBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="13.5" y1="2" x2="13.5" y2="14" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

// --- Setting Preset Icons ---
export const NonePresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="4" y1="24" x2="20" y2="4" stroke="#EF4444" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const BoxPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.75" />
    <line x1="6" y1="7" x2="18" y2="7" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="11" x2="15" y2="11" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="15" x2="18" y2="15" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const ShadowPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="6" y="5.5" width="16" height="20.5" rx="1" fill="#64748B" />
    <rect x="2.5" y="2.5" width="16.5" height="20.5" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
    <line x1="5.5" y1="6.5" x2="16" y2="6.5" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="5.5" y1="10" x2="13.5" y2="10" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const ThreeDPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
    <rect x="4.5" y="4.5" width="15" height="19" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
    <line x1="7" y1="8" x2="17" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="12" x2="14" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const CustomPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="2.5" y1="2.5" x2="21.5" y2="2.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="2.5" y1="2.5" x2="2.5" y2="25.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="21.5" y1="2.5" x2="21.5" y2="25.5" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="2.5" y1="25.5" x2="21.5" y2="25.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="6" y1="8" x2="18" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="12" x2="14" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const ArtPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.25" />
    <circle cx="5" cy="5" r="1.5" fill="#F59E0B" />
    <circle cx="19" cy="5" r="1.5" fill="#F59E0B" />
    <circle cx="5" cy="23" r="1.5" fill="#F59E0B" />
    <circle cx="19" cy="23" r="1.5" fill="#F59E0B" />
    <line x1="6.5" y1="8.5" x2="17.5" y2="8.5" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6.5" y1="12" x2="14.5" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

// Standard Office Color Swatches
export const OFFICE_COLORS = [
  { label: 'Automatic (Black)', value: '#000000' },
  { label: 'Office Blue', value: '#185ABD' },
  { label: 'Excel Green', value: '#107C41' },
  { label: 'PowerPoint Orange', value: '#D83B01' },
  { label: 'Crimson Red', value: '#DC2626' },
  { label: 'Royal Purple', value: '#7C3AED' },
  { label: 'Amber Gold', value: '#D97706' },
  { label: 'Slate Gray', value: '#64748B' },
  { label: 'Dark Navy', value: '#0F172A' },
];
