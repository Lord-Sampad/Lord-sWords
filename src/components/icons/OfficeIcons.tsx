import React from 'react';

// ================= TABLE DESIGN HELPER ICONS =================
export const TableOptionIcon: React.FC<{
  type: 'header' | 'total' | 'bandedRows' | 'firstCol' | 'lastCol' | 'bandedCols';
  checked: boolean;
}> = ({ type, checked }) => {
  const activeColor = '#0078D4';
  const inactiveColor = '#CBD5E1';
  return (
    <svg width="18" height="15" viewBox="0 0 18 15" className="shrink-0">
      <rect x="0.5" y="0.5" width="17" height="14" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" rx="0.5" />
      <line x1="6" y1="0.5" x2="6" y2="14.5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="12" y1="0.5" x2="12" y2="14.5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="0.5" y1="5" x2="17.5" y2="5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="0.5" y1="10" x2="17.5" y2="10" stroke="#CBD5E1" strokeWidth="0.6" />
      {type === 'header' && (
        <rect x="0.5" y="0.5" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'total' && (
        <rect x="0.5" y="10" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'bandedRows' && (
        <>
          <rect x="0.5" y="0.5" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
          <rect x="0.5" y="10" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
        </>
      )}
      {type === 'firstCol' && (
        <rect x="0.5" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'lastCol' && (
        <rect x="12" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'bandedCols' && (
        <>
          <rect x="0.5" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
          <rect x="12" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
        </>
      )}
    </svg>
  );
};

// ================= TABLE STYLE THUMBNAIL ICONS =================
export const PlainGridThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="0.8" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#333333" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#333333" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#333333" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#333333" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#333333" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#333333" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#333333" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const LightShadingThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#CBD5E1" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const LightGridThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#94A3B8" strokeWidth="0.7" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#64748B" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const HorizontalRulesThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <line x1="0" y1="1" x2="46" y2="1" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="31" x2="46" y2="31" stroke="#333333" strokeWidth="1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#333333" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const HeaderFirstColThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <line x1="0" y1="1" x2="46" y2="1" stroke="#333333" strokeWidth="1.2" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="1.2" />
    <line x1="12" y1="0" x2="12" y2="32" stroke="#333333" strokeWidth="1.2" />
    <line x1="12" y1="13" x2="46" y2="13" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="12" y1="19" x2="46" y2="19" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="12" y1="25" x2="46" y2="25" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="23" y1="7" x2="23" y2="32" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="34" y1="7" x2="34" y2="32" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2 1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="2" y1={y} x2="9" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="15" y1={y} x2="20" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#64748B" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

// ================= CUSTOM OFFICE RIBBON ICONS =================
export const ArtistPaletteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.18 1.16-.18 1.16-.71v-1.12c0-.72.58-1.3 1.3-1.3h1.8c4.42 0 8-3.58 8-8 0-5.52-4.48-10-9.1-10.37z"
      fill="#FFFFFF"
      stroke="#605E5C"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="6.5" cy="11.5" r="1.6" fill="#E81123" />
    <circle cx="9" cy="6.5" r="1.6" fill="#FF8C00" />
    <circle cx="14.5" cy="6.5" r="1.6" fill="#107C41" />
    <circle cx="17.5" cy="11" r="1.6" fill="#0078D4" />
    <ellipse cx="14" cy="15" rx="1.6" ry="1.2" fill="#605E5C" />
  </svg>
);

export const CellShadingIcon: React.FC<{ color?: string }> = ({ color }) => (
  <div className="flex flex-col items-center">
    <svg width="22" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path
        d="M19.35 10.04L13.96 4.65c-.78-.78-2.05-.78-2.83 0L3.71 12.07c-.78.78-.78 2.05 0 2.83l5.66 5.66c.78.78 2.05.78 2.83 0l7.15-7.15c.78-.79.78-2.05 0-2.84l-.001-.53z"
        fill="#FFFFFF"
        stroke="#605E5C"
        strokeWidth="1.5"
      />
      <path d="M5.12 10.66L14.31 1.47" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 12c0 2-2 4-2 4s-2-2-2-4 1-3 2-3 2 1 2 3z" fill="#0078D4" />
    </svg>
    <div
      className="w-5 h-1.5 mt-0.5 rounded-xs border border-slate-400"
      style={{ backgroundColor: color || '#0078D4' }}
    />
  </div>
);

export const InsertRowAboveIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="7" width="14" height="9" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="11.5" x2="16" y2="11.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="9" y1="7" x2="9" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="2" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 1L6.5 3.5h5L9 1z" fill="#107C41" />
  </svg>
);

export const InsertRowBelowIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="14" height="9" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="6.5" x2="16" y2="6.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="9" y1="2" x2="9" y2="11" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="12.5" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 17L6.5 14.5h5L9 17z" fill="#107C41" />
  </svg>
);

export const InsertColLeftIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="7" y="2" width="9" height="14" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="7" y1="9" x2="16" y2="9" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="11.5" y1="2" x2="11.5" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M1 9L3.5 6.5v5L1 9z" fill="#107C41" />
  </svg>
);

export const InsertColRightIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="9" height="14" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="9" x2="11" y2="9" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="6.5" y1="2" x2="6.5" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="12.5" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M17 9L14.5 6.5v5L17 9z" fill="#107C41" />
  </svg>
);

export const DeleteTableMenuIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="14" height="14" rx="1" stroke="#605E5C" strokeWidth="1.4" fill="#FFFFFF" />
    <line x1="3" y1="10" x2="17" y2="10" stroke="#CBD5E1" strokeWidth="1" />
    <line x1="10" y1="4" x2="10" y2="18" stroke="#CBD5E1" strokeWidth="1" />
    <circle cx="17.5" cy="17.5" r="5.5" fill="#D83B01" stroke="#FFFFFF" strokeWidth="1.5" />
    <path d="M15.5 15.5l4 4M19.5 15.5l-4 4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const BlankPageIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M14 3v5h5" stroke="#605E5C" strokeWidth="1.2" fill="none" />
    <circle cx="12" cy="13" r="3.5" fill="#0078D4" opacity="0.15" />
    <path d="M12 11.2v3.6M10.2 13h3.6" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const TextBoxIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="#0078D4" strokeWidth="1.5" strokeDasharray="3 2" fill="#F8FAFC" />
    <text x="12" y="16" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#185ABD" fontFamily="serif">A</text>
  </svg>
);

export const WordArtIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <text x="4" y="19" fontSize="19" fontWeight="900" fill="url(#wordArtGrad)" fontFamily="Arial, sans-serif" fontStyle="italic">A</text>
    <defs>
      <linearGradient id="wordArtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#185ABD" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);

export const PageBreakIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M4 5h16v2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4 5v2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M3 12h18" stroke="#0078D4" strokeWidth="1.75" strokeDasharray="3 2" strokeLinecap="round" />
    <path d="M4 19h16v-2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4 19v-2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const TableGridIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="3" width="18" height="18" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#F8FAFC" />
    <line x1="3" y1="9" x2="21" y2="9" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="3" y1="15" x2="21" y2="15" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="9" y1="3" x2="9" y2="21" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="3" x2="15" y2="21" stroke="#605E5C" strokeWidth="1.2" />
  </svg>
);

export const PictureIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M3 16l5-5 4 4 3-3 6 6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-4z" fill="#0078D4" opacity="0.85" />
    <circle cx="16" cy="9" r="1.75" fill="#D83B01" />
  </svg>
);

export const DrawingIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <ellipse cx="10" cy="11" rx="6.5" ry="6.5" stroke="#605E5C" strokeWidth="1.5" fill="none" />
    <path d="M12 17l7-7a1.5 1.5 0 00-2.12-2.12l-7 7L9 18l3-1z" fill="#0078D4" stroke="#005A9E" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M9 18l1.5-3.5L14 11" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const LinkChainIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M10 13a4.5 4.5 0 006.36 0l2.83-2.83a4.5 4.5 0 00-6.36-6.36L11.5 5.14" stroke="#605E5C" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M14 11a4.5 4.5 0 00-6.36 0L4.81 13.83a4.5 4.5 0 006.36 6.36L12.5 18.86" stroke="#605E5C" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const BookmarksIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.6" fill="#FFFFFF" strokeLinejoin="round" />
  </svg>
);

export const OnlineVideoIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="2" y="4" width="16" height="13" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <line x1="2" y1="7.5" x2="5" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="2" y1="13.5" x2="5" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="7.5" x2="18" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="13.5" x2="18" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <circle cx="17.5" cy="16.5" r="4.5" stroke="#0078D4" strokeWidth="1.3" fill="#FFFFFF" />
    <ellipse cx="17.5" cy="16.5" rx="1.8" ry="4.5" stroke="#0078D4" strokeWidth="1" />
    <line x1="13" y1="16.5" x2="22" y2="16.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

export const NewCommentIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M4 6h16a1 1 0 011 1v9a1 1 0 01-1 1H8l-5 4V7a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" strokeLinejoin="round" />
    <path d="M6 3v6M3 6h6" stroke="#107C41" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const HeaderFooterIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="5" y="3" width="14" height="18" rx="1" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <rect x="7" y="5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
    <rect x="7" y="16.5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
  </svg>
);

export const PageNumbersIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M6 3h8l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M14 3v5h5" stroke="#605E5C" strokeWidth="1.2" />
    <text x="12" y="17" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0078D4" fontFamily="Segoe UI, sans-serif">#</text>
  </svg>
);

export const EmojiFaceIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <circle cx="12" cy="12" r="9" stroke="#605E5C" strokeWidth="1.6" fill="#FFFFFF" />
    <circle cx="9" cy="10" r="1.2" fill="#323130" />
    <circle cx="15" cy="10" r="1.2" fill="#323130" />
    <path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2" stroke="#323130" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ================= LAYOUT RIBBON ICONS =================
export const MarginsRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="7.5" y1="2.5" x2="7.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="16.5" y1="2.5" x2="16.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="6.5" x2="20.5" y2="6.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="17.5" x2="20.5" y2="17.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
  </svg>
);

export const OrientationRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="2.5" width="10" height="13.5" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="7" y="7.5" width="13.5" height="10" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <path d="M13 3.5C16.5 3.5 18 5.5 17.5 7.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="15.5,7.5 17.5,7.5 18.5,5.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SizeRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="6.5" y="4.5" width="12" height="16" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <path d="M14 4.5V8H18.5" stroke="#605E5C" strokeWidth="0.8" />
    <line x1="6.5" y1="2" x2="18.5" y2="2" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="6.5" y1="1" x2="6.5" y2="3" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="18.5" y1="1" x2="18.5" y2="3" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="3.5" y1="4.5" x2="3.5" y2="20.5" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="2.5" y1="4.5" x2="4.5" y2="4.5" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="2.5" y1="20.5" x2="4.5" y2="20.5" stroke="#185ABD" strokeWidth="1.2" />
  </svg>
);

export const ColumnsRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="6" y1="6" x2="10" y2="6" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="9" x2="10" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="12" x2="10" y2="12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="15" x2="10" y2="15" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="18" x2="9" y2="18" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="6" x2="18" y2="6" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="9" x2="18" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="12" x2="18" y2="12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="15" x2="18" y2="15" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="18" x2="17" y2="18" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const BreaksRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="1.5" width="13" height="6" rx="0.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" />
    <line x1="1" y1="9" x2="17" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeDasharray="2 1.5" />
    <rect x="2.5" y="10.5" width="13" height="6" rx="0.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" />
  </svg>
);

export const ColumnBreakRibbonIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="3" width="8" height="18" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="13" y="3" width="8" height="18" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <line x1="5" y1="6" x2="9" y2="6" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="5" y1="9" x2="9" y2="9" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="5" y1="12" x2="9" y2="12" stroke="#185ABD" strokeWidth="1.2" />
    <polyline points="7.5,14 10.5,14 10.5,11" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <line x1="15" y1="6" x2="19" y2="6" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="15" y1="9" x2="19" y2="9" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="15" y1="12" x2="19" y2="12" stroke="#94A3B8" strokeWidth="0.8" />
  </svg>
);

export const PageBordersRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1.5" fill="#FFFFFF" stroke="#185ABD" strokeWidth="1.6" strokeDasharray="3 1.5" />
    <rect x="6.5" y="5.5" width="11" height="13" rx="0.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="8.5" y1="8" x2="15.5" y2="8" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="10.5" x2="15.5" y2="10.5" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="13" x2="13.5" y2="13" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const LineNumbersRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="1.5" y="6" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">1</text>
    <text x="1.5" y="11" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">2</text>
    <text x="1.5" y="16" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">3</text>
    <line x1="7" y1="5" x2="16" y2="5" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="10" x2="16" y2="10" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="15" x2="14" y2="15" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const HyphenationRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <line x1="2" y1="5" x2="11" y2="5" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="13" y1="5" x2="15" y2="5" stroke="#185ABD" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="2" y1="9" x2="14" y2="9" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="13" x2="9" y2="13" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="11" y1="13" x2="13" y2="13" stroke="#185ABD" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const SelectionPaneRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="4" y="8" width="11" height="11" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <rect x="9" y="3.5" width="11" height="11" rx="1" fill="#F4B042" stroke="#C27D00" strokeWidth="1.2" />
    <path d="M15 8L18.5 15.5L16.5 16.5L14 12L12 14.5V7L15 8Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="0.8" />
  </svg>
);

export const AlignRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="4" height="14" fill="#F4B042" stroke="#C27D00" strokeWidth="0.8" rx="0.5" />
    <line x1="1" y1="9" x2="17" y2="9" stroke="#185ABD" strokeWidth="1.2" />
    <polyline points="4,7 2,9 4,11" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GroupRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="1.5" y="1.5" width="15" height="15" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 1.5" rx="1" />
    <rect x="3.5" y="3.5" width="4.5" height="4.5" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.8" />
    <rect x="9.5" y="9.5" width="5" height="5" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.8" />
  </svg>
);

export const RotateRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <polygon points="5,14 14,14 14,5" fill="#E2E8F0" stroke="#605E5C" strokeWidth="1" />
    <path d="M5 5C7.5 2.5 11.5 2.5 14 5" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <polyline points="12,2.5 14,5 11.5,5.5" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PositionRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="1.5" width="13" height="15" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="4.5" y="3.5" width="4" height="4" fill="#185ABD" rx="0.5" />
    <line x1="10" y1="4.5" x2="13.5" y2="4.5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="10" y1="6.5" x2="13.5" y2="6.5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="10" x2="13.5" y2="10" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="12" x2="13.5" y2="12" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="14" x2="11.5" y2="14" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
  </svg>
);

export const WrapTextRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="6.5" y="5.5" width="5" height="5" fill="#185ABD" rx="0.5" />
    <line x1="2" y1="3" x2="16" y2="3" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="7" x2="4.5" y2="7" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="13.5" y1="7" x2="16" y2="7" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="11" x2="16" y2="11" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="15" x2="13" y2="15" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const IndentLeftIcon: React.FC = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="5.5" y1="2" x2="15" y2="2" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="5.5" x2="15" y2="5.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="9" x2="15" y2="9" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="12.5" x2="12" y2="12.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M1 7.25H4.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="3,5.5 4.5,7.25 3,9" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IndentRightIcon: React.FC = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="1" y1="2" x2="10.5" y2="2" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="5.5" x2="10.5" y2="5.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="9" x2="10.5" y2="9" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="12.5" x2="8" y2="12.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M15 7.25H11.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="13,5.5 11.5,7.25 13,9" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SpacingBeforeIcon: React.FC = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="2" y1="3" x2="2" y2="11" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" />
    <polyline points="0.5,5 2,3 3.5,5" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="0.5,9 2,11 3.5,9" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="6.5" y1="3" x2="15" y2="3" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="7" x2="15" y2="7" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="11" x2="15" y2="11" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const SpacingAfterIcon: React.FC = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="2" y1="3" x2="2" y2="11" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" />
    <polyline points="0.5,5 2,3 3.5,5" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="0.5,9 2,11 3.5,9" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="6.5" y1="3" x2="15" y2="3" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="7" x2="15" y2="7" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="11" x2="15" y2="11" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

// ================= MS WORD REPLICA GOLD CLIPBOARD ICON =================
export const GoldClipboardIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none">
    <rect x="7" y="6" width="18" height="23" rx="2" fill="#E69500" stroke="#C27D00" strokeWidth="1.2" />
    <rect x="10" y="9" width="15" height="20" rx="1" fill="#FFFFFF" />
    <line x1="13" y1="14" x2="22" y2="14" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="13" y1="18" x2="22" y2="18" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="13" y1="22" x2="19" y2="22" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M12 4H20V7H12V4Z" fill="#C27D00" />
    <circle cx="16" cy="5.5" r="1.2" fill="#FFFFFF" />
  </svg>
);

// ================= ILLUSTRATION QUICK ICONS =================
export const StockIconsIllustrationIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4 text-blue-600' }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
    <line x1="9" y1="9" x2="9.01" y2="9" />
    <line x1="15" y1="9" x2="15.01" y2="9" />
  </svg>
);

export const SmartArtIllustrationIcon: React.FC<{ className?: string }> = ({ className = 'shrink-0' }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="7" y="2" width="10" height="5" rx="1" fill="#185ABD" />
    <line x1="12" y1="7" x2="12" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
    <line x1="4" y1="12" x2="20" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
    <line x1="4" y1="12" x2="4" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
    <line x1="12" y1="12" x2="12" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
    <line x1="20" y1="12" x2="20" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
    <rect x="1" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
    <rect x="9" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
    <rect x="17" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
  </svg>
);

export const ChartIllustrationIcon: React.FC<{ className?: string }> = ({ className = 'shrink-0' }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="2.5" y="9" width="4.5" height="12" rx="1" fill="#4472C4" />
    <rect x="9.5" y="4" width="4.5" height="17" rx="1" fill="#ED7D31" />
    <rect x="16.5" y="7" width="4.5" height="14" rx="1" fill="#70AD47" />
    <line x1="1" y1="21.5" x2="23" y2="21.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Quick Symbols constant
export const INSERT_QUICK_SYMBOLS = [
  '©', '®', '™', '€', '£', '¥', '¢', '§', '¶', '•', '†', '‡', '±', '≠', '≤', '≥', '÷', '×', '∞', '√', '∑', '∫', '≈', '°'
];

export const EquationIcon: React.FC = () => (
  <span className="text-xl font-serif font-bold text-slate-800 leading-none select-none flex items-center justify-center w-6 h-6">
    π
  </span>
);

export const SymbolOmegaIcon: React.FC = () => (
  <span className="text-xl font-serif font-bold text-slate-800 leading-none select-none flex items-center justify-center w-6 h-6">
    Ω
  </span>
);

// Design Tab Icons
export const ThemesRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="3" width="18" height="18" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
    <text x="6" y="14" fontSize="11" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">A</text>
    <text x="13.5" y="14" fontSize="8.5" fill="#64748B" fontWeight="600" fontFamily="sans-serif">a</text>
    {/* Swatches strip at bottom */}
    <rect x="4.5" y="16.5" width="2.5" height="2.5" rx="0.5" fill="#4472C4" />
    <rect x="7.5" y="16.5" width="2.5" height="2.5" rx="0.5" fill="#ED7D31" />
    <rect x="10.5" y="16.5" width="2.5" height="2.5" rx="0.5" fill="#A5A5A5" />
    <rect x="13.5" y="16.5" width="2.5" height="2.5" rx="0.5" fill="#FFC000" />
    <rect x="16.5" y="16.5" width="2.5" height="2.5" rx="0.5" fill="#70AD47" />
  </svg>
);

export const ColorsRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1" fill="#2E75B6" />
    <rect x="13" y="3.5" width="7.5" height="7.5" rx="1" fill="#ED7D31" />
    <rect x="3.5" y="13" width="7.5" height="7.5" rx="1" fill="#5B9BD5" />
    <rect x="13" y="13" width="7.5" height="7.5" rx="1" fill="#70AD47" />
  </svg>
);

export const FontsRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <text x="4" y="18" fontSize="18" fill="#185ABD" fontWeight="bold" fontFamily="serif">A</text>
    <line x1="16" y1="7" x2="21" y2="7" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="11" x2="21" y2="11" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="16" y1="15" x2="19" y2="15" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const ParagraphSpacingRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <line x1="7" y1="4" x2="16" y2="4" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="7" y1="9" x2="16" y2="9" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="7" y1="14" x2="16" y2="14" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <polyline points="2.5,6 4,3 5.5,6" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="4" y1="3" x2="4" y2="15" stroke="#185ABD" strokeWidth="1.2" />
    <polyline points="2.5,12 4,15 5.5,12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const EffectsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <circle cx="9" cy="9" r="6.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
    <ellipse cx="7.5" cy="6.5" rx="2.5" ry="1.5" fill="#BAE6FD" />
  </svg>
);

export const SetAsDefaultRibbonIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
    <circle cx="8" cy="8" r="6.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
    <polyline points="5,8 7,10 11,6" stroke="#059669" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const WatermarkRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="4" y="2.5" width="16" height="19" rx="1.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <path d="M14 2.5V6.5H19" stroke="#605E5C" strokeWidth="0.8" />
    <text
      x="8"
      y="16"
      fontSize="13"
      fill="#E11D48"
      fontWeight="bold"
      fontFamily="sans-serif"
      transform="rotate(-25 12 12)"
      opacity="0.8"
    >
      A
    </text>
  </svg>
);

export const PageColorRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <path
      d="M13 8L16.5 4.5C17 4 17.8 4 18.3 4.5L19.5 5.7C20 6.2 20 7 19.5 7.5L16 11"
      stroke="#185ABD"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path d="M12 9L15 12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    {/* Spill droplet */}
    <circle cx="16" cy="15.5" r="2.5" fill="#3B82F6" />
    <rect x="5.5" y="16" width="13" height="4" rx="0.5" fill="#93C5FD" opacity="0.6" />
  </svg>
);

// ================= MAILINGS RIBBON ICONS =================

export const EnvelopesRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="2.5" y="5.5" width="23" height="17" rx="1.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
    <path d="M3 6L14 15L25 6" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="22" x2="10" y2="15" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="25" y1="22" x2="18" y2="15" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const LabelsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Label sheet background */}
    <rect x="3.5" y="3.5" width="16" height="21" rx="1" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
    <line x1="3.5" y1="10.5" x2="19.5" y2="10.5" stroke="#94A3B8" strokeWidth="1" />
    <line x1="3.5" y1="17.5" x2="19.5" y2="17.5" stroke="#94A3B8" strokeWidth="1" />
    <line x1="11.5" y1="3.5" x2="11.5" y2="24.5" stroke="#94A3B8" strokeWidth="1" />
    {/* Foreground envelope badge */}
    <rect x="13.5" y="14.5" width="11" height="9" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <path d="M14 15L19 19L24 15" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StartMailMergeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Base document page */}
    <rect x="4.5" y="3.5" width="16" height="21" rx="1.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
    <line x1="8" y1="7.5" x2="17" y2="7.5" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="8" y1="11.5" x2="15" y2="11.5" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    {/* Blue envelope badge */}
    <rect x="12.5" y="13.5" width="12" height="10" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.4" />
    <path d="M13 14.5L18.5 19L24 14.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SelectRecipientsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Data Table Grid */}
    <rect x="3.5" y="4.5" width="21" height="15" rx="1" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
    <line x1="3.5" y1="9.5" x2="24.5" y2="9.5" stroke="#475569" strokeWidth="1" />
    <line x1="3.5" y1="14.5" x2="24.5" y2="14.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="10.5" y1="4.5" x2="10.5" y2="19.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="17.5" y1="4.5" x2="17.5" y2="19.5" stroke="#CBD5E1" strokeWidth="0.8" />
    {/* User Profile Badge */}
    <circle cx="18" cy="18" r="7" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <circle cx="18" cy="16" r="2.5" fill="#0078D4" />
    <path d="M13.5 22.5C14 20 16 19.5 18 19.5C20 19.5 22 20 22.5 22.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const EditRecipientListRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Table */}
    <rect x="3.5" y="4.5" width="20" height="18" rx="1" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
    <line x1="3.5" y1="10" x2="23.5" y2="10" stroke="#475569" strokeWidth="1" />
    <line x1="3.5" y1="15" x2="23.5" y2="15" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="10" y1="4.5" x2="10" y2="22.5" stroke="#CBD5E1" strokeWidth="0.8" />
    {/* Pencil Icon */}
    <path
      d="M16 21L24 13L21 10L13 18L12 22L16 21Z"
      fill="#FFFFFF"
      stroke="#0078D4"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <line x1="19.5" y1="11.5" x2="22.5" y2="14.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

export const HighlightMergeFieldsRibbonIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
    {/* Highlighted text lines */}
    <rect x="6.5" y="7" width="10" height="3" rx="0.5" fill={active ? '#FEF08A' : '#E2E8F0'} stroke={active ? '#EAB308' : '#94A3B8'} strokeWidth="0.8" />
    <line x1="6.5" y1="13.5" x2="16.5" y2="13.5" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    <rect x="6.5" y="16.5" width="8" height="3" rx="0.5" fill={active ? '#FEF08A' : '#E2E8F0'} stroke={active ? '#EAB308' : '#94A3B8'} strokeWidth="0.8" />
  </svg>
);

export const AddressBlockRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
    {/* Blue Address Block badge */}
    <rect x="9" y="8" width="13" height="11" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="11.5" y1="11.5" x2="19.5" y2="11.5" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="11.5" y1="14.5" x2="17.5" y2="14.5" stroke="#60A5FA" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const GreetingLineRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
    {/* Blue Greeting Line badge */}
    <rect x="8.5" y="7.5" width="14" height="9" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <text x="10.5" y="14" fontSize="6.5" fontWeight="bold" fill="#0078D4" fontFamily="sans-serif">Dear</text>
  </svg>
);

export const InsertMergeFieldRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="15" height="21" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
    {/* Blue fields grid badge */}
    <rect x="9.5" y="7.5" width="13" height="12" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="9.5" y1="11.5" x2="22.5" y2="11.5" stroke="#0078D4" strokeWidth="0.8" />
    <line x1="16" y1="7.5" x2="16" y2="19.5" stroke="#0078D4" strokeWidth="0.8" />
  </svg>
);

export const RulesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="1.5" width="11" height="15" rx="1" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
    <text x="9" y="13" fontSize="10" fontWeight="bold" fill="#0078D4" fontFamily="sans-serif">?</text>
  </svg>
);

export const MatchFieldsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="1.5" y="2.5" width="6" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <rect x="10.5" y="2.5" width="6" height="13" rx="0.8" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1" />
    <path d="M7.5 7L10.5 7M9 5.5L10.5 7L9 8.5" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10.5 11L7.5 11M9 9.5L7.5 11L9 12.5" stroke="#64748B" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const UpdateLabelsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="10" height="10" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <rect x="6" y="6" width="10" height="10" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1" />
    <line x1="8" y1="9" x2="14" y2="9" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" />
    <line x1="8" y1="12" x2="12" y2="12" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const PreviewResultsRibbonIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <text x="3" y="13" fontSize="13" fontWeight="bold" fill={active ? '#0078D4' : '#64748B'} fontFamily="serif">&laquo;</text>
    <text x="18" y="13" fontSize="13" fontWeight="bold" fill={active ? '#0078D4' : '#64748B'} fontFamily="serif">&raquo;</text>
    <text x="6" y="23" fontSize="10" fontWeight="bold" fill={active ? '#0078D4' : '#334155'} fontFamily="sans-serif">ABC</text>
  </svg>
);

export const FindRecipientRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="11" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <circle cx="11.5" cy="11.5" r="3.5" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.2" />
    <line x1="14" y1="14" x2="16.5" y2="16.5" stroke="#0078D4" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const CheckErrorsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="11" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <circle cx="11.5" cy="11.5" r="4.5" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.2" />
    <path d="M9.5 11.5L11 13L13.5 10" stroke="#16A34A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FinishMergeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="3.5" y="3.5" width="16" height="21" rx="1.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
    <line x1="7" y1="7.5" x2="15" y2="7.5" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="7" y1="11.5" x2="13" y2="11.5" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    {/* Blue dynamic arrow */}
    <path
      d="M13 17.5L24 17.5M20 13.5L24.5 17.5L20 21.5"
      stroke="#0078D4"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);


