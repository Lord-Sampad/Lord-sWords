import React from 'react';
import { useDocumentStore } from '../../store/documentStore';
import { MinimalistThemeIcon } from './MinimalistThemeIcon';

interface DocxFileIconProps {
  className?: string;
  active?: boolean;
  muted?: boolean;
}

/**
 * Minimalistic .docx file icon designed to clearly distinguish Word (.docx)
 * documents from the Signet Word application icon across tabs and Backstage lists.
 */
export const DocxFileIcon: React.FC<DocxFileIconProps> = ({
  className = 'w-4 h-4 shrink-0',
  active = false,
  muted = false,
}) => {
  const appTheme = useDocumentStore((s) => s.appTheme);
  const sysDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) ||
    appTheme === 'dark' ||
    appTheme === 'colorful-dark' ||
    (appTheme === 'system' && sysDark);

  const strokeColor = muted
    ? isDark
      ? '#94a3b8'
      : '#64748b'
    : isDark
    ? '#60a5fa'
    : '#185abd';
  const fillTint = muted
    ? isDark
      ? 'rgba(148,163,184,0.12)'
      : 'rgba(100,116,139,0.08)'
    : isDark
    ? 'rgba(96,165,250,0.16)'
    : 'rgba(24,90,189,0.10)';
  const wColor = muted
    ? isDark
      ? '#cbd5e1'
      : '#475569'
    : isDark
    ? '#93c5fd'
    : '#185abd';

  const fallbackSvg = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      data-docx-icon="true"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6.25 2.75H14L18.75 7.5V19.75C18.75 20.58 18.08 21.25 17.25 21.25H6.25C5.42 21.25 4.75 20.58 4.75 19.75V4.25C4.75 3.42 5.42 2.75 6.25 2.75Z"
        fill={fillTint}
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 2.75V7.5H18.75"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="7.75"
        y1="8.75"
        x2="11.75"
        y2="8.75"
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M7.85 12.6L9.25 17.4L11.75 13.75L14.25 17.4L15.65 12.6"
        stroke={wColor}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <span data-docx-file-icon="true" className="inline-flex items-center justify-center shrink-0">
      <MinimalistThemeIcon
        iconId="docx_file"
        active={active}
        className={className}
        fallback={fallbackSvg}
      />
    </span>
  );
};
