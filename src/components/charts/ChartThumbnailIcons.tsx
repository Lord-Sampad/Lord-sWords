import React from 'react';

interface ChartThumbnailIconProps {
  typeId: string;
  className?: string;
}

export const ChartThumbnailIcon: React.FC<ChartThumbnailIconProps> = ({ typeId, className = 'w-9 h-9' }) => {
  switch (typeId) {
    // ----------------------------------------------------
    // COLUMN (7)
    // ----------------------------------------------------
    case 'column':
    case 'clustered_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="20" width="5" height="12" fill="#4B5563" rx="0.5" />
          <rect x="12" y="15" width="5" height="17" fill="#4B5563" rx="0.5" />
          <rect x="20" y="10" width="5" height="22" fill="#4B5563" rx="0.5" />
          <rect x="28" y="5" width="5" height="27" fill="#1F2937" rx="0.5" />
          <line x1="2" y1="33" x2="34" y2="33" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case 'stacked_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="24" width="5.5" height="8" fill="#374151" />
          <rect x="5" y="19" width="5.5" height="5" fill="#9CA3AF" />
          <rect x="12" y="21" width="5.5" height="11" fill="#374151" />
          <rect x="12" y="14" width="5.5" height="7" fill="#9CA3AF" />
          <rect x="19" y="17" width="5.5" height="15" fill="#374151" />
          <rect x="19" y="8" width="5.5" height="9" fill="#9CA3AF" />
          <rect x="26" y="14" width="5.5" height="18" fill="#374151" />
          <rect x="26" y="6" width="5.5" height="8" fill="#9CA3AF" />
          <line x1="2" y1="33" x2="34" y2="33" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case '100_stacked_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="18" width="5.5" height="14" fill="#374151" />
          <rect x="5" y="6" width="5.5" height="12" fill="#9CA3AF" />
          <rect x="12" y="14" width="5.5" height="18" fill="#374151" />
          <rect x="12" y="6" width="5.5" height="8" fill="#9CA3AF" />
          <rect x="19" y="20" width="5.5" height="12" fill="#374151" />
          <rect x="19" y="6" width="5.5" height="14" fill="#9CA3AF" />
          <rect x="26" y="12" width="5.5" height="20" fill="#374151" />
          <rect x="26" y="6" width="5.5" height="6" fill="#9CA3AF" />
          <line x1="2" y1="33" x2="34" y2="33" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case '3d_clustered_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Col 1 */}
          <polygon points="5,22 10,22 10,32 5,32" fill="#4B5563" />
          <polygon points="10,22 13,20 13,30 10,32" fill="#1F2937" />
          <polygon points="5,22 8,20 13,20 10,22" fill="#9CA3AF" />
          {/* Col 2 */}
          <polygon points="14,16 19,16 19,32 14,32" fill="#4B5563" />
          <polygon points="19,16 22,14 22,30 19,32" fill="#1F2937" />
          <polygon points="14,16 17,14 22,14 19,16" fill="#9CA3AF" />
          {/* Col 3 */}
          <polygon points="23,9 28,9 28,32 23,32" fill="#4B5563" />
          <polygon points="28,9 31,7 31,30 28,32" fill="#1F2937" />
          <polygon points="23,9 26,7 31,7 28,9" fill="#9CA3AF" />
        </svg>
      );

    case '3d_stacked_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Col 1 bottom */}
          <polygon points="6,24 11,24 11,32 6,32" fill="#374151" />
          <polygon points="11,24 13.5,22.5 13.5,30.5 11,32" fill="#1F2937" />
          {/* Col 1 top */}
          <polygon points="6,18 11,18 11,24 6,24" fill="#9CA3AF" />
          <polygon points="11,18 13.5,16.5 13.5,22.5 11,24" fill="#6B7280" />
          <polygon points="6,18 8.5,16.5 13.5,16.5 11,18" fill="#D1D5DB" />

          {/* Col 2 bottom */}
          <polygon points="16,19 21,19 21,32 16,32" fill="#374151" />
          <polygon points="21,19 23.5,17.5 23.5,30.5 21,32" fill="#1F2937" />
          {/* Col 2 top */}
          <polygon points="16,11 21,11 21,19 16,19" fill="#9CA3AF" />
          <polygon points="21,11 23.5,9.5 23.5,17.5 21,19" fill="#6B7280" />
          <polygon points="16,11 18.5,9.5 23.5,9.5 21,11" fill="#D1D5DB" />

          {/* Col 3 bottom */}
          <polygon points="25,14 30,14 30,32 25,32" fill="#374151" />
          <polygon points="30,14 32.5,12.5 32.5,30.5 30,32" fill="#1F2937" />
          {/* Col 3 top */}
          <polygon points="25,6 30,6 30,14 25,14" fill="#9CA3AF" />
          <polygon points="30,6 32.5,4.5 32.5,12.5 30,14" fill="#6B7280" />
          <polygon points="25,6 27.5,4.5 32.5,4.5 30,6" fill="#D1D5DB" />
        </svg>
      );

    case '3d_100_stacked_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {[6, 15, 24].map((x, i) => {
            const splitY = [22, 17, 24][i];
            return (
              <g key={i}>
                <polygon points={`${x},${splitY} ${x + 6},${splitY} ${x + 6},32 ${x},32`} fill="#374151" />
                <polygon points={`${x + 6},${splitY} ${x + 8.5},${splitY - 2} ${x + 8.5},30 ${x + 6},32`} fill="#1F2937" />
                <polygon points={`${x},8 ${x + 6},8 ${x + 6},${splitY} ${x},${splitY}`} fill="#9CA3AF" />
                <polygon points={`${x + 6},8 ${x + 8.5},6 ${x + 8.5},${splitY - 2} ${x + 6},${splitY}`} fill="#6B7280" />
                <polygon points={`${x},8 ${x + 2.5},6 ${x + 8.5},6 ${x + 6},8`} fill="#D1D5DB" />
              </g>
            );
          })}
        </svg>
      );

    case '3d_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Back row */}
          <polygon points="7,14 11,14 11,26 7,26" fill="#6B7280" opacity="0.6" />
          <polygon points="11,14 13,12 13,24 11,26" fill="#374151" opacity="0.6" />
          <polygon points="7,14 9,12 13,12 11,14" fill="#9CA3AF" opacity="0.6" />

          <polygon points="16,10 20,10 20,26 16,26" fill="#6B7280" opacity="0.6" />
          <polygon points="20,10 22,8 22,24 20,26" fill="#374151" opacity="0.6" />
          <polygon points="16,10 18,8 22,8 20,10" fill="#9CA3AF" opacity="0.6" />

          {/* Front row */}
          <polygon points="10,20 14,20 14,32 10,32" fill="#4B5563" />
          <polygon points="14,20 16.5,18 16.5,30 14,32" fill="#1F2937" />
          <polygon points="10,20 12.5,18 16.5,18 14,20" fill="#D1D5DB" />

          <polygon points="19,16 23,16 23,32 19,32" fill="#4B5563" />
          <polygon points="23,16 25.5,14 25.5,30 23,32" fill="#1F2937" />
          <polygon points="19,16 21.5,14 25.5,14 23,16" fill="#D1D5DB" />

          <polygon points="26,11 30,11 30,32 26,32" fill="#4B5563" />
          <polygon points="30,11 32.5,9 32.5,30 30,32" fill="#1F2937" />
          <polygon points="26,11 28.5,9 32.5,9 30,11" fill="#D1D5DB" />
        </svg>
      );

    // ----------------------------------------------------
    // LINE (7)
    // ----------------------------------------------------
    case 'line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polyline points="4,22 12,14 20,24 32,8" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="4,27 12,20 20,18 32,15" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case 'stacked_line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polyline points="4,26 12,22 20,19 32,14" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="4,20 12,14 20,12 32,7" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case '100_stacked_line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="8" x2="32" y2="8" stroke="#374151" strokeWidth="2" />
          <polyline points="4,24 12,18 20,22 32,16" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case 'line_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polyline points="4,22 12,13 20,23 32,7" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {[
            [4, 22],
            [12, 13],
            [20, 23],
            [32, 7],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#1F2937" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <polyline points="4,28 12,20 20,17 32,15" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {[
            [4, 28],
            [12, 20],
            [20, 17],
            [32, 15],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case 'stacked_line_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polyline points="4,26 12,22 20,19 32,14" stroke="#4B5563" strokeWidth="1.8" />
          {[
            [4, 26],
            [12, 22],
            [20, 19],
            [32, 14],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#4B5563" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <polyline points="4,19 12,14 20,11 32,7" stroke="#9CA3AF" strokeWidth="1.8" />
          {[
            [4, 19],
            [12, 14],
            [20, 11],
            [32, 7],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case '100_stacked_line_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="8" x2="32" y2="8" stroke="#374151" strokeWidth="1.8" />
          {[4, 12, 20, 32].map((x, i) => (
            <circle key={i} cx={x} cy={8} r="2.2" fill="#374151" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <polyline points="4,24 12,18 20,22 32,16" stroke="#9CA3AF" strokeWidth="1.8" />
          {[
            [4, 24],
            [12, 18],
            [20, 22],
            [32, 16],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
          <line x1="3" y1="4" x2="3" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case '3d_line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Ribbon 1 */}
          <polygon points="4,22 14,14 24,19 32,10 32,14 24,23 14,18 4,26" fill="#9CA3AF" opacity="0.9" />
          {/* Ribbon 2 (Front) */}
          <polygon points="4,28 14,21 24,25 32,16 32,20 24,29 14,25 4,32" fill="#374151" />
          {/* 3D coordinate floor grid lines */}
          <line x1="3" y1="32" x2="16" y2="24" stroke="#6B7280" strokeWidth="1" />
          <line x1="16" y1="24" x2="33" y2="24" stroke="#6B7280" strokeWidth="1" />
        </svg>
      );

    // ----------------------------------------------------
    // PIE (3)
    // ----------------------------------------------------
    case 'pie':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <circle cx="18" cy="18" r="14" fill="#374151" />
          {/* Slice */}
          <path d="M 18 18 L 18 4 A 14 14 0 0 1 31.5 21.5 Z" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'doughnut':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M 18 4 A 14 14 0 1 0 32 18 L 24 18 A 6 6 0 1 1 18 12 Z"
            fill="#374151"
            stroke="#FFFFFF"
            strokeWidth="0.8"
          />
          <path
            d="M 18 4 A 14 14 0 0 1 32 18 L 24 18 A 6 6 0 0 0 18 12 Z"
            fill="#9CA3AF"
            stroke="#FFFFFF"
            strokeWidth="0.8"
          />
        </svg>
      );

    case '3d_pie':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* 3D Base rim depth */}
          <path d="M 4 21 C 4 28 32 28 32 21 L 32 24 C 32 31 4 31 4 24 Z" fill="#1F2937" />
          <path d="M 4 21 C 4 14 32 14 32 21 C 32 28 4 28 4 21 Z" fill="#374151" />
          {/* Lifted slice with 3D edge */}
          <path d="M 18 20 L 18 11 C 24 11 30 14 30 20 Z" fill="#9CA3AF" />
          <path d="M 18 20 L 30 20 L 30 23 L 18 23 Z" fill="#6B7280" />
        </svg>
      );

    // ----------------------------------------------------
    // BAR (6)
    // ----------------------------------------------------
    case 'bar':
    case 'clustered_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="5" width="26" height="5" fill="#1F2937" rx="0.5" />
          <rect x="4" y="12" width="20" height="5" fill="#4B5563" rx="0.5" />
          <rect x="4" y="19" width="14" height="5" fill="#4B5563" rx="0.5" />
          <rect x="4" y="26" width="9" height="5" fill="#4B5563" rx="0.5" />
          <line x1="4" y1="2" x2="4" y2="34" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case 'stacked_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="5" width="16" height="5" fill="#374151" />
          <rect x="20" y="5" width="10" height="5" fill="#9CA3AF" />
          <rect x="4" y="12" width="12" height="5" fill="#374151" />
          <rect x="16" y="12" width="8" height="5" fill="#9CA3AF" />
          <rect x="4" y="19" width="8" height="5" fill="#374151" />
          <rect x="12" y="19" width="7" height="5" fill="#9CA3AF" />
          <rect x="4" y="26" width="6" height="5" fill="#374151" />
          <rect x="10" y="26" width="5" height="5" fill="#9CA3AF" />
          <line x1="4" y1="2" x2="4" y2="34" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case '100_stacked_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="5" width="18" height="5" fill="#374151" />
          <rect x="22" y="5" width="10" height="5" fill="#9CA3AF" />
          <rect x="4" y="12" width="12" height="5" fill="#374151" />
          <rect x="16" y="12" width="16" height="5" fill="#9CA3AF" />
          <rect x="4" y="19" width="20" height="5" fill="#374151" />
          <rect x="24" y="19" width="8" height="5" fill="#9CA3AF" />
          <rect x="4" y="26" width="10" height="5" fill="#374151" />
          <rect x="14" y="26" width="18" height="5" fill="#9CA3AF" />
          <line x1="4" y1="2" x2="4" y2="34" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case '3d_clustered_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {[
            { y: 6, w: 23 },
            { y: 13, w: 17 },
            { y: 20, w: 12 },
            { y: 27, w: 7 },
          ].map((bar, i) => (
            <g key={i}>
              <polygon points={`4,${bar.y} ${4 + bar.w},${bar.y} ${4 + bar.w},${bar.y + 4} 4,${bar.y + 4}`} fill="#4B5563" />
              <polygon points={`4,${bar.y} ${7},${bar.y - 2.5} ${7 + bar.w},${bar.y - 2.5} ${4 + bar.w},${bar.y}`} fill="#9CA3AF" />
              <polygon points={`${4 + bar.w},${bar.y} ${7 + bar.w},${bar.y - 2.5} ${7 + bar.w},${bar.y + 1.5} ${4 + bar.w},${bar.y + 4}`} fill="#1F2937" />
            </g>
          ))}
        </svg>
      );

    case '3d_stacked_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {[
            { y: 6, w1: 14, w2: 9 },
            { y: 13, w1: 10, w2: 7 },
            { y: 20, w1: 7, w2: 6 },
            { y: 27, w1: 5, w2: 4 },
          ].map((b, i) => (
            <g key={i}>
              <polygon points={`4,${b.y} ${4 + b.w1},${b.y} ${4 + b.w1},${b.y + 4} 4,${b.y + 4}`} fill="#374151" />
              <polygon points={`4,${b.y} ${6.5},${b.y - 2} ${6.5 + b.w1},${b.y - 2} ${4 + b.w1},${b.y}`} fill="#6B7280" />
              <polygon points={`${4 + b.w1},${b.y} ${4 + b.w1 + b.w2},${b.y} ${4 + b.w1 + b.w2},${b.y + 4} ${4 + b.w1},${b.y + 4}`} fill="#9CA3AF" />
              <polygon points={`${4 + b.w1},${b.y} ${6.5 + b.w1},${b.y - 2} ${6.5 + b.w1 + b.w2},${b.y - 2} ${4 + b.w1 + b.w2},${b.y}`} fill="#D1D5DB" />
              <polygon points={`${4 + b.w1 + b.w2},${b.y} ${6.5 + b.w1 + b.w2},${b.y - 2} ${6.5 + b.w1 + b.w2},${b.y + 2} ${4 + b.w1 + b.w2},${b.y + 4}`} fill="#1F2937" />
            </g>
          ))}
        </svg>
      );

    case '3d_100_stacked_bar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {[
            { y: 6, w1: 16, w2: 9 },
            { y: 13, w1: 11, w2: 14 },
            { y: 20, w1: 18, w2: 7 },
            { y: 27, w1: 8, w2: 17 },
          ].map((b, i) => (
            <g key={i}>
              <polygon points={`4,${b.y} ${4 + b.w1},${b.y} ${4 + b.w1},${b.y + 4} 4,${b.y + 4}`} fill="#374151" />
              <polygon points={`4,${b.y} ${6.5},${b.y - 2} ${6.5 + b.w1},${b.y - 2} ${4 + b.w1},${b.y}`} fill="#6B7280" />
              <polygon points={`${4 + b.w1},${b.y} ${4 + b.w1 + b.w2},${b.y} ${4 + b.w1 + b.w2},${b.y + 4} ${4 + b.w1},${b.y + 4}`} fill="#9CA3AF" />
              <polygon points={`${4 + b.w1},${b.y} ${6.5 + b.w1},${b.y - 2} ${6.5 + b.w1 + b.w2},${b.y - 2} ${4 + b.w1 + b.w2},${b.y}`} fill="#D1D5DB" />
              <polygon points={`${4 + b.w1 + b.w2},${b.y} ${6.5 + b.w1 + b.w2},${b.y - 2} ${6.5 + b.w1 + b.w2},${b.y + 2} ${4 + b.w1 + b.w2},${b.y + 4}`} fill="#1F2937" />
            </g>
          ))}
        </svg>
      );

    // ----------------------------------------------------
    // AREA (3)
    // ----------------------------------------------------
    case 'area':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon points="4,32 4,24 14,18 24,24 32,15 32,32" fill="#9CA3AF" opacity="0.6" />
          <polygon points="4,32 4,28 14,22 24,27 32,21 32,32" fill="#374151" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case 'stacked_area':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon points="4,32 4,14 14,11 24,15 32,8 32,32" fill="#9CA3AF" />
          <polygon points="4,32 4,22 14,18 24,23 32,16 32,32" fill="#374151" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    case '100_stacked_area':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="6" width="28" height="26" fill="#9CA3AF" />
          <polygon points="4,32 4,22 14,16 24,24 32,14 32,32" fill="#374151" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#4B5563" strokeWidth="1" />
        </svg>
      );

    // ----------------------------------------------------
    // STOCK (1)
    // ----------------------------------------------------
    case 'stock':
    case 'stock_hlc':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Axis */}
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          {/* Candle 1 */}
          <line x1="10" y1="12" x2="10" y2="28" stroke="#1F2937" strokeWidth="1.2" />
          <rect x="8.5" y="16" width="3" height="7" fill="#1F2937" />
          {/* Candle 2 */}
          <line x1="18" y1="8" x2="18" y2="24" stroke="#1F2937" strokeWidth="1.2" />
          <rect x="16.5" y="11" width="3" height="8" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1" />
          {/* Candle 3 */}
          <line x1="26" y1="10" x2="26" y2="26" stroke="#1F2937" strokeWidth="1.2" />
          <rect x="24.5" y="14" width="3" height="7" fill="#1F2937" />
        </svg>
      );

    // ----------------------------------------------------
    // XY SCATTER (5)
    // ----------------------------------------------------
    case 'scatter':
    case 'scatter_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          {[
            [8, 25],
            [12, 17],
            [15, 23],
            [19, 13],
            [23, 16],
            [26, 9],
            [29, 12],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#1F2937" />
          ))}
        </svg>
      );

    case 'scatter_smooth_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          <path d="M 8 26 C 14 26 12 12 19 12 C 24 12 24 22 29 10" stroke="#374151" strokeWidth="1.5" fill="none" />
          {[
            [8, 26],
            [14, 18],
            [19, 12],
            [24, 18],
            [29, 10],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.2" />
          ))}
        </svg>
      );

    case 'scatter_smooth':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          <path d="M 8 26 C 14 26 12 12 19 12 C 24 12 24 22 29 10" stroke="#374151" strokeWidth="1.8" fill="none" />
        </svg>
      );

    case 'scatter_straight_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          <polyline points="8,26 14,14 22,23 29,8" stroke="#374151" strokeWidth="1.5" />
          {[
            [8, 26],
            [14, 14],
            [22, 23],
            [29, 8],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.2" />
          ))}
        </svg>
      );

    case 'scatter_straight':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <line x1="4" y1="4" x2="4" y2="32" stroke="#374151" strokeWidth="1.2" />
          <line x1="4" y1="32" x2="32" y2="32" stroke="#374151" strokeWidth="1.2" />
          <polyline points="8,26 14,14 22,23 29,8" stroke="#374151" strokeWidth="1.8" />
        </svg>
      );

    // ----------------------------------------------------
    // RADAR (3)
    // ----------------------------------------------------
    case 'radar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Concentric webs */}
          <polygon points="18,6 29,14 25,28 11,28 7,14" stroke="#9CA3AF" strokeWidth="0.8" />
          <polygon points="18,12 24,16 22,24 14,24 12,16" stroke="#9CA3AF" strokeWidth="0.8" />
          {/* Spoke lines */}
          <line x1="18" y1="18" x2="18" y2="6" stroke="#D1D5DB" strokeWidth="0.8" />
          <line x1="18" y1="18" x2="29" y2="14" stroke="#D1D5DB" strokeWidth="0.8" />
          <line x1="18" y1="18" x2="25" y2="28" stroke="#D1D5DB" strokeWidth="0.8" />
          <line x1="18" y1="18" x2="11" y2="28" stroke="#D1D5DB" strokeWidth="0.8" />
          <line x1="18" y1="18" x2="7" y2="14" stroke="#D1D5DB" strokeWidth="0.8" />
          {/* Data polyline */}
          <polygon points="18,8 27,15 22,25 12,27 9,15" stroke="#1F2937" strokeWidth="1.5" />
        </svg>
      );

    case 'radar_markers':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon points="18,6 29,14 25,28 11,28 7,14" stroke="#9CA3AF" strokeWidth="0.8" />
          <polygon points="18,12 24,16 22,24 14,24 12,16" stroke="#9CA3AF" strokeWidth="0.8" />
          <polygon points="18,8 27,15 22,25 12,27 9,15" stroke="#1F2937" strokeWidth="1.5" />
          {[
            [18, 8],
            [27, 15],
            [22, 25],
            [12, 27],
            [9, 15],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#1F2937" stroke="#FFFFFF" strokeWidth="1" />
          ))}
        </svg>
      );

    case 'filled_radar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon points="18,6 29,14 25,28 11,28 7,14" stroke="#9CA3AF" strokeWidth="0.8" />
          <polygon points="18,12 24,16 22,24 14,24 12,16" stroke="#9CA3AF" strokeWidth="0.8" />
          <polygon points="18,8 27,15 22,25 12,27 9,15" fill="#4B5563" fillOpacity="0.4" stroke="#1F2937" strokeWidth="1.5" />
        </svg>
      );

    // ----------------------------------------------------
    // COMBO (4)
    // ----------------------------------------------------
    case 'combo':
    case 'combo_column_line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="16" width="5" height="16" fill="#4B5563" />
          <rect x="13" y="12" width="5" height="20" fill="#4B5563" />
          <rect x="21" y="8" width="5" height="24" fill="#4B5563" />
          <rect x="29" y="14" width="5" height="18" fill="#4B5563" />
          <polyline points="4,24 11,18 19,10 27,15 33,7" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case 'combo_column_secondary_line':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="18" width="5" height="14" fill="#4B5563" />
          <rect x="13" y="14" width="5" height="18" fill="#4B5563" />
          <rect x="21" y="10" width="5" height="22" fill="#4B5563" />
          <rect x="29" y="8" width="5" height="24" fill="#4B5563" />
          <polyline points="4,28 12,24 20,17 32,8" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#374151" strokeWidth="1.2" />
          {/* Secondary Axis (Right Dotted Line) */}
          <line x1="33" y1="6" x2="33" y2="32" stroke="#1F2937" strokeWidth="1" strokeDasharray="1.5 1.5" />
        </svg>
      );

    case 'combo_area_column':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          {/* Background Area */}
          <polygon points="4,32 4,22 14,14 24,18 32,10 32,32" fill="#9CA3AF" />
          {/* Foreground Columns */}
          <rect x="6" y="24" width="4.5" height="8" fill="#1F2937" />
          <rect x="13" y="18" width="4.5" height="14" fill="#1F2937" />
          <rect x="20" y="21" width="4.5" height="11" fill="#1F2937" />
          <rect x="27" y="15" width="4.5" height="17" fill="#1F2937" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );

    case 'combo_custom':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="16" width="5" height="16" fill="#4B5563" />
          <rect x="13" y="12" width="5" height="20" fill="#4B5563" />
          <rect x="21" y="8" width="5" height="24" fill="#4B5563" />
          <polyline points="4,24 11,18 19,10 27,15" stroke="#1F2937" strokeWidth="2" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#374151" strokeWidth="1.2" />
          {/* Edit/Custom badge */}
          <circle cx="28" cy="26" r="5" fill="#107C41" />
          <path d="M 26 28 L 29 24 L 30 25 L 27 29 Z" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="18" width="5" height="14" fill="#4B5563" />
          <rect x="13" y="12" width="5" height="20" fill="#4B5563" />
          <rect x="21" y="6" width="5" height="26" fill="#1F2937" />
          <line x1="2" y1="32" x2="34" y2="32" stroke="#374151" strokeWidth="1.2" />
        </svg>
      );
  }
};
