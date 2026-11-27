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
      <rect x="0.5" y="0.5" width="17" height="14" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="0.8" rx="0.5" />
      <line x1="6" y1="0.5" x2="6" y2="14.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
      <line x1="12" y1="0.5" x2="12" y2="14.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
      <line x1="0.5" y1="5" x2="17.5" y2="5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
      <line x1="0.5" y1="10" x2="17.5" y2="10" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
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
    <rect x="0.5" y="0.5" width="45" height="31" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="1" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.8" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="var(--icon-sheet-stroke, #333333)" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const LightShadingThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="var(--icon-sheet-substroke, #E2E8F0)" strokeWidth="0.6" strokeDasharray="1.5 1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

export const LightGridThumb: React.FC = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.7" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.8" />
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
      fill="var(--icon-sheet-fill, #FFFFFF)"
      stroke="var(--icon-sheet-stroke, #605E5C)"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="6.5" cy="11.5" r="1.6" fill="#E81123" />
    <circle cx="9" cy="6.5" r="1.6" fill="#FF8C00" />
    <circle cx="14.5" cy="6.5" r="1.6" fill="#107C41" />
    <circle cx="17.5" cy="11" r="1.6" fill="#0078D4" />
    <ellipse cx="14" cy="15" rx="1.6" ry="1.2" fill="var(--icon-sheet-stroke, #605E5C)" />
  </svg>
);

export const CellShadingIcon: React.FC<{ color?: string }> = ({ color }) => (
  <div className="flex flex-col items-center">
    <svg width="22" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path
        d="M19.35 10.04L13.96 4.65c-.78-.78-2.05-.78-2.83 0L3.71 12.07c-.78.78-.78 2.05 0 2.83l5.66 5.66c.78.78 2.05.78 2.83 0l7.15-7.15c.78-.79.78-2.05 0-2.84l-.001-.53z"
        fill="var(--icon-sheet-fill, #FFFFFF)"
        stroke="var(--icon-sheet-stroke, #605E5C)"
        strokeWidth="1.5"
      />
      <path d="M5.12 10.66L14.31 1.47" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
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
    <rect x="2" y="7" width="14" height="9" rx="0.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="2" y1="11.5" x2="16" y2="11.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="9" y1="7" x2="9" y2="16" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <rect x="2" y="2" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 1L6.5 3.5h5L9 1z" fill="#107C41" />
  </svg>
);

export const InsertRowBelowIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="14" height="9" rx="0.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="2" y1="6.5" x2="16" y2="6.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="9" y1="2" x2="9" y2="11" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <rect x="2" y="12.5" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 17L6.5 14.5h5L9 17z" fill="#107C41" />
  </svg>
);

export const InsertColLeftIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="7" y="2" width="9" height="14" rx="0.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="7" y1="9" x2="16" y2="9" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="11.5" y1="2" x2="11.5" y2="16" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <rect x="2" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M1 9L3.5 6.5v5L1 9z" fill="#107C41" />
  </svg>
);

export const InsertColRightIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="9" height="14" rx="0.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="2" y1="9" x2="11" y2="9" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="6.5" y1="2" x2="6.5" y2="16" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <rect x="12.5" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M17 9L14.5 6.5v5L17 9z" fill="#107C41" />
  </svg>
);

export const DeleteTableMenuIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="14" height="14" rx="1" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.4" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="3" y1="10" x2="17" y2="10" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" />
    <line x1="10" y1="4" x2="10" y2="18" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" />
    <circle cx="17.5" cy="17.5" r="5.5" fill="#D83B01" stroke="var(--icon-sheet-fill, #FFFFFF)" strokeWidth="1.5" />
    <path d="M15.5 15.5l4 4M19.5 15.5l-4 4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CoverPageIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <rect x="4" y="3" width="4.5" height="18" rx="1" fill="#185ABD" />
    <rect x="11" y="6" width="7" height="2" rx="0.5" fill="#185ABD" />
    <rect x="11" y="10" width="6" height="1.2" rx="0.4" fill="#94A3B8" />
    <rect x="11" y="13" width="5" height="1.2" rx="0.4" fill="#CBD5E1" />
  </svg>
);

export const BlankPageIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <path d="M14 3v5h5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" fill="none" />
    <circle cx="12" cy="13" r="3.5" fill="#0078D4" opacity="0.15" />
    <path d="M12 11.2v3.6M10.2 13h3.6" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const TextBoxIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="#0078D4" strokeWidth="1.5" strokeDasharray="3 2" fill="var(--icon-grid-fill, #F8FAFC)" />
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
    <rect x="3" y="3" width="18" height="18" rx="1.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-grid-fill, #F8FAFC)" />
    <line x1="3" y1="9" x2="21" y2="9" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="3" y1="15" x2="21" y2="15" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="9" y1="3" x2="9" y2="21" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="3" x2="15" y2="21" stroke="#605E5C" strokeWidth="1.2" />
  </svg>
);

export const PictureIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="18" height="16" rx="1.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <path d="M3 16l5-5 4 4 3-3 6 6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-4z" fill="#0078D4" opacity="0.85" />
    <circle cx="16" cy="9" r="1.75" fill="#D83B01" />
  </svg>
);

export const DrawingIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <ellipse cx="10" cy="11" rx="6.5" ry="6.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="none" />
    <path d="M12 17l7-7a1.5 1.5 0 00-2.12-2.12l-7 7L9 18l3-1z" fill="#0078D4" stroke="#005A9E" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M9 18l1.5-3.5L14 11" stroke="var(--icon-sheet-fill, #FFFFFF)" strokeWidth="1" strokeLinecap="round" />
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
    <path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.6" fill="var(--icon-sheet-fill, #FFFFFF)" strokeLinejoin="round" />
  </svg>
);

export const OnlineVideoIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="2" y="4" width="16" height="13" rx="1.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="2" y1="7.5" x2="5" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="2" y1="13.5" x2="5" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="7.5" x2="18" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="13.5" x2="18" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <circle cx="17.5" cy="16.5" r="4.5" stroke="#0078D4" strokeWidth="1.3" fill="var(--icon-circle-fill, #FFFFFF)" />
    <ellipse cx="17.5" cy="16.5" rx="1.8" ry="4.5" stroke="#0078D4" strokeWidth="1" />
    <line x1="13" y1="16.5" x2="22" y2="16.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

export const NewCommentIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M4 6h16a1 1 0 011 1v9a1 1 0 01-1 1H8l-5 4V7a1 1 0 011-1z" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" strokeLinejoin="round" />
    <path d="M6 3v6M3 6h6" stroke="#107C41" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const HeaderFooterIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="5" y="3" width="14" height="18" rx="1" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <rect x="7" y="5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
    <rect x="7" y="16.5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
  </svg>
);

export const PageNumbersIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M6 3h8l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <path d="M14 3v5h5" stroke="#605E5C" strokeWidth="1.2" />
    <text x="12" y="17" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0078D4" fontFamily="Segoe UI, sans-serif">#</text>
  </svg>
);

export const EmojiFaceIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <circle cx="12" cy="12" r="9" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.6" fill="var(--icon-circle-fill, #FFFFFF)" />
    <circle cx="9" cy="10" r="1.2" fill="var(--icon-text-color, #323130)" />
    <circle cx="15" cy="10" r="1.2" fill="var(--icon-text-color, #323130)" />
    <path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2" stroke="var(--icon-text-color, #323130)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ================= LAYOUT RIBBON ICONS =================
export const MarginsRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
    <line x1="7.5" y1="2.5" x2="7.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="16.5" y1="2.5" x2="16.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="6.5" x2="20.5" y2="6.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="17.5" x2="20.5" y2="17.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
  </svg>
);

export const OrientationRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="2.5" width="10" height="13.5" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" />
    <rect x="7" y="7.5" width="13.5" height="10" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" />
    <path d="M13 3.5C16.5 3.5 18 5.5 17.5 7.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="15.5,7.5 17.5,7.5 18.5,5.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SizeRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="6.5" y="4.5" width="12" height="16" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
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
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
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
    <rect x="2.5" y="1.5" width="13" height="6" rx="0.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="0.8" />
    <line x1="1" y1="9" x2="17" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeDasharray="2 1.5" />
    <rect x="2.5" y="10.5" width="13" height="6" rx="0.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="0.8" />
  </svg>
);

export const ColumnBreakRibbonIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="3" width="8" height="18" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" />
    <rect x="13" y="3" width="8" height="18" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" />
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
    <rect x="3.5" y="2.5" width="17" height="19" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#185ABD" strokeWidth="1.6" strokeDasharray="3 1.5" />
    <rect x="6.5" y="5.5" width="11" height="13" rx="0.5" fill="var(--icon-grid-fill, #F8FAFC)" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
    <line x1="8.5" y1="8" x2="15.5" y2="8" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="10.5" x2="15.5" y2="10.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="13" x2="13.5" y2="13" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeLinecap="round" />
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
    <rect x="4" y="8" width="11" height="11" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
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
    <rect x="2.5" y="1.5" width="13" height="15" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1" />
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

// Layout Tab Buttons (MS Word Screenshot Parity)
export const LayoutWrappingRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    {/* Text background lines - solid lines with breaks for arch matching MS Word screenshot */}
    <line x1="3" y1="4" x2="21" y2="4" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="3" y1="9" x2="6.5" y2="9" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="17.5" y1="9" x2="21" y2="9" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="3" y1="14" x2="6.5" y2="14" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="17.5" y1="14" x2="21" y2="14" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="3" y1="19" x2="6.5" y2="19" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="17.5" y1="19" x2="21" y2="19" stroke="#71717A" strokeWidth="1.2" strokeLinecap="round" />
    {/* Central arch wrapped by text */}
    <path
      d="M 8 19.5 V 10 C 8 7 16 7 16 10 V 19.5"
      stroke="#71717A"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

export const LayoutBringForwardRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    {/* Back outlined square (bottom-right) */}
    <rect x="9" y="9" width="11.5" height="11.5" fill="none" stroke="#71717A" strokeWidth="1.6" rx="0.5" />
    {/* Front solid filled square (top-left) - covers back square */}
    <rect x="3" y="3" width="11.5" height="11.5" fill="#71717A" rx="0.5" />
  </svg>
);

export const LayoutSendBackwardRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    {/* Back filled square on top-left */}
    <rect x="3" y="3" width="11.5" height="11.5" fill="#71717A" rx="0.5" />
    {/* Front outlined square on bottom-right with opaque fill to cover back square border cleanly */}
    <rect
      x="9"
      y="9"
      width="11.5"
      height="11.5"
      fill="#F8FAFC"
      className="dark:fill-[#252526]"
      stroke="#71717A"
      strokeWidth="1.6"
      rx="0.5"
    />
  </svg>
);

export const LayoutAlignRibbonIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    {/* Center alignment vertical axis */}
    <line x1="12" y1="2" x2="12" y2="22" stroke="#71717A" strokeWidth="1.4" strokeLinecap="round" />
    {/* Top smaller rectangle */}
    <rect
      x="7.5"
      y="5"
      width="9"
      height="5"
      fill="#F8FAFC"
      className="dark:fill-[#252526]"
      stroke="#71717A"
      strokeWidth="1.5"
      rx="0.5"
    />
    {/* Bottom wider rectangle */}
    <rect
      x="3.5"
      y="13.5"
      width="17"
      height="5"
      fill="#F8FAFC"
      className="dark:fill-[#252526]"
      stroke="#71717A"
      strokeWidth="1.5"
      rx="0.5"
    />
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
    <rect x="10" y="9" width="15" height="20" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="13" y1="14" x2="22" y2="14" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="13" y1="18" x2="22" y2="18" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="13" y1="22" x2="19" y2="22" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M12 4H20V7H12V4Z" fill="#C27D00" />
    <circle cx="16" cy="5.5" r="1.2" fill="var(--icon-sheet-fill, #FFFFFF)" />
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

export const ShapesIllustrationIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="7.5" cy="8.5" r="5" stroke="#0078D4" strokeWidth="1.6" fill="#0078D4" fillOpacity="0.2" />
    <rect x="9.5" y="9.5" width="10.5" height="10.5" rx="1.5" stroke="#107C41" strokeWidth="1.6" fill="#107C41" fillOpacity="0.2" />
    <polygon points="17,3 21,9 13,9" stroke="#EA580C" strokeWidth="1.4" fill="#EA580C" fillOpacity="0.2" />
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
    <rect x="3" y="3" width="18" height="18" rx="2" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" />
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
    <rect x="4" y="2.5" width="16" height="19" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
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
    <rect x="3.5" y="2.5" width="17" height="19" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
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
    <rect x="2.5" y="5.5" width="23" height="17" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.5" />
    <path d="M3 6L14 15L25 6" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="22" x2="10" y2="15" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="25" y1="22" x2="18" y2="15" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const LabelsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Label sheet background */}
    <rect x="3.5" y="3.5" width="16" height="21" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.4" />
    <line x1="3.5" y1="10.5" x2="19.5" y2="10.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1" />
    <line x1="3.5" y1="17.5" x2="19.5" y2="17.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1" />
    <line x1="11.5" y1="3.5" x2="11.5" y2="24.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1" />
    {/* Foreground envelope badge */}
    <rect x="13.5" y="14.5" width="11" height="9" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.3" />
    <path d="M14 15L19 19L24 15" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StartMailMergeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Base document page */}
    <rect x="4.5" y="3.5" width="16" height="21" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.4" />
    <line x1="8" y1="7.5" x2="17" y2="7.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="8" y1="11.5" x2="15" y2="11.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    {/* Blue envelope badge */}
    <rect x="12.5" y="13.5" width="12" height="10" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.4" />
    <path d="M13 14.5L18.5 19L24 14.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SelectRecipientsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Data Table Grid */}
    <rect x="3.5" y="4.5" width="21" height="15" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.4" />
    <line x1="3.5" y1="9.5" x2="24.5" y2="9.5" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1" />
    <line x1="3.5" y1="14.5" x2="24.5" y2="14.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="10.5" y1="4.5" x2="10.5" y2="19.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="17.5" y1="4.5" x2="17.5" y2="19.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    {/* User Profile Badge */}
    <circle cx="18" cy="18" r="7" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.3" />
    <circle cx="18" cy="16" r="2.5" fill="#0078D4" />
    <path d="M13.5 22.5C14 20 16 19.5 18 19.5C20 19.5 22 20 22.5 22.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const EditRecipientListRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Table */}
    <rect x="3.5" y="4.5" width="20" height="18" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.4" />
    <line x1="3.5" y1="10" x2="23.5" y2="10" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1" />
    <line x1="3.5" y1="15" x2="23.5" y2="15" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <line x1="10" y1="4.5" x2="10" y2="22.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    {/* Pencil Icon */}
    <path
      d="M16 21L24 13L21 10L13 18L12 22L16 21Z"
      fill="var(--icon-sheet-fill, #FFFFFF)"
      stroke="#0078D4"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <line x1="19.5" y1="11.5" x2="22.5" y2="14.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

export const HighlightMergeFieldsRibbonIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    {/* Highlighted text lines */}
    <rect x="6.5" y="7" width="10" height="3" rx="0.5" fill={active ? '#FEF08A' : 'var(--icon-subtle-fill, #E2E8F0)'} stroke={active ? '#EAB308' : 'var(--icon-sheet-substroke, #94A3B8)'} strokeWidth="0.8" />
    <line x1="6.5" y1="13.5" x2="16.5" y2="13.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <rect x="6.5" y="16.5" width="8" height="3" rx="0.5" fill={active ? '#FEF08A' : 'var(--icon-subtle-fill, #E2E8F0)'} stroke={active ? '#EAB308' : 'var(--icon-sheet-substroke, #94A3B8)'} strokeWidth="0.8" />
  </svg>
);

export const AddressBlockRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    {/* Blue Address Block badge */}
    <rect x="9" y="8" width="13" height="11" rx="1" fill="var(--icon-subtle-blue, #EFF6FF)" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="11.5" y1="11.5" x2="19.5" y2="11.5" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="11.5" y1="14.5" x2="17.5" y2="14.5" stroke="#60A5FA" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const GreetingLineRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="16" height="21" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    {/* Blue Greeting Line badge */}
    <rect x="8.5" y="7.5" width="14" height="9" rx="1" fill="var(--icon-subtle-blue, #EFF6FF)" stroke="#0078D4" strokeWidth="1.3" />
    <text x="10.5" y="14" fontSize="6.5" fontWeight="bold" fill="#0078D4" fontFamily="sans-serif">Dear</text>
  </svg>
);

export const InsertMergeFieldRibbonIcon: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="15" height="21" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    {/* Blue fields grid badge */}
    <rect x="9.5" y="7.5" width="13" height="12" rx="1" fill="var(--icon-subtle-blue, #EFF6FF)" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="9.5" y1="11.5" x2="22.5" y2="11.5" stroke="#0078D4" strokeWidth="0.8" />
    <line x1="16" y1="7.5" x2="16" y2="19.5" stroke="#0078D4" strokeWidth="0.8" />
  </svg>
);

export const RulesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="1.5" width="11" height="15" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.2" />
    <text x="9" y="13" fontSize="10" fontWeight="bold" fill="#0078D4" fontFamily="sans-serif">?</text>
  </svg>
);

export const MatchFieldsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="1.5" y="2.5" width="6" height="13" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <rect x="10.5" y="2.5" width="6" height="13" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1" />
    <path d="M7.5 7L10.5 7M9 5.5L10.5 7L9 8.5" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10.5 11L7.5 11M9 9.5L7.5 11L9 12.5" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const UpdateLabelsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="10" height="10" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <rect x="6" y="6" width="10" height="10" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1" />
    <line x1="8" y1="9" x2="14" y2="9" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" />
    <line x1="8" y1="12" x2="12" y2="12" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const PreviewResultsRibbonIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <text x="3" y="13" fontSize="13" fontWeight="bold" fill={active ? '#0078D4' : '#64748B'} fontFamily="serif">&laquo;</text>
    <text x="18" y="13" fontSize="13" fontWeight="bold" fill={active ? '#0078D4' : '#64748B'} fontFamily="serif">&raquo;</text>
    <text x="6" y="23" fontSize="10" fontWeight="bold" fill={active ? '#0078D4' : 'var(--icon-text-color, #334155)'} fontFamily="sans-serif">ABC</text>
  </svg>
);

export const FindRecipientRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="11" height="13" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <circle cx="11.5" cy="11.5" r="3.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.2" />
    <line x1="14" y1="14" x2="16.5" y2="16.5" stroke="#0078D4" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const CheckErrorsRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="11" height="13" rx="0.8" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <circle cx="11.5" cy="11.5" r="4.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#16A34A" strokeWidth="1.2" />
    <path d="M9.5 11.5L11 13L13.5 10" stroke="#16A34A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FinishMergeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="3.5" y="3.5" width="16" height="21" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.4" />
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

// REFERENCES TAB ICONS

export const TableOfContentsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="3" width="20" height="22" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.4" />
    {/* Heading 1 bar */}
    <rect x="7" y="6.5" width="8" height="2" rx="0.5" fill="#0078D4" />
    <circle cx="21" cy="7.5" r="1" fill="#0078D4" />
    <line x1="16" y1="7.5" x2="19.5" y2="7.5" stroke="#93C5FD" strokeWidth="1" strokeDasharray="1.5 1.5" />
    {/* Heading 2 bar */}
    <rect x="9" y="11.5" width="6" height="1.6" rx="0.5" fill="#64748B" />
    <circle cx="21" cy="12.3" r="1" fill="#64748B" />
    <line x1="16" y1="12.3" x2="19.5" y2="12.3" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeDasharray="1.5 1.5" />
    {/* Heading 3 bar */}
    <rect x="11" y="16" width="5" height="1.6" rx="0.5" fill="#94A3B8" />
    <circle cx="21" cy="16.8" r="1" fill="#94A3B8" />
    <line x1="17" y1="16.8" x2="19.5" y2="16.8" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeDasharray="1.5 1.5" />
    {/* Heading 1 bar */}
    <rect x="7" y="20.5" width="7" height="2" rx="0.5" fill="#0078D4" />
    <circle cx="21" cy="21.5" r="1" fill="#0078D4" />
    <line x1="15" y1="21.5" x2="19.5" y2="21.5" stroke="#93C5FD" strokeWidth="1" strokeDasharray="1.5 1.5" />
  </svg>
);

export const AddTextRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="14" height="14" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <line x1="5" y1="6" x2="13" y2="6" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5" y1="9" x2="11" y2="9" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5" y1="12" x2="9" y2="12" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    {/* Green plus badge */}
    <circle cx="13" cy="4" r="3.2" fill="#16A34A" />
    <path d="M13 2.5V5.5M11.5 4H14.5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const UpdateTableRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="2.5" width="13" height="13" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <line x1="2.5" y1="6.5" x2="15.5" y2="6.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
    <line x1="2.5" y1="10.5" x2="15.5" y2="10.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
    <line x1="8" y1="6.5" x2="8" y2="15.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.8" />
    {/* Orange exclamation badge */}
    <circle cx="14" cy="4" r="3.5" fill="#EA580C" />
    <line x1="14" y1="2.4" x2="14" y2="4.4" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="14" cy="5.8" r="0.6" fill="#FFFFFF" />
  </svg>
);

export const InsertFootnoteRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <text x="2" y="21" fontSize="16" fontWeight="bold" fill="var(--icon-text-color, #334155)" fontFamily="sans-serif">AB</text>
    <text x="21" y="11" fontSize="11" fontWeight="bold" fill="#DC2626" fontFamily="sans-serif">1</text>
    <line x1="3" y1="25" x2="25" y2="25" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const InsertEndnoteRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="2" y="14" fontSize="13" fontWeight="bold" fill="var(--icon-text-color, #334155)" fontFamily="serif">[i]</text>
  </svg>
);

export const NextFootnoteRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="1" y="12" fontSize="9" fontWeight="bold" fill="var(--icon-text-color, #334155)" fontFamily="sans-serif">AB</text>
    <text x="12" y="8" fontSize="8" fontWeight="bold" fill="#DC2626" fontFamily="sans-serif">1</text>
    <path d="M7 15L15 15M12 12.5L15.5 15L12 17.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ShowNotesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="2.5" width="13" height="13" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <line x1="4.5" y1="5.5" x2="13.5" y2="5.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeLinecap="round" />
    <line x1="4.5" y1="8" x2="11.5" y2="8" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1" strokeLinecap="round" />
    {/* Bottom notes highlight */}
    <rect x="2.5" y="10.5" width="13" height="5" fill="var(--icon-subtle-blue, #DBEAFE)" stroke="#2563EB" strokeWidth="0.8" />
    <line x1="4.5" y1="13" x2="12.5" y2="13" stroke="#2563EB" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

export const SmartLookupRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <circle cx="11" cy="11" r="7" stroke="#0078D4" strokeWidth="2.2" fill="var(--icon-subtle-cyan, #F0F9FF)" />
    <line x1="16.5" y1="16.5" x2="24" y2="24" stroke="#0078D4" strokeWidth="2.5" strokeLinecap="round" />
    {/* Info badge */}
    <circle cx="11" cy="8" r="1.1" fill="#0078D4" />
    <line x1="11" y1="10.5" x2="11" y2="14" stroke="#0078D4" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const ResearcherRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Open book 1 */}
    <rect x="4" y="6" width="11" height="16" rx="1" fill="var(--icon-subtle-blue, #EFF6FF)" stroke="#0078D4" strokeWidth="1.4" />
    <line x1="6.5" y1="9.5" x2="12.5" y2="9.5" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" />
    <line x1="6.5" y1="12.5" x2="12.5" y2="12.5" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" />
    <line x1="6.5" y1="15.5" x2="10.5" y2="15.5" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" />
    {/* Book 2 overlay */}
    <rect x="11" y="9" width="12" height="16" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.4" />
    <line x1="13.5" y1="12.5" x2="20.5" y2="12.5" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />
    <line x1="13.5" y1="15.5" x2="20.5" y2="15.5" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />
    <line x1="13.5" y1="18.5" x2="18.5" y2="18.5" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const InsertCitationRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="3" width="18" height="22" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    <line x1="7" y1="7" x2="17" y2="7" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1.1" strokeLinecap="round" />
    <line x1="7" y1="10" x2="15" y2="10" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="1.1" strokeLinecap="round" />
    {/* Citation badge with quote marks */}
    <circle cx="19" cy="18" r="6" fill="var(--icon-grid-fill, #F8FAFC)" stroke="#0078D4" strokeWidth="1.3" />
    <path d="M16 19.5L17.5 16.5M19.5 19.5L21 16.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M15 16L18 20L23 14" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ManageSourcesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="4" width="14" height="11" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <rect x="4" y="2" width="10" height="3" rx="0.5" fill="var(--icon-subtle-fill, #F1F5F9)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.8" />
    <line x1="5" y1="8" x2="13" y2="8" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" />
    <line x1="5" y1="11" x2="10" y2="11" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const BibliographyRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    {/* Books spine stack */}
    <rect x="2" y="3" width="4" height="12" rx="0.5" fill="#D97706" />
    <rect x="6.5" y="2" width="4.5" height="13" rx="0.5" fill="#0078D4" />
    <rect x="11.5" y="4" width="4" height="11" rx="0.5" fill="#16A34A" />
    <line x1="8.7" y1="5" x2="8.7" y2="12" stroke="var(--icon-sheet-fill, #FFFFFF)" strokeWidth="0.8" strokeLinecap="round" />
  </svg>
);

export const InsertCaptionRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Picture thumbnail */}
    <rect x="4" y="4" width="20" height="14" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.3" />
    <circle cx="8.5" cy="8.5" r="1.8" fill="#F59E0B" />
    <path d="M5.5 16L10.5 11L14.5 15L17.5 12L22.5 16.5" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Caption tag underneath */}
    <rect x="4" y="20.5" width="20" height="4.5" rx="0.8" fill="var(--icon-subtle-fill, #F1F5F9)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="0.9" />
    <line x1="6.5" y1="22.7" x2="17.5" y2="22.7" stroke="#DC2626" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const InsertTableOfFiguresRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="14" height="13" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <rect x="3.5" y="4" width="3" height="2.5" fill="#93C5FD" />
    <line x1="7.5" y1="5.2" x2="12" y2="5.2" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" strokeDasharray="1 1" />
    <text x="12.5" y="6" fontSize="5" fill="var(--icon-text-color, #334155)" fontWeight="bold">1</text>
    <rect x="3.5" y="8" width="3" height="2.5" fill="#93C5FD" />
    <line x1="7.5" y1="9.2" x2="12" y2="9.2" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" strokeDasharray="1 1" />
    <text x="12.5" y="10" fontSize="5" fill="var(--icon-text-color, #334155)" fontWeight="bold">2</text>
  </svg>
);

export const CrossReferenceRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="9" height="12" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <line x1="4" y1="5" x2="9" y2="5" stroke="#DC2626" strokeWidth="0.9" strokeLinecap="round" />
    {/* Crossed link arrow */}
    <path d="M7 11L14 11M11.5 8.5L14.5 11L11.5 13.5" stroke="#0078D4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const MarkEntryRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="4" width="18" height="20" rx="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1.3" />
    <line x1="7" y1="8" x2="16" y2="8" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="7" y1="12" x2="14" y2="12" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="7" y1="16" x2="11" y2="16" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="1.2" strokeLinecap="round" />
    {/* Green plus stamp */}
    <circle cx="20" cy="8" r="4.5" fill="#16A34A" />
    <path d="M20 5.8V10.2M17.8 8H22.2" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const InsertIndexRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="14" height="13" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    <line x1="9" y1="2.5" x2="9" y2="15.5" stroke="var(--icon-sheet-substroke, #CBD5E1)" strokeWidth="0.8" />
    <text x="3.5" y="7" fontSize="5" fontWeight="bold" fill="#0078D4">A</text>
    <line x1="5.5" y1="6.5" x2="8" y2="6.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.7" />
    <text x="3.5" y="11" fontSize="5" fontWeight="bold" fill="#0078D4">B</text>
    <line x1="5.5" y1="10.5" x2="8" y2="10.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.7" />
    <text x="10.5" y="7" fontSize="5" fontWeight="bold" fill="#0078D4">C</text>
    <line x1="12.5" y1="6.5" x2="15" y2="6.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.7" />
    <text x="10.5" y="11" fontSize="5" fontWeight="bold" fill="#0078D4">D</text>
    <line x1="12.5" y1="10.5" x2="15" y2="10.5" stroke="var(--icon-sheet-substroke, #94A3B8)" strokeWidth="0.7" />
  </svg>
);

export const MarkCitationRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Legal scroll */}
    <path d="M6 5C6 3.9 6.9 3 8 3H20C21.1 3 22 3.9 22 5V21C22 22.1 21.1 23 20 23H7C5.9 23 5 22.1 5 21V6C5 5.4 5.4 5 6 5Z" fill="var(--icon-subtle-amber, #FFFBEB)" stroke="#B45309" strokeWidth="1.3" />
    <line x1="8" y1="7" x2="18" y2="7" stroke="#D97706" strokeWidth="1.1" strokeLinecap="round" />
    <line x1="8" y1="10.5" x2="16" y2="10.5" stroke="#D97706" strokeWidth="1.1" strokeLinecap="round" />
    {/* Red seal badge */}
    <circle cx="17.5" cy="18" r="4.5" fill="#DC2626" />
    <path d="M15.5 18L17 19.5L20 16.5" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const InsertTableOfAuthoritiesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="14" height="13" rx="1" fill="var(--icon-sheet-fill, #FFFFFF)" stroke="var(--icon-sheet-substroke, #64748B)" strokeWidth="1" />
    {/* Legal Scales */}
    <path d="M9 4.5V13.5M6 6.5H12M6 6.5L4.5 9.5H7.5L6 6.5ZM12 6.5L10.5 9.5H13.5L12 6.5Z" stroke="#B45309" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);




// ==================== VIEW TAB RIBBON ICONS ====================

export const ReadModeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H13V22.5H6C4.9 22.5 4 21.6 4 20.5V6.5Z" fill="#F8FAFC" stroke="#0078D4" strokeWidth="1.3" />
    <path d="M15 4.5H22C23.1 4.5 24 5.4 24 6.5V20.5C24 21.6 23.1 22.5 22 22.5H15V4.5Z" fill="#F8FAFC" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="14" y1="4" x2="14" y2="23" stroke="#0078D4" strokeWidth="1.4" />
    {/* Page text lines */}
    <line x1="7" y1="8" x2="11" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="11" x2="11" y2="11" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="14" x2="10" y2="14" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="17" y1="8" x2="21" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="17" y1="11" x2="21" y2="11" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <rect x="17" y="13.5" width="4" height="3" rx="0.5" fill="#38BDF8" />
  </svg>
);

export const PrintLayoutRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="6" y="3.5" width="16" height="21" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.3" />
    <line x1="9" y1="7.5" x2="19" y2="7.5" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="9" y1="10.5" x2="19" y2="10.5" stroke="#64748B" strokeWidth="1" strokeLinecap="round" />
    <line x1="9" y1="13.5" x2="19" y2="13.5" stroke="#64748B" strokeWidth="1" strokeLinecap="round" />
    <line x1="9" y1="16.5" x2="16" y2="16.5" stroke="#64748B" strokeWidth="1" strokeLinecap="round" />
    <line x1="9" y1="19.5" x2="14" y2="19.5" stroke="#64748B" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const WebLayoutRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="4" width="20" height="20" rx="1.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <line x1="7" y1="8" x2="17" y2="8" stroke="#0078D4" strokeWidth="1.1" strokeLinecap="round" />
    <line x1="7" y1="11" x2="15" y2="11" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="7" y1="14" x2="13" y2="14" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    {/* Globe badge on bottom right */}
    <circle cx="18" cy="18" r="5.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
    <ellipse cx="18" cy="18" rx="2.5" ry="5.2" stroke="#0284C7" strokeWidth="0.9" />
    <line x1="12.5" y1="18" x2="23.5" y2="18" stroke="#0284C7" strokeWidth="0.9" />
  </svg>
);

export const OutlineViewRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="14" height="14" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <circle cx="4.5" cy="5.5" r="1" fill="#0078D4" />
    <line x1="7" y1="5.5" x2="14" y2="5.5" stroke="#1E293B" strokeWidth="0.9" strokeLinecap="round" />
    <circle cx="6.5" cy="9" r="0.8" fill="#64748B" />
    <line x1="8.5" y1="9" x2="13" y2="9" stroke="#64748B" strokeWidth="0.8" strokeLinecap="round" />
    <circle cx="6.5" cy="12.5" r="0.8" fill="#64748B" />
    <line x1="8.5" y1="12.5" x2="12" y2="12.5" stroke="#64748B" strokeWidth="0.8" strokeLinecap="round" />
  </svg>
);

export const DraftViewRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="14" height="13" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <line x1="4.5" y1="5.5" x2="13.5" y2="5.5" stroke="#1E293B" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="4.5" y1="8" x2="13.5" y2="8" stroke="#64748B" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="10.5" x2="11" y2="10.5" stroke="#64748B" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="13" x2="13" y2="13" stroke="#94A3B8" strokeWidth="0.8" strokeDasharray="1.5 1.5" strokeLinecap="round" />
  </svg>
);

export const LearningToolsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Open book */}
    <path d="M4 7C4 5.9 4.9 5 6 5H13V22H6C4.9 22 4 21.1 4 20V7Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
    <path d="M15 5H22C23.1 5 24 5.9 24 7V20C24 21.1 23.1 22 22 22H15V5Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
    <line x1="14" y1="4.5" x2="14" y2="22.5" stroke="#64748B" strokeWidth="1.2" />
    {/* Blue speaker sound waves overlay */}
    <path d="M16 11L19 9V18L16 16H14V11H16Z" fill="#0078D4" />
    <path d="M21 11C21.7 11.9 22 12.9 22 13.5C22 14.1 21.7 15.1 21 16" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M22.5 9.5C23.7 10.7 24.5 12 24.5 13.5C24.5 15 23.7 16.3 22.5 17.5" stroke="#0078D4" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const PageMovementVerticalRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Vertical arrow */}
    <path d="M8 9L5.5 11.5M8 9L10.5 11.5M8 9V19M8 19L5.5 16.5M8 19L10.5 16.5" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Document page */}
    <rect x="14" y="4" width="11" height="20" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <line x1="16.5" y1="8" x2="22.5" y2="8" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="16.5" y1="11" x2="22.5" y2="11" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="16.5" y1="14" x2="21" y2="14" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="16.5" y1="17" x2="20" y2="17" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

export const PageMovementSideBySideRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Two pages */}
    <rect x="4" y="5" width="9" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    <rect x="15" y="5" width="9" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
    {/* Horizontal bidirectional arrows */}
    <path d="M8 21.5L6 23M8 21.5L6 20M8 21.5H20M20 21.5L22 23M20 21.5L22 20" stroke="#0078D4" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SwitchModesRibbonIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Page base divided in half */}
    <rect x="5" y="4" width="9" height="20" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <rect x="14" y="4" width="9" height="20" rx="1" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
    {/* Sun on light half */}
    <circle cx="9.5" cy="11" r="2.2" fill="#F59E0B" />
    <line x1="9.5" y1="7.2" x2="9.5" y2="6.2" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
    <line x1="9.5" y1="15.8" x2="9.5" y2="14.8" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
    <line x1="5.7" y1="11" x2="4.7" y2="11" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
    <line x1="13.3" y1="11" x2="12.3" y2="11" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
    {/* Crescent Moon on dark half */}
    <path
      d="M17.5 15.5C17.5 17.5 19 19.5 21 19.5C21.3 19.5 21.6 19.4 21.8 19.3C21.2 20.3 20 21 18.8 21C16.8 21 15.2 19.4 15.2 17.4C15.2 16.2 15.9 15 16.9 14.4C16.8 14.6 16.8 14.8 16.8 15C16.8 15.3 17.1 15.5 17.5 15.5Z"
      fill="#38BDF8"
    />
  </svg>
);

export const WindowThemeRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Window frame */}
    <rect x="3" y="4" width="22" height="18" rx="2" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.4" />
    {/* Titlebar */}
    <path d="M3 6C3 4.89543 3.89543 4 5 4H23C24.1046 4 25 4.89543 25 6V9H3V6Z" fill="#0078D4" />
    <circle cx="6" cy="6.5" r="1" fill="#FFFFFF" opacity="0.9" />
    <circle cx="9" cy="6.5" r="1" fill="#FFFFFF" opacity="0.6" />
    {/* Theme swatches inside window */}
    <rect x="6" y="12" width="4.5" height="4.5" rx="1" fill="#2563EB" />
    <rect x="12" y="12" width="4.5" height="4.5" rx="1" fill="#1E293B" />
    <rect x="18" y="12" width="4.5" height="4.5" rx="1" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.8" />
    {/* Small brush / pen pointer */}
    <path d="M19 18L24 23M21.5 20.5L23.5 18.5L24.5 19.5L22.5 21.5" stroke="#EA580C" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const ZoomDialogRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <circle cx="12" cy="12" r="7.5" fill="#E0F2FE" stroke="#0078D4" strokeWidth="1.8" />
    <line x1="17.5" y1="17.5" x2="24" y2="24" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="9.5" y1="12" x2="14.5" y2="12" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12" y1="9.5" x2="12" y2="14.5" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Zoom100PercentRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="5" y="4" width="13" height="18" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <line x1="7.5" y1="7.5" x2="15.5" y2="7.5" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="7.5" y1="10.5" x2="15.5" y2="10.5" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="7.5" y1="13.5" x2="13" y2="13.5" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
    {/* Blue 100 badge and arrow */}
    <rect x="13" y="14" width="12" height="9" rx="1.5" fill="#0078D4" />
    <text x="14" y="20.5" fontSize="5.5" fontWeight="bold" fill="#FFFFFF" fontFamily="sans-serif">100</text>
    <path d="M12 11L15 13.5L12 16" fill="#0078D4" />
  </svg>
);

export const OnePageRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="5" y="2" width="8" height="14" rx="0.8" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1" />
    <line x1="7" y1="5" x2="11" y2="5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="7" y1="7.5" x2="11" y2="7.5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="7" y1="10" x2="10" y2="10" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
  </svg>
);

export const MultiplePagesRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="3" width="6.5" height="12" rx="0.6" fill="#FFFFFF" stroke="#0078D4" strokeWidth="0.9" />
    <rect x="9.5" y="3" width="6.5" height="12" rx="0.6" fill="#FFFFFF" stroke="#0078D4" strokeWidth="0.9" />
  </svg>
);

export const PageWidthRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="4.5" y="3" width="9" height="12" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.9" />
    <path d="M3 9L1.5 7.5M3 9L1.5 10.5M3 9H15M15 9L16.5 7.5M15 9L16.5 10.5" stroke="#0078D4" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NewWindowRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Back window */}
    <rect x="7" y="4" width="15" height="13" rx="1.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
    <path d="M7 7.5H22" stroke="#94A3B8" strokeWidth="1" />
    {/* Front window */}
    <rect x="4" y="9" width="15" height="14" rx="1.5" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.4" />
    <path d="M4 13H19" stroke="#0078D4" strokeWidth="1.2" fill="none" />
    <circle cx="6.5" cy="11" r="0.8" fill="#0078D4" />
    <circle cx="9" cy="11" r="0.8" fill="#0078D4" />
  </svg>
);

export const ArrangeAllRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Top window */}
    <rect x="4" y="4" width="20" height="9" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.2" />
    <line x1="4" y1="7.5" x2="24" y2="7.5" stroke="#0078D4" strokeWidth="1" />
    {/* Bottom window */}
    <rect x="4" y="15" width="20" height="9" rx="1" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.2" />
    <line x1="4" y1="18.5" x2="24" y2="18.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

export const SplitWindowRibbonIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="4" width="20" height="20" rx="1.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <line x1="4" y1="8" x2="24" y2="8" stroke="#64748B" strokeWidth="1" />
    {/* Split horizontal line */}
    <line x1="3" y1="14" x2="25" y2="14" stroke={active ? "#DC2626" : "#0078D4"} strokeWidth="2.5" />
    {active && (
      <path d="M12 11L16 17M16 11L12 17" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
    )}
  </svg>
);

export const ViewSideBySideRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2.5" width="6.5" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.9" />
    <rect x="9.5" y="2.5" width="6.5" height="13" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.9" />
    <line x1="2" y1="5.5" x2="8.5" y2="5.5" stroke="#64748B" strokeWidth="0.7" />
    <line x1="9.5" y1="5.5" x2="16" y2="5.5" stroke="#64748B" strokeWidth="0.7" />
  </svg>
);

export const SynchronousScrollingRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="3" width="6" height="12" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
    <rect x="10" y="3" width="6" height="12" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
    <path d="M9 5L7.5 6.5M9 5L10.5 6.5M9 5V13M9 13L7.5 11.5M9 13L10.5 11.5" stroke="#0078D4" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ResetWindowPositionRibbonIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="3" width="10" height="9" rx="0.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.8" />
    <path d="M12 9A4 4 0 1 1 15 13M15 9V13H11" stroke="#0078D4" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SwitchWindowsRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    <rect x="4" y="8" width="13" height="13" rx="1.2" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <path d="M4 11.5H17" stroke="#0078D4" strokeWidth="1.8" />
    <rect x="10" y="4" width="13" height="13" rx="1.2" fill="#FFFFFF" stroke="#0078D4" strokeWidth="1.2" />
    <path d="M10 7.5H23" stroke="#0078D4" strokeWidth="1.8" />
  </svg>
);

export const MacrosRibbonIcon: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0">
    {/* Grid / sheet */}
    <rect x="5" y="4" width="18" height="18" rx="1" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
    <line x1="5" y1="9" x2="23" y2="9" stroke="#64748B" strokeWidth="0.8" />
    <line x1="5" y1="14" x2="23" y2="14" stroke="#64748B" strokeWidth="0.8" />
    <line x1="11" y1="4" x2="11" y2="22" stroke="#64748B" strokeWidth="0.8" />
    <line x1="17" y1="4" x2="17" y2="22" stroke="#64748B" strokeWidth="0.8" />
    {/* Macro gear / script badge */}
    <circle cx="19" cy="19" r="5" fill="#EA580C" />
    <path d="M19 16.5V17.5M19 20.5V21.5M16.5 19H17.5M20.5 19H21.5M17.2 17.2L17.9 17.9M20.1 20.1L20.8 20.8M17.2 20.8L17.9 20.1M20.1 17.9L20.8 17.2" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" />
    <circle cx="19" cy="19" r="1.5" fill="#FFFFFF" />
  </svg>
);

// ================= INSERT TEXT GROUP ICONS (Word Parity) =================
export const DropCapIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6 shrink-0">
    {/* Large initial letter A */}
    <text x="3.5" y="13.5" fontSize="11.5" fontWeight="600" fill="#0078D4" fontFamily="Segoe UI, Calibri, sans-serif">
      A
    </text>
    {/* Wrapped short lines beside A */}
    <line x1="12.5" y1="6" x2="21" y2="6" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12.5" y1="9.5" x2="21" y2="9.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12.5" y1="13" x2="21" y2="13" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    {/* Full-width lines below */}
    <line x1="3.5" y1="16.5" x2="21" y2="16.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3.5" y1="20" x2="21" y2="20" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const DateTimeIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6 shrink-0">
    {/* Calendar frame */}
    <rect x="3" y="4.5" width="15" height="14" rx="1.2" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.4" fill="var(--icon-sheet-fill, #FFFFFF)" />
    <line x1="3" y1="8.5" x2="18" y2="8.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.2" />
    <line x1="7" y1="2.5" x2="7" y2="5.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="14" y1="2.5" x2="14" y2="5.5" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" strokeLinecap="round" />
    {/* Mini date grid dots */}
    <rect x="5.5" y="10.8" width="2" height="1.8" rx="0.4" fill="#94A3B8" />
    <rect x="9.5" y="10.8" width="2" height="1.8" rx="0.4" fill="#94A3B8" />
    <rect x="5.5" y="14.2" width="2" height="1.8" rx="0.4" fill="#94A3B8" />
    {/* Overlaid blue clock circle */}
    <circle cx="16.5" cy="16.5" r="5" fill="var(--icon-circle-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.6" />
    <path d="M16.5 13.8V16.6L18.4 17.7" stroke="#0078D4" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TextFromFileIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6 shrink-0">
    {/* Document sheet */}
    <rect x="4.5" y="3" width="15" height="18" rx="1.2" stroke="var(--icon-sheet-stroke, #605E5C)" strokeWidth="1.5" fill="var(--icon-sheet-fill, #FFFFFF)" />
    {/* Blue embedded text lines inside file */}
    <line x1="7.5" y1="7.5" x2="16.5" y2="7.5" stroke="#0078D4" strokeWidth="1.7" strokeLinecap="round" />
    <line x1="7.5" y1="11.2" x2="16.5" y2="11.2" stroke="#0078D4" strokeWidth="1.7" strokeLinecap="round" />
    <line x1="7.5" y1="14.9" x2="16.5" y2="14.9" stroke="#0078D4" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const SignatureIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6 shrink-0">
    {/* Cursive handwritten signature stroke */}
    <path
      d="M5 7.5C5.2 4.8 9.2 4.3 10.1 7.2C11 10.2 10.6 18.2 8.2 19.2C6 20 5.1 17 7.1 14.3C9.2 11.5 13 9.5 14.2 10.8C14.8 11.4 13.5 14 14.4 14.4C15.2 14.7 16.9 11.5 17.7 12.1C18.3 12.6 18 14.2 19.2 14.2C20 14.2 20.6 13.4 21 12.7"
      stroke="var(--icon-sheet-stroke, #475569)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const EncryptLockIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
    <path
      d="M8 10V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V10"
      stroke="var(--icon-sheet-stroke, #475569)"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <rect
      x="5"
      y="10"
      width="14"
      height="10.5"
      rx="1.8"
      fill="var(--icon-sheet-fill, #FFFFFF)"
      stroke="var(--icon-sheet-stroke, #475569)"
      strokeWidth="1.65"
    />
    <circle cx="12" cy="15.2" r="1.5" stroke="#0078D4" strokeWidth="1.6" />
  </svg>
);

export const ProtectDocIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
    {/* Document page outline */}
    <path
      d="M5 3.5C5 2.95 5.45 2.5 6 2.5H13.5L17.5 6.5V19C17.5 19.55 17.05 20 16.5 20H6C5.45 20 5 19.55 5 19V3.5Z"
      fill="var(--icon-sheet-fill, #FFFFFF)"
      stroke="var(--icon-sheet-stroke, #475569)"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M13.5 2.5V6.5H17.5" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.3" strokeLinejoin="round" />
    {/* Overlaid blue padlock */}
    <path
      d="M14.5 14V12.5C14.5 11.4 15.4 10.5 16.5 10.5C17.6 10.5 18.5 11.4 18.5 12.5V14"
      stroke="#0078D4"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <rect
      x="13"
      y="14"
      width="7"
      height="6"
      rx="1.2"
      fill="var(--icon-circle-fill, #FFFFFF)"
      stroke="#0078D4"
      strokeWidth="1.5"
    />
    <circle cx="16.5" cy="17" r="0.85" fill="#0078D4" />
  </svg>
);
