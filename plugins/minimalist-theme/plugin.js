/**
 * Signet Word Plugin: Minimalistic App & Icons (v1.0.0)
 * Dynamic minimalist system design + colorful-yet-uncluttered icon theme pack.
 */

export const PLUGIN_META = {
  id: 'minimalist-theme',
  name: 'Minimalistic App & Icons',
  version: '1.0.2',
};

export const STYLE_ELEMENT_ID = 'signet-minimalist-theme-css';

/**
 * Curated minimal semantic icon palette: vibrant enough to scan instantly,
 * disciplined enough to never feel cluttered across dense toolbars.
 */
export const MINIMAL_ICON_PALETTE = {
  light: {
    documentBlue: '#2563EB',
    folderAmber: '#D97706',
    actionEmerald: '#059669',
    clipboardIndigo: '#4F46E5',
    cutRose: '#E11D48',
    historySky: '#0284C7',
    mediaCyan: '#0891B2',
    tableTeal: '#0D9488',
    accentViolet: '#7C3AED',
    aiFuchsia: '#9333EA',
    highlightPink: '#DB2777',
    warningAmber: '#D97706',
    neutralSlate: '#475569',
  },
  dark: {
    documentBlue: '#60A5FA',
    folderAmber: '#FBBF24',
    actionEmerald: '#34D399',
    clipboardIndigo: '#818CF8',
    cutRose: '#FB7185',
    historySky: '#38BDF8',
    mediaCyan: '#22D3EE',
    tableTeal: '#2DD4BF',
    accentViolet: '#A78BFA',
    aiFuchsia: '#C084FC',
    highlightPink: '#F472B6',
    warningAmber: '#FBBF24',
    neutralSlate: '#94A3B8',
  },
};

function iconRulesForPalette(mode, palette) {
  const roots =
    mode === 'dark'
      ? [
          'html.dark[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"]',
          'html:not(.dark)[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] .bg-backstage-sidebar-bg',
        ]
      : ['html:not(.dark)[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"]'];

  const scoped = (selectors) =>
    roots
      .flatMap((r) => selectors.map((s) => `${r} ${s}`))
      .join(',\n    ');

  const isSidebarNote = mode === 'dark';

  return `
    /* Primary document, editing & typography operations */
    ${scoped([
      'svg.lucide-file-text',
      'svg.lucide-file-plus',
      'svg.lucide-file-plus2',
      'svg.lucide-file-plus-2',
      'svg.lucide-file-edit',
      'svg.lucide-file-signature',
      'svg.lucide-file-code2',
      'svg.lucide-file-code-2',
      'svg.lucide-file-up',
      'svg.lucide-file-down',
      'svg.lucide-save',
      'svg.lucide-bookmark-plus',
      'svg.lucide-bookmark-check',
      'svg.lucide-bookmark',
      'svg.lucide-link',
      'svg.lucide-link2',
      'svg.lucide-link-2',
      'svg.lucide-book',
      'svg.lucide-book-open',
      'svg.lucide-heading',
      'svg.lucide-pilcrow',
      'svg.lucide-type',
      'svg.lucide-home',
    ])} {
      color: ${palette.documentBlue} !important;
    }

    ${scoped([
      'svg.lucide-folder',
      'svg.lucide-folder-open',
      'svg.lucide-folder-plus',
      'svg.lucide-folder-check',
      'svg.lucide-folder-minus',
      'svg.lucide-highlighter',
      'svg.lucide-message-square',
      'svg.lucide-message-square-plus',
      'svg.lucide-message-square-quote',
      'svg.lucide-message-circle',
      'svg.lucide-sun',
      'svg.lucide-bell',
      'svg.lucide-star',
      'svg.lucide-award',
      'svg.lucide-flag',
      'svg.lucide-pin',
      'svg.lucide-calendar',
      'svg.lucide-calendar-clock',
      'svg.lucide-clock',
      'svg.lucide-coffee',
      'svg.lucide-key',
      'svg.lucide-key-round',
      'svg.lucide-user',
    ])} {
      color: ${palette.folderAmber} !important;
    }

    ${scoped([
      'svg.lucide-check',
      'svg.lucide-check-check',
      'svg.lucide-check-circle',
      'svg.lucide-check-circle2',
      'svg.lucide-check-circle-2',
      'svg.lucide-check-square',
      'svg.lucide-spell-check2',
      'svg.lucide-spell-check-2',
      'svg.lucide-file-spreadsheet',
      'svg.lucide-file-archive',
      'svg.lucide-download',
      'svg.lucide-upload',
      'svg.lucide-upload-cloud',
      'svg.lucide-shield-check',
      'svg.lucide-shield',
      'svg.lucide-thumbs-up',
      'svg.lucide-play',
      'svg.lucide-user-check',
      'svg.lucide-users',
      'svg.lucide-arrow-down-to-line',
      'svg.lucide-arrow-up-circle',
      'svg.lucide-plus',
      'svg.lucide-plus-circle',
    ])} {
      color: ${palette.actionEmerald} !important;
    }

    ${scoped([
      'svg.lucide-copy',
      'svg.lucide-clipboard',
      'svg.lucide-clipboard-paste',
      'svg.lucide-compass',
      'svg.lucide-sliders',
      'svg.lucide-sliders-horizontal',
      'svg.lucide-settings',
      'svg.lucide-settings2',
      'svg.lucide-settings-2',
      'svg.lucide-list',
      'svg.lucide-list-ordered',
      'svg.lucide-list-todo',
      'svg.lucide-list-tree',
      'svg.lucide-list-filter',
      'svg.lucide-indent',
      'svg.lucide-outdent',
      'svg.lucide-arrow-down-a-z',
      'svg.lucide-bold',
      'svg.lucide-italic',
      'svg.lucide-underline',
      'svg.lucide-strikethrough',
      'svg.lucide-subscript',
      'svg.lucide-superscript',
      'svg.lucide-quote',
      'svg.lucide-layers',
      'svg.lucide-hash',
      'svg.lucide-keyboard',
      'svg.lucide-align-left',
      'svg.lucide-align-center',
      'svg.lucide-align-right',
      'svg.lucide-align-justify',
    ])} {
      color: ${palette.clipboardIndigo} !important;
    }

    ${scoped([
      'svg.lucide-scissors',
      'svg.lucide-trash2',
      'svg.lucide-trash-2',
      'svg.lucide-alert-circle',
      'svg.lucide-alert-triangle',
      'svg.lucide-shield-alert',
      'svg.lucide-eraser',
      'svg.lucide-minus-circle',
      'svg.lucide-unlink',
      'svg.lucide-lock',
      'svg.lucide-pause',
      'svg.lucide-volume-x',
      'svg.lucide-wifi-off',
      'svg.lucide-eye-off',
    ])} {
      color: ${palette.cutRose} !important;
    }

    ${scoped([
      'svg.lucide-undo2',
      'svg.lucide-undo-2',
      'svg.lucide-redo2',
      'svg.lucide-redo-2',
      'svg.lucide-refresh-cw',
      'svg.lucide-rotate-ccw',
      'svg.lucide-rotate-cw',
      'svg.lucide-send',
      'svg.lucide-printer',
      'svg.lucide-history',
      'svg.lucide-cloud',
      'svg.lucide-cloud-rain',
      'svg.lucide-arrow-right-left',
      'svg.lucide-move',
      'svg.lucide-move-up',
      'svg.lucide-move-down',
      'svg.lucide-flip-horizontal',
      'svg.lucide-flip-vertical',
      'svg.lucide-corner-down-left',
      'svg.lucide-corner-down-right',
      'svg.lucide-unlock',
      'svg.lucide-wifi',
      'svg.lucide-globe',
    ])} {
      color: ${palette.historySky} !important;
    }

    ${scoped([
      'svg.lucide-image',
      'svg.lucide-languages',
      'svg.lucide-scan-search',
      'svg.lucide-search',
      'svg.lucide-eye',
      'svg.lucide-camera',
      'svg.lucide-video',
      'svg.lucide-music',
      'svg.lucide-headphones',
      'svg.lucide-volume2',
      'svg.lucide-volume-2',
      'svg.lucide-mic',
      'svg.lucide-zoom-in',
      'svg.lucide-zoom-out',
      'svg.lucide-monitor',
      'svg.lucide-laptop',
      'svg.lucide-tablet',
      'svg.lucide-smartphone',
      'svg.lucide-ruler',
      'svg.lucide-wrap-text',
      'svg.lucide-info',
      'svg.lucide-help-circle',
    ])} {
      color: ${palette.mediaCyan} !important;
    }

    ${scoped([
      'svg.lucide-table',
      'svg.lucide-table-cells-merge',
      'svg.lucide-table-cells-split',
      'svg.lucide-columns',
      'svg.lucide-columns2',
      'svg.lucide-columns-2',
      'svg.lucide-columns3',
      'svg.lucide-columns-3',
      'svg.lucide-rows',
      'svg.lucide-layout',
      'svg.lucide-layout-list',
      'svg.lucide-grid',
      'svg.lucide-panel-right-open',
      'svg.lucide-panel-right-close',
      'svg.lucide-panels-top-left',
      'svg.lucide-sidebar-open',
      'svg.lucide-sidebar-close',
      'svg.lucide-box',
      'svg.lucide-square',
      'svg.lucide-bar-chart',
      'svg.lucide-bar-chart2',
      'svg.lucide-bar-chart-2',
      'svg.lucide-bar-chart3',
      'svg.lucide-bar-chart-3',
      'svg.lucide-line-chart',
      'svg.lucide-pie-chart',
      'svg.lucide-activity',
      'svg.lucide-trending-up',
      'svg.lucide-split',
      'svg.lucide-combine',
      'svg.lucide-database',
      'svg.lucide-server',
      'svg.lucide-hard-drive',
    ])} {
      color: ${palette.tableTeal} !important;
    }

    ${scoped([
      'svg.lucide-braces',
      'svg.lucide-puzzle',
      'svg.lucide-git-branch',
      'svg.lucide-git-compare',
      'svg.lucide-layout-grid',
      'svg.lucide-code',
      'svg.lucide-terminal',
      'svg.lucide-cpu',
      'svg.lucide-zap',
      'svg.lucide-shapes',
      'svg.lucide-moon',
      'svg.lucide-store',
      'svg.lucide-tag',
      'svg.lucide-credit-card',
      'svg.lucide-briefcase',
      'svg.lucide-graduation-cap',
      'svg.lucide-scale',
      'svg.lucide-contact',
      'svg.lucide-filter',
    ])} {
      color: ${palette.accentViolet} !important;
    }

    ${scoped([
      'svg.lucide-sparkles',
      'svg.lucide-palette',
      'svg.lucide-paintbrush',
      'svg.lucide-paint-bucket',
      'svg.lucide-pen',
      'svg.lucide-pen-tool',
      'svg.lucide-pencil',
      'svg.lucide-feather',
      'svg.lucide-wand2',
      'svg.lucide-wand-2',
      'svg.lucide-crop',
      'svg.lucide-heart',
      'svg.lucide-gift',
      'svg.lucide-smile',
      'svg.lucide-megaphone',
      'svg.lucide-edit2',
      'svg.lucide-edit-2',
      'svg.lucide-edit3',
      'svg.lucide-edit-3',
      'svg.lucide-share2',
      'svg.lucide-share-2',
      'svg.lucide-external-link',
      'svg.lucide-mouse-pointer',
      'svg.lucide-mouse-pointer-click',
    ])} {
      color: ${palette.highlightPink} !important;
    }

    /* Custom non-Lucide OfficeIcons SVGs mapped semantically by tooltip / title / aria */
    ${scoped([
      'button[title*="Margin" i] svg:not(.lucide)',
      'button[data-ribbon-tooltip*="Margin" i] svg:not(.lucide)',
      'button[title*="Size" i] svg:not(.lucide)',
      'button[title*="Print Layout" i] svg:not(.lucide)',
      'button[title*="Zoom" i] svg:not(.lucide)',
      'button[title*="Switch" i] svg:not(.lucide)',
    ])} {
      color: ${palette.documentBlue} !important;
    }

    ${scoped([
      'button[title*="Orientation" i] svg:not(.lucide)',
      'button[title*="Wrapping" i] svg:not(.lucide)',
      'button[title*="Wrap" i] svg:not(.lucide)',
      'button[title*="Outline" i] svg:not(.lucide)',
      'button[title*="Split" i] svg:not(.lucide)',
      'button[title*="Reset" i] svg:not(.lucide)',
    ])} {
      color: ${palette.folderAmber} !important;
    }

    ${scoped([
      'button[title*="Column" i] svg:not(.lucide)',
      'button[title*="One Page" i] svg:not(.lucide)',
      'button[title*="Multiple Page" i] svg:not(.lucide)',
      'button[title*="Arrange" i] svg:not(.lucide)',
      'button[title*="Page Width" i] svg:not(.lucide)',
    ])} {
      color: ${palette.tableTeal} !important;
    }

    ${scoped([
      'button[title*="Break" i] svg:not(.lucide)',
      'button[title*="Read Mode" i] svg:not(.lucide)',
      'button[title*="Web Layout" i] svg:not(.lucide)',
      'button[title*="Side to Side" i] svg:not(.lucide)',
      'button[title*="Side by Side" i] svg:not(.lucide)',
    ])} {
      color: ${palette.historySky} !important;
    }

    ${scoped([
      'button[title*="Bring" i] svg:not(.lucide)',
      'button[title*="Learning" i] svg:not(.lucide)',
      'button[title*="Macros" i] svg:not(.lucide)',
      'button[title*="Theme" i] svg:not(.lucide)',
    ])} {
      color: ${palette.accentViolet} !important;
    }

    ${scoped([
      'button[title*="Send" i] svg:not(.lucide)',
      'button[title*="Align" i] svg:not(.lucide)',
      'button[title*="Draft" i] svg:not(.lucide)',
      'button[title*="Vertical" i] svg:not(.lucide)',
      'button[title*="Synchronous" i] svg:not(.lucide)',
      'button[title*="New Window" i] svg:not(.lucide)',
    ])} {
      color: ${palette.clipboardIndigo} !important;
    }

    /* Default fallback on any remaining custom ribbon/sidebar/statusbar SVG */
    ${scoped([
      '.office-ribbon svg:not(.lucide)',
      'aside svg:not(.lucide)',
      '.signet-statusbar svg:not(.lucide)',
    ])} {
      color: ${palette.clipboardIndigo};
    }

    /* Override legacy hardcoded Office hex colors inside OfficeIcons.tsx SVGs */
    ${scoped([
      'svg:not(.lucide) [stroke="#185ABD" i]',
      'svg:not(.lucide) [stroke="#0078D4" i]',
      'svg:not(.lucide) [stroke="#2563EB" i]',
      'svg:not(.lucide) [stroke="#005A9E" i]',
    ])} {
      stroke: ${palette.documentBlue} !important;
    }
    ${scoped([
      'svg:not(.lucide) [fill="#185ABD" i]',
      'svg:not(.lucide) [fill="#0078D4" i]',
      'svg:not(.lucide) [fill="#2563EB" i]',
      'svg:not(.lucide) [fill="#4472C4" i]',
      'svg:not(.lucide) [fill="#2E75B6" i]',
      'svg:not(.lucide) [fill="#5B9BD5" i]',
    ])} {
      fill: ${palette.documentBlue} !important;
    }
    ${scoped([
      'svg:not(.lucide) [stroke="#605E5C" i]',
      'svg:not(.lucide) [stroke="#333333" i]',
      'svg:not(.lucide) [stroke="#1E293B" i]',
      'svg:not(.lucide) [stroke="#475569" i]',
      'svg:not(.lucide) [stroke="#323130" i]',
      'svg:not(.lucide) [stroke="#888888" i]',
    ])} {
      stroke: ${palette.neutralSlate} !important;
    }
    ${scoped([
      'svg:not(.lucide) [fill="#605E5C" i]',
      'svg:not(.lucide) [fill="#323130" i]',
      'svg:not(.lucide) [fill="#475569" i]',
      'svg:not(.lucide) [fill="#71717A" i]',
    ])} {
      fill: ${palette.neutralSlate} !important;
    }
    ${scoped([
      'svg:not(.lucide) [stroke="#C27D00" i]',
      'svg:not(.lucide) [stroke="#B45309" i]',
      'svg:not(.lucide) [stroke="#E69500" i]',
      'svg:not(.lucide) [stroke="#EA580C" i]',
    ])} {
      stroke: ${palette.folderAmber} !important;
    }
    ${scoped([
      'svg:not(.lucide) [fill="#E69500" i]',
      'svg:not(.lucide) [fill="#C27D00" i]',
      'svg:not(.lucide) [fill="#F4B042" i]',
      'svg:not(.lucide) [fill="#FFC000" i]',
      'svg:not(.lucide) [fill="#FF8C00" i]',
      'svg:not(.lucide) [fill="#D83B01" i]',
      'svg:not(.lucide) [fill="#ED7D31" i]',
      'svg:not(.lucide) [fill="#EA580C" i]',
    ])} {
      fill: ${palette.folderAmber} !important;
    }
    ${scoped([
      'svg:not(.lucide) [stroke="#107C41" i]',
      'svg:not(.lucide) [stroke="#059669" i]',
      'svg:not(.lucide) [stroke="#16A34A" i]',
    ])} {
      stroke: ${palette.actionEmerald} !important;
    }
    ${scoped([
      'svg:not(.lucide) [fill="#107C41" i]',
      'svg:not(.lucide) [fill="#70AD47" i]',
    ])} {
      fill: ${palette.actionEmerald} !important;
    }
    ${scoped([
      'svg:not(.lucide) [stroke="#DC2626" i]',
      'svg:not(.lucide) [stroke="#E81123" i]',
    ])} {
      stroke: ${palette.cutRose} !important;
    }
    ${scoped([
      'svg:not(.lucide) [fill="#E81123" i]',
      'svg:not(.lucide) [fill="#DC2626" i]',
    ])} {
      fill: ${palette.cutRose} !important;
    }

    /* Keep active solid-background buttons readable with crisp contrast */
    ${scoped([
      'button.bg-brand-primary svg.lucide',
      'button.bg-violet-600 svg.lucide',
      'button.bg-\\[\\#185ABD\\] svg.lucide',
    ])} {
      color: #FFFFFF !important;
    }

    /* Keep dense micro-chevrons, directional & close controls calm & uncluttered */
    ${scoped([
      'svg.lucide-chevron-down',
      'svg.lucide-chevron-up',
      'svg.lucide-chevron-left',
      'svg.lucide-chevron-right',
      'svg.lucide-chevrons-left',
      'svg.lucide-chevrons-right',
      'svg.lucide-x',
      'svg.lucide-minus',
      'svg.lucide-grip-vertical',
      'svg.lucide-grip-horizontal',
      'svg.lucide-loader2',
      'svg.lucide-loader-2',
      'svg.lucide-arrow-left',
      'svg.lucide-arrow-right',
      'svg.lucide-arrow-up',
      'svg.lucide-arrow-down',
      'svg.lucide-arrow-up-right',
      'svg.lucide-circle',
    ])} {
      color: ${palette.neutralSlate} !important;
    }

    /* Semantic override for primary action X buttons like Reject Change */
    ${scoped([
      'button[title*="Reject" i] svg.lucide-x',
      'button[data-ribbon-tooltip*="Reject" i] svg.lucide-x',
      'button[title*="Delete" i] svg.lucide-x',
    ])} {
      color: ${palette.cutRose} !important;
    }

    ${
      isSidebarNote
        ? `
    html:not(.dark)[data-icon-theme="minimalism"] .bg-backstage-sidebar-bg svg.lucide-arrow-left {
      color: #E2E8F0 !important;
    }
    `
        : ''
    }
  `;
}

export function buildMinimalistStylesheet(settings = {}) {
  const lessText = settings.reduceTextLabels !== false;
  const colorfulIcons = settings.colorfulIcons !== false;

  return `
    /* =========================================================================
       SIGNET WORD MINIMALISM THEME & SYSTEM ICON PACK
       ========================================================================= */

    /* 1. Clean Minimal System Palette (Light Mode) */
    html:not(.dark)[data-app-style="minimalism"] {
      --app-bg: #F6F7F9 !important;
      --app-text: #0F172A !important;
      --app-text-muted: #64748B !important;
      --app-border: rgba(15, 23, 42, 0.08) !important;
      --app-border-subtle: rgba(15, 23, 42, 0.05) !important;

      --titlebar-bg: #FFFFFF !important;
      --titlebar-border: rgba(15, 23, 42, 0.08) !important;
      --titlebar-text: #0F172A !important;

      --statusbar-bg: #FFFFFF !important;
      --statusbar-border: rgba(15, 23, 42, 0.08) !important;
      --statusbar-text: #475569 !important;

      --ribbon-bg: #FFFFFF !important;
      --ribbon-toolbar-bg: #FAFAFC !important;
      --ribbon-tab-active-bg: #FAFAFC !important;
      --ribbon-tab-active-text: #0F172A !important;
      --ribbon-border: rgba(15, 23, 42, 0.08) !important;
      --ribbon-btn-hover: rgba(15, 23, 42, 0.05) !important;
      --ribbon-btn-active: rgba(37, 99, 235, 0.1) !important;
      --ribbon-text: #1E293B !important;
      --ribbon-text-muted: #64748B !important;

      --canvas-bg: #F1F4F8 !important;
      --ruler-bg: #FAFAFC !important;
      --ruler-printable-bg: #FFFFFF !important;
      --ruler-margin-bg: #EEF2F6 !important;
      --ruler-border: rgba(15, 23, 42, 0.08) !important;
      --ruler-ticks: #94A3B8 !important;

      --backstage-sidebar-bg: #0F172A !important;
      --backstage-sidebar-hover: #1E293B !important;
      --backstage-sidebar-active: #2563EB !important;
      --backstage-content-bg: #F8FAFC !important;
      --backstage-card-bg: #FFFFFF !important;
      --backstage-border: rgba(15, 23, 42, 0.08) !important;

      --pane-bg: #FAFAFC !important;
      --pane-header-bg: #FFFFFF !important;
      --pane-border: rgba(15, 23, 42, 0.08) !important;

      --icon-sheet-fill: #FFFFFF;
      --icon-sheet-stroke: #475569;
      --icon-sheet-substroke: #CBD5E1;
      --icon-grid-fill: #F1F5F9;
      --icon-circle-fill: #FFFFFF;
      --icon-text-color: #1E293B;
    }

    /* 2. Clean Obsidian Minimalism Palette (Dark Mode) */
    html.dark[data-app-style="minimalism"] {
      --app-bg: #111114 !important;
      --titlebar-bg: #141418 !important;
      --titlebar-border: rgba(255, 255, 255, 0.08) !important;
      --statusbar-bg: #141418 !important;
      --statusbar-border: rgba(255, 255, 255, 0.08) !important;
      --ribbon-bg: #141418 !important;
      --ribbon-toolbar-bg: #18181D !important;
      --ribbon-border: rgba(255, 255, 255, 0.08) !important;
      --ribbon-btn-hover: rgba(255, 255, 255, 0.07) !important;
      --canvas-bg: #0D0D10 !important;
      --ruler-bg: #16161A !important;
      --ruler-margin-bg: #121215 !important;
      --ruler-border: rgba(255, 255, 255, 0.07) !important;
      --pane-bg: #16161A !important;
      --pane-header-bg: #141418 !important;
      --pane-border: rgba(255, 255, 255, 0.08) !important;

      --icon-sheet-fill: #1E293B;
      --icon-sheet-stroke: #94A3B8;
      --icon-sheet-substroke: #334155;
      --icon-grid-fill: #1E293B;
      --icon-circle-fill: #1E293B;
      --icon-text-color: #E2E8F0;
    }

    html.dark[data-app-style="minimalism"] .office-ribbon-track button span[style*="rgb(30, 41, 59)"],
    html.dark[data-app-style="minimalism"] .office-ribbon-track button div[style*="rgb(30, 41, 59)"],
    html.dark[data-app-style="minimalism"] .office-ribbon-track button span[style*="#1E293B" i],
    html.dark[data-app-style="minimalism"] .office-ribbon-track button div[style*="#1E293B" i] {
      color: #E2E8F0 !important;
    }

    /* 3. Light Minimalism Contrast Fix for Titlebar & StatusBar (excludes popovers) */
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar {
      box-shadow: none !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/90,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/85,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/90 {
      color: #0F172A !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/80,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/75,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/70,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/60,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/80,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/70,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/60,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *):not(.lucide).text-white\\/50 {
      color: #64748B !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).text-white\\/30,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).text-white\\/40 {
      color: #CBD5E1 !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).bg-black\\/15,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).bg-white\\/10,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).bg-white\\/15,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).bg-white\\/10,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).bg-white\\/15 {
      background-color: rgba(15, 23, 42, 0.05) !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).hover\\:bg-white\\/15:hover,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).hover\\:bg-white\\/20:hover,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).hover\\:bg-white\\/15:hover,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).hover\\:bg-white\\/20:hover {
      background-color: rgba(15, 23, 42, 0.08) !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).border-white\\/20,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).border-white\\/25,
    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar :not(.z-50):not(.z-50 *).bg-white\\/20,
    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar :not(.z-50):not(.z-50 *).border-white\\/20 {
      border-color: rgba(15, 23, 42, 0.12) !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-titlebar input::placeholder {
      color: #94A3B8 !important;
    }

    html:not(.dark)[data-app-style="minimalism"] .signet-statusbar input[type="range"] {
      background-color: rgba(15, 23, 42, 0.15) !important;
      accent-color: #2563EB !important;
    }

    /* 4. Minimalist Chrome Geometry & Paper Polish */
    html[data-app-style="minimalism"] .office-ribbon {
      box-shadow: none !important;
    }

    html[data-app-style="minimalism"] .office-ribbon-track button {
      border-radius: 7px !important;
    }

    html[data-app-style="minimalism"] .document-page {
      box-shadow: 0 6px 28px rgba(15, 23, 42, 0.06), 0 1px 4px rgba(15, 23, 42, 0.04) !important;
      border-radius: 4px !important;
    }

    html[data-app-style="minimalism"] aside {
      box-shadow: none !important;
    }

    /* 5. Minimalist System Icon Geometry across ALL SVGs (Lucide + Custom OfficeIcons) */
    html[data-icon-theme="minimalism"] svg.lucide,
    html[data-icon-theme="minimalism"] .office-ribbon svg:not(.lucide):not([data-minimalist-icon]),
    html[data-icon-theme="minimalism"] aside svg:not(.lucide):not([data-minimalist-icon]),
    html[data-icon-theme="minimalism"] .signet-statusbar svg:not(.lucide):not([data-minimalist-icon]) {
      stroke-width: 1.5px !important;
      stroke-linecap: round !important;
      stroke-linejoin: round !important;
      transition: color 0.14s ease, opacity 0.14s ease;
    }

    /* Rounded minimal geometry on toolbar buttons without overwriting active/selected toggle highlights or color swatches */
    html[data-icon-theme="minimalism"] .office-ribbon-track button:not([style*="background"]),
    html[data-icon-theme="minimalism"] aside button:has(svg) {
      border-radius: 7px !important;
    }

    /* Minimalist typography keycaps for B/I/U/S/π/Ω glyph buttons */
    html[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] .office-ribbon-track button:has(> span.text-xl) > span.text-xl {
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif !important;
      font-weight: 600 !important;
      color: #4F46E5 !important;
    }

    html.dark[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] .office-ribbon-track button:has(> span.text-xl) > span.text-xl {
      color: #818CF8 !important;
    }

    ${
      colorfulIcons
        ? `
    html[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] svg.lucide rect,
    html[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] svg.lucide circle,
    html[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] svg.lucide polygon,
    html[data-icon-theme="minimalism"][data-minimalism-colorful-icons="true"] svg.lucide ellipse {
      fill: color-mix(in srgb, currentColor 13%, transparent);
    }
    ${iconRulesForPalette('light', MINIMAL_ICON_PALETTE.light)}
    ${iconRulesForPalette('dark', MINIMAL_ICON_PALETTE.dark)}
    `
        : ''
    }

    /* 6. Less-Text Minimalist Interface across ALL 14+ Ribbon Tabs */
    ${
      lessText
        ? `
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-body {
      height: auto !important;
      min-height: 70px !important;
      padding-top: 4px !important;
      padding-bottom: 4px !important;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track {
      height: auto !important;
      min-height: 62px !important;
      align-items: center !important;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track > div[data-testid="curly-ribbon-tab-content"] {
      height: auto !important;
      min-height: 62px !important;
      align-items: center !important;
    }

    /* Hide ALL bottom group caption labels across ALL tabs (Home, Insert..View, contextual tabs & Curly plugin tab) */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] [data-testid="curly-ribbon-tab-content"] > div.justify-between {
      justify-content: center !important;
      position: relative;
      height: auto !important;
      min-height: 62px;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full:has(> div:last-child button) {
      padding-right: 18px !important;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > span:last-child,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] [data-testid="curly-ribbon-tab-content"] > div.justify-between > span:last-child,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div.text-\\[10px\\]:not(.h-\\[68px\\]):last-child:not(:has(button)),
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div:not(.h-\\[68px\\]):last-child:not(:has(button)):has(> span.text-\\[10px\\]) {
      display: none !important;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div.text-\\[10px\\]:not(.h-\\[68px\\]):last-child:has(button),
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div:not(.h-\\[68px\\]):last-child:has(button):has(> span.text-\\[10px\\]) {
      position: absolute !important;
      bottom: 1px !important;
      right: 3px !important;
      width: auto !important;
      padding: 0 !important;
      z-index: 2;
    }

    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div.text-\\[10px\\]:not(.h-\\[68px\\]):last-child:has(button) > span,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .justify-between.h-full > div:not(.h-\\[68px\\]):last-child:has(button):has(> span.text-\\[10px\\]) > span {
      display: none !important;
    }

    /* Compact View tab Show checkboxes so they center cleanly without crowding */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track label:has(input[type="checkbox"]) {
      line-height: 1.15 !important;
    }

    /* Hide verbose text spans on top-level ribbon icon buttons while protecting ALL open dropdowns/banners (absolute/fixed), status pills, selects & custom labels */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track button:not([class*="absolute"] *):not([class*="fixed"] *):has(svg:not(.lucide-chevron-down):not(.lucide-chevron-up)):not(:has(select)):not([data-keep-label]) span:not(.sr-only):not([data-keep-label]):not([class*="absolute"]):not(:has(svg)):not(:has(span)) {
      display: none !important;
    }

    /* Hide direct text nodes wrapped inside a span that also wraps a ChevronDown (e.g. "Cover Page" in InsertTab) while keeping ChevronDown visible */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track button:not([class*="absolute"] *):not([class*="fixed"] *):has(svg:not(.lucide-chevron-down):not(.lucide-chevron-up)):not(:has(select)):not([data-keep-label]) > span:has(> svg.lucide-chevron-down) {
      font-size: 0 !important;
      line-height: 0 !important;
      gap: 0 !important;
      margin-top: 2px !important;
    }

    /* Hide bottom split-button caption text (e.g., "Paste" under gold Clipboard icon) while keeping ChevronDown clickable */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track .flex-col:has(> button svg:not(.lucide-chevron-down):not(.lucide-chevron-up)) > button:not(:has(svg:not(.lucide-chevron-down):not(.lucide-chevron-up))) span:not(.sr-only):not([data-keep-label]):not(:has(svg)):not(:has(span)) {
      display: none !important;
    }

    /* Hide caption label under typography glyph buttons ("Equation" under π, "Symbol" under Ω) while keeping π and Ω glyphs centered */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .office-ribbon-track button:not([class*="absolute"] *):not([class*="fixed"] *):has(> span.text-xl) span:not(.text-xl):not(:has(svg)):not(:has(span)) {
      display: none !important;
    }

    /* Less-text on Status Bar (keep numbers, zoom %, and colorful status icons) */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .signet-statusbar [data-status-bar-item="spellCheck"] > span,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .signet-statusbar [data-status-bar-item="autoSave"] > span,
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .signet-statusbar [data-status-bar-item="viewModes"] button > span {
      display: none !important;
    }

    /* Less-text on Sidebar tab cards ("Click to view" / "Active Document") */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] aside .group .text-\\[9px\\].font-mono {
      display: none !important;
    }

    /* Less-text on Titlebar status pill label (keep colored indicator dot/icon) */
    html[data-app-style="minimalism"][data-minimalism-less-text="true"] .signet-titlebar [data-tauri-drag-region] > .flex.items-center.gap-1.text-\\[10px\\] span > span:last-child {
      display: none !important;
    }
    `
        : ''
    }
  `;
}

export function applyTheme(settings = {}) {
  if (typeof document === 'undefined') return;
  const mode = settings.appearanceMode === 'legacy' ? 'legacy' : 'minimalism';
  if (mode === 'legacy') {
    dispose();
    return;
  }

  const root = document.documentElement;
  root.setAttribute('data-app-style', 'minimalism');
  root.setAttribute('data-icon-theme', 'minimalism');
  root.setAttribute('data-minimalism-less-text', settings.reduceTextLabels === false ? 'false' : 'true');
  root.setAttribute('data-minimalism-colorful-icons', settings.colorfulIcons === false ? 'false' : 'true');

  // Clear inline colorful-chrome overrides so minimalist neutral tokens take effect cleanly
  [
    '--titlebar-bg',
    '--titlebar-border',
    '--titlebar-text',
    '--statusbar-bg',
    '--statusbar-border',
    '--statusbar-text',
    '--backstage-sidebar-bg',
    '--backstage-sidebar-hover',
    '--backstage-sidebar-active',
    '--ribbon-bg',
    '--ribbon-toolbar-bg',
    '--ribbon-border',
    '--app-bg',
    '--canvas-bg',
    '--backstage-content-bg',
  ].forEach((prop) => root.style.removeProperty(prop));

  let styleEl = document.getElementById(STYLE_ELEMENT_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = buildMinimalistStylesheet(settings);
}

export function dispose() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.removeAttribute('data-app-style');
  root.removeAttribute('data-icon-theme');
  root.removeAttribute('data-minimalism-less-text');
  root.removeAttribute('data-minimalism-colorful-icons');
  const styleEl = document.getElementById(STYLE_ELEMENT_ID);
  if (styleEl) styleEl.remove();
}

export function getMinimalistIconSpec(iconId, opts = {}) {
  const isDark = Boolean(opts.isDark);
  const colorful = opts.colorful !== false;
  const active = Boolean(opts.active);

  const p = colorful
    ? isDark
      ? MINIMAL_ICON_PALETTE.dark
      : MINIMAL_ICON_PALETTE.light
    : {
        documentBlue: isDark ? '#CBD5E1' : '#475569',
        folderAmber: isDark ? '#CBD5E1' : '#475569',
        actionEmerald: isDark ? '#CBD5E1' : '#475569',
        clipboardIndigo: isDark ? '#CBD5E1' : '#475569',
        cutRose: isDark ? '#FCA5A5' : '#DC2626',
        historySky: isDark ? '#CBD5E1' : '#475569',
        mediaCyan: isDark ? '#CBD5E1' : '#475569',
        tableTeal: isDark ? '#CBD5E1' : '#475569',
        accentViolet: isDark ? '#CBD5E1' : '#475569',
        highlightPink: isDark ? '#CBD5E1' : '#475569',
        neutralSlate: isDark ? '#94A3B8' : '#64748B',
      };

  const tint = (hex) => (colorful ? `${hex}22` : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)');

  switch (iconId) {
    case 'view_read_mode':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'path', d: 'M3 5.5C3 4.67 3.67 4 4.5 4H10.5C11.33 4 12 4.67 12 5.5V19.5C12 18.67 11.33 18 10.5 18H4.5C3.67 18 3 17.33 3 16.5V5.5Z', fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.6 },
          { tag: 'path', d: 'M21 5.5C21 4.67 20.33 4 19.5 4H13.5C12.67 4 12 4.67 12 5.5V19.5C12 18.67 12.67 18 13.5 18H19.5C20.33 18 21 17.33 21 16.5V5.5Z', fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.6 },
          { tag: 'line', x1: 6, y1: 8.5, x2: 9.5, y2: 8.5, stroke: p.clipboardIndigo, strokeWidth: 1.5, strokeLinecap: 'round' },
          { tag: 'line', x1: 14.5, y1: 8.5, x2: 18, y2: 8.5, stroke: p.clipboardIndigo, strokeWidth: 1.5, strokeLinecap: 'round' },
        ],
      };
    case 'view_print_layout':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'rect', x: 5, y: 3, width: 14, height: 18, rx: 3, fill: tint(p.documentBlue), stroke: p.documentBlue, strokeWidth: 1.6 },
          { tag: 'line', x1: 8.5, y1: 8.5, x2: 15.5, y2: 8.5, stroke: p.documentBlue, strokeWidth: 1.6, strokeLinecap: 'round' },
          { tag: 'line', x1: 8.5, y1: 12.5, x2: 15.5, y2: 12.5, stroke: p.neutralSlate, strokeWidth: 1.5, strokeLinecap: 'round' },
          { tag: 'line', x1: 8.5, y1: 16, x2: 12.5, y2: 16, stroke: p.neutralSlate, strokeWidth: 1.5, strokeLinecap: 'round' },
        ],
      };
    case 'view_web_layout':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'circle', cx: 12, cy: 12, r: 8.5, fill: tint(p.mediaCyan), stroke: p.mediaCyan, strokeWidth: 1.6 },
          { tag: 'ellipse', cx: 12, cy: 12, rx: 3.6, ry: 8.5, fill: 'none', stroke: p.mediaCyan, strokeWidth: 1.4 },
          { tag: 'line', x1: 3.8, y1: 12, x2: 20.2, y2: 12, stroke: p.mediaCyan, strokeWidth: 1.4, strokeLinecap: 'round' },
        ],
      };
    case 'view_outline':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'circle', cx: 4, cy: 4.5, r: 1.3, fill: p.tableTeal },
          { tag: 'line', x1: 7.5, y1: 4.5, x2: 15, y2: 4.5, stroke: p.tableTeal, strokeWidth: 1.6, strokeLinecap: 'round' },
          { tag: 'circle', cx: 6, cy: 9, r: 1.15, fill: p.neutralSlate },
          { tag: 'line', x1: 9, y1: 9, x2: 15, y2: 9, stroke: p.neutralSlate, strokeWidth: 1.5, strokeLinecap: 'round' },
          { tag: 'circle', cx: 6, cy: 13.5, r: 1.15, fill: p.neutralSlate },
          { tag: 'line', x1: 9, y1: 13.5, x2: 13.5, y2: 13.5, stroke: p.neutralSlate, strokeWidth: 1.5, strokeLinecap: 'round' },
        ],
      };
    case 'view_draft':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 3, y: 2.5, width: 12, height: 13, rx: 2.5, fill: tint(p.historySky), stroke: p.historySky, strokeWidth: 1.4 },
          { tag: 'line', x1: 6, y1: 6.5, x2: 12, y2: 6.5, stroke: p.historySky, strokeWidth: 1.5, strokeLinecap: 'round' },
          { tag: 'line', x1: 6, y1: 9.8, x2: 12, y2: 9.8, stroke: p.neutralSlate, strokeWidth: 1.4, strokeLinecap: 'round' },
          { tag: 'line', x1: 6, y1: 12.8, x2: 9.5, y2: 12.8, stroke: p.neutralSlate, strokeWidth: 1.4, strokeLinecap: 'round' },
        ],
      };
    case 'view_learning_tools':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'path', d: 'M4 6.5C4 5.4 4.9 4.5 6 4.5H11C11.55 4.5 12 4.95 12 5.5V19C12 18.45 11.55 18 11 18H6C4.9 18 4 17.1 4 16V6.5Z', fill: tint(p.accentViolet), stroke: p.accentViolet, strokeWidth: 1.6 },
          { tag: 'path', d: 'M20 6.5C20 5.4 19.1 4.5 18 4.5H13C12.45 4.5 12 4.95 12 5.5V19C12 18.45 12.45 18 13 18H18C19.1 18 20 17.1 20 16V6.5Z', fill: tint(p.accentViolet), stroke: p.accentViolet, strokeWidth: 1.6 },
          { tag: 'path', d: 'M15.5 10.5L16.2 8.8L16.9 10.5L18.5 11.2L16.9 11.9L16.2 13.5L15.5 11.9L13.9 11.2Z', fill: p.accentViolet },
        ],
      };
    case 'view_movement_vertical':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 3.5, y: 2.5, width: 11, height: 5.5, rx: 1.5, fill: tint(p.historySky), stroke: p.historySky, strokeWidth: 1.4 },
          { tag: 'rect', x: 3.5, y: 10, width: 11, height: 5.5, rx: 1.5, fill: tint(p.historySky), stroke: p.historySky, strokeWidth: 1.4 },
        ],
      };
    case 'view_movement_side':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2, y: 3.5, width: 6, height: 11, rx: 1.5, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
          { tag: 'rect', x: 10, y: 3.5, width: 6, height: 11, rx: 1.5, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
        ],
      };
    case 'view_switch_modes':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: active
          ? [
              { tag: 'circle', cx: 9, cy: 9, r: 3.5, fill: tint(p.folderAmber), stroke: p.folderAmber, strokeWidth: 1.5 },
              { tag: 'path', d: 'M9 2.5V4M9 14V15.5M2.5 9H4M14 9H15.5M4.4 4.4L5.5 5.5M12.5 12.5L13.6 13.6M4.4 13.6L5.5 12.5M12.5 5.5L13.6 4.4', stroke: p.folderAmber, strokeWidth: 1.4, strokeLinecap: 'round' },
            ]
          : [
              { tag: 'path', d: 'M13.5 10.8A5 5 0 0 1 7.2 4.5A5 5 0 1 0 13.5 10.8Z', fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.5, strokeLinejoin: 'round' },
            ],
      };
    case 'view_window_theme':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'circle', cx: 6, cy: 6, r: 2.3, fill: tint(p.documentBlue), stroke: p.documentBlue, strokeWidth: 1.3 },
          { tag: 'circle', cx: 12, cy: 6, r: 2.3, fill: tint(p.highlightPink), stroke: p.highlightPink, strokeWidth: 1.3 },
          { tag: 'circle', cx: 6, cy: 12, r: 2.3, fill: tint(p.actionEmerald), stroke: p.actionEmerald, strokeWidth: 1.3 },
          { tag: 'circle', cx: 12, cy: 12, r: 2.3, fill: tint(p.folderAmber), stroke: p.folderAmber, strokeWidth: 1.3 },
        ],
      };
    case 'view_zoom_dialog':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'circle', cx: 10.5, cy: 10.5, r: 6.5, fill: tint(p.mediaCyan), stroke: p.mediaCyan, strokeWidth: 1.7 },
          { tag: 'line', x1: 15.5, y1: 15.5, x2: 20, y2: 20, stroke: p.mediaCyan, strokeWidth: 1.9, strokeLinecap: 'round' },
        ],
      };
    case 'view_zoom_100':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'rect', x: 3.5, y: 4.5, width: 17, height: 15, rx: 4, fill: tint(p.documentBlue), stroke: p.documentBlue, strokeWidth: 1.6 },
          { tag: 'path', d: 'M7.5 10L9 8.8V15.2M15 10L16.5 8.8V15.2', fill: 'none', stroke: p.documentBlue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
          { tag: 'circle', cx: 12, cy: 10.3, r: 0.85, fill: p.documentBlue },
          { tag: 'circle', cx: 12, cy: 13.8, r: 0.85, fill: p.documentBlue },
        ],
      };
    case 'view_one_page':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 4.5, y: 2.5, width: 9, height: 13, rx: 2, fill: tint(p.documentBlue), stroke: p.documentBlue, strokeWidth: 1.5 },
        ],
      };
    case 'view_multiple_pages':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 2.5, width: 5.5, height: 5.5, rx: 1.3, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
          { tag: 'rect', x: 10, y: 2.5, width: 5.5, height: 5.5, rx: 1.3, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
          { tag: 'rect', x: 2.5, y: 10, width: 5.5, height: 5.5, rx: 1.3, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
          { tag: 'rect', x: 10, y: 10, width: 5.5, height: 5.5, rx: 1.3, fill: tint(p.tableTeal), stroke: p.tableTeal, strokeWidth: 1.4 },
        ],
      };
    case 'view_page_width':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 3.5, width: 13, height: 11, rx: 2, fill: tint(p.historySky), stroke: p.historySky, strokeWidth: 1.4 },
          { tag: 'path', d: 'M6.5 9H11.5M6.5 9L8 7.5M6.5 9L8 10.5M11.5 9L10 7.5M11.5 9L10 10.5', fill: 'none', stroke: p.historySky, strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round' },
        ],
      };
    case 'view_new_window':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 3.5, width: 11, height: 9, rx: 2, fill: tint(p.actionEmerald), stroke: p.actionEmerald, strokeWidth: 1.4 },
          { tag: 'path', d: 'M13.5 10.5V15.5M11 13H16', stroke: p.actionEmerald, strokeWidth: 1.6, strokeLinecap: 'round' },
        ],
      };
    case 'view_arrange_all':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 2.5, width: 13, height: 5.5, rx: 1.5, fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.4 },
          { tag: 'rect', x: 2.5, y: 10, width: 13, height: 5.5, rx: 1.5, fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.4 },
        ],
      };
    case 'view_split_window': {
      const splitColor = active ? p.cutRose : p.historySky;
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 2.5, width: 13, height: 13, rx: 2, fill: tint(splitColor), stroke: p.neutralSlate, strokeWidth: 1.3 },
          { tag: 'line', x1: 2, y1: 9, x2: 16, y2: 9, stroke: splitColor, strokeWidth: 2, strokeLinecap: 'round' },
        ],
      };
    }
    case 'view_side_by_side':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2.5, y: 3, width: 5.5, height: 12, rx: 1.5, fill: tint(p.mediaCyan), stroke: p.mediaCyan, strokeWidth: 1.4 },
          { tag: 'rect', x: 10, y: 3, width: 5.5, height: 12, rx: 1.5, fill: tint(p.mediaCyan), stroke: p.mediaCyan, strokeWidth: 1.4 },
        ],
      };
    case 'view_sync_scrolling':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'rect', x: 2, y: 3.5, width: 4.5, height: 11, rx: 1.2, fill: tint(p.accentViolet), stroke: p.neutralSlate, strokeWidth: 1.3 },
          { tag: 'rect', x: 11.5, y: 3.5, width: 4.5, height: 11, rx: 1.2, fill: tint(p.accentViolet), stroke: p.neutralSlate, strokeWidth: 1.3 },
          { tag: 'path', d: 'M9 4.5V13.5M7.5 6L9 4.5L10.5 6M7.5 12L9 13.5L10.5 12', fill: 'none', stroke: p.accentViolet, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' },
        ],
      };
    case 'view_reset_position':
      return {
        viewBox: '0 0 18 18',
        size: 16,
        shapes: [
          { tag: 'path', d: 'M14 9A5 5 0 1 1 12.5 5.4M14 3.5V6.5H11', fill: 'none', stroke: p.folderAmber, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
        ],
      };
    case 'view_switch_windows':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'rect', x: 3.5, y: 8, width: 12.5, height: 11.5, rx: 2.8, fill: tint(p.neutralSlate), stroke: p.neutralSlate, strokeWidth: 1.5 },
          { tag: 'rect', x: 8, y: 4.5, width: 12.5, height: 11.5, rx: 2.8, fill: tint(p.clipboardIndigo), stroke: p.clipboardIndigo, strokeWidth: 1.6 },
          { tag: 'line', x1: 11, y1: 8, x2: 17.5, y2: 8, stroke: p.clipboardIndigo, strokeWidth: 1.5, strokeLinecap: 'round' },
        ],
      };
    case 'view_macros':
      return {
        viewBox: '0 0 24 24',
        size: 24,
        shapes: [
          { tag: 'rect', x: 3.5, y: 4.5, width: 17, height: 15, rx: 4, fill: tint(p.folderAmber), stroke: p.folderAmber, strokeWidth: 1.6 },
          { tag: 'path', d: 'M8 9.5L11 12L8 14.5', fill: 'none', stroke: p.folderAmber, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
          { tag: 'line', x1: 12.5, y1: 14.5, x2: 16, y2: 14.5, stroke: p.folderAmber, strokeWidth: 1.7, strokeLinecap: 'round' },
        ],
      };

    default: {
      const darkMode = Boolean(opts.isDark);
      const isColorful = opts.colorful !== false;
      const isActive = Boolean(opts.active);
      const ink = darkMode ? '#cbd5e1' : '#334155';
      const muted = darkMode ? '#94a3b8' : '#64748b';
      const c = (lightHex, darkHex) => (isColorful ? (darkMode ? darkHex : lightHex) : ink);
      const blue = c('#2563eb', '#60a5fa');
      const sky = c('#0284c7', '#38bdf8');
      const indigo = c('#4f46e5', '#818cf8');
      const violet = c('#7c3aed', '#a78bfa');
      const teal = c('#0d9488', '#2dd4bf');
      const emerald = c('#059669', '#34d399');
      const amber = c('#d97706', '#fbbf24');
      const rose = c('#e11d48', '#fb7185');

      switch (iconId) {
        // ── References Tab ────────────────────────────────────────────
        case 'ref_toc':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 3.5, fill: tint(sky), stroke: ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 7.5, y1: 7.5, x2: 16.5, y2: 7.5, stroke: teal, strokeWidth: 1.8, strokeLinecap: 'round' },
              { tag: 'circle', cx: 8, cy: 11.5, r: 1, fill: blue },
              { tag: 'line', x1: 10.5, y1: 11.5, x2: 16.5, y2: 11.5, stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'circle', cx: 9.5, cy: 15, r: 1, fill: indigo },
              { tag: 'line', x1: 12, y1: 15, x2: 16.5, y2: 15, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };
        case 'ref_add_text':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'line', x1: 4.5, y1: 6.5, x2: 16.5, y2: 6.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'line', x1: 4.5, y1: 11, x2: 14, y2: 11, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4.5, y1: 15.5, x2: 11, y2: 15.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'circle', cx: 17, cy: 16.5, r: 4, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
              { tag: 'path', d: 'M17 14.8v3.4M15.3 16.5h3.4', fill: 'none', stroke: emerald, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };
        case 'ref_update_table':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'line', x1: 4.5, y1: 7.5, x2: 12, y2: 7.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4.5, y1: 12, x2: 10.5, y2: 12, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4.5, y1: 16.5, x2: 11.5, y2: 16.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'path', d: 'M19.5 11.5a4.5 4.5 0 1 0-1.1 3.7', fill: 'none', stroke: blue, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'path', d: 'M19.5 8.5v3.2h-3.2', fill: 'none', stroke: blue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'ref_insert_footnote':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4.5, y: 3, width: 15, height: 18, rx: 3, fill: tint(indigo), stroke: ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 7.5, y1: 7.5, x2: 15.5, y2: 7.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 10.5, x2: 13.5, y2: 10.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 14, x2: 12.5, y2: 14, stroke: ink, strokeWidth: 1.4, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 17, x2: 16.5, y2: 17, stroke: indigo, strokeWidth: 2, strokeLinecap: 'round' },
            ],
          };
        case 'ref_insert_endnote':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 12.5, height: 14.5, rx: 2.5, fill: 'none', stroke: muted, strokeWidth: 1.4 },
              { tag: 'rect', x: 7.5, y: 6, width: 12.5, height: 14.5, rx: 2.5, fill: tint(violet), stroke: ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 10.5, y1: 16.5, x2: 17, y2: 16.5, stroke: violet, strokeWidth: 2, strokeLinecap: 'round' },
            ],
          };
        case 'ref_next_footnote':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 3.5, y: 5, width: 9, height: 14, rx: 2.5, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'line', x1: 6.5, y1: 14.5, x2: 9.5, y2: 14.5, stroke: blue, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'path', d: 'M15 9l4 3-4 3', fill: 'none', stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'ref_show_notes':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 16, height: 17, rx: 3, fill: 'none', stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 4, y: 13, width: 16, height: 7.5, rx: 2.5, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
              { tag: 'line', x1: 7.5, y1: 8, x2: 16.5, y2: 8, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 16.7, x2: 14.5, y2: 16.7, stroke: amber, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'ref_smart_lookup':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'circle', cx: 10.5, cy: 10.5, r: 6.5, fill: tint(blue), stroke: blue, strokeWidth: 1.7 },
              { tag: 'line', x1: 15.2, y1: 15.2, x2: 20, y2: 20, stroke: ink, strokeWidth: 1.9, strokeLinecap: 'round' },
              { tag: 'path', d: 'M10.5 7.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z', fill: amber, stroke: 'none' },
            ],
          };
        case 'ref_researcher':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'path', d: 'M3.5 6a3 3 0 0 1 3-1.5H12v14.5H6.5a3 3 0 0 0-3 1.5V6z', fill: tint(teal), stroke: ink, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'path', d: 'M20.5 6a3 3 0 0 0-3-1.5H12v14.5h5.5a3 3 0 0 1 3 1.5V6z', fill: tint(sky), stroke: ink, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'path', d: 'M15 4.5v6l1.5-1.2L18 10.5v-6', fill: amber, stroke: amber, strokeWidth: 1.2, strokeLinejoin: 'round' },
            ],
          };
        case 'ref_insert_citation':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4.5, width: 17, height: 14, rx: 4, fill: tint(indigo), stroke: indigo, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 11.5c0-1.6 1-2.6 2.2-2.8M13.5 11.5c0-1.6 1-2.6 2.2-2.8', fill: 'none', stroke: indigo, strokeWidth: 1.8, strokeLinecap: 'round' },
              { tag: 'circle', cx: 9.2, cy: 12.2, r: 1.2, fill: indigo },
              { tag: 'circle', cx: 14.2, cy: 12.2, r: 1.2, fill: indigo },
            ],
          };
        case 'ref_manage_sources':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 4, y: 5, width: 4.5, height: 14, rx: 1.3, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'rect', x: 9.75, y: 4, width: 4.5, height: 15, rx: 1.3, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'rect', x: 15.5, y: 6.5, width: 4.5, height: 12.5, rx: 1.3, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
            ],
          };
        case 'ref_bibliography':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 5, y: 3.5, width: 14, height: 16, rx: 3, fill: tint(violet), stroke: ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 8.5, y1: 8, x2: 15.5, y2: 8, stroke: violet, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 8.5, y1: 11.5, x2: 14, y2: 11.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'path', d: 'M13.5 19.5v2.5l1.5-1 1.5 1v-2.5', fill: rose, stroke: rose, strokeWidth: 1.2, strokeLinejoin: 'round' },
            ],
          };
        case 'ref_insert_caption':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 16, height: 11.5, rx: 3, fill: tint(sky), stroke: ink, strokeWidth: 1.6 },
              { tag: 'circle', cx: 8.5, cy: 7.5, r: 1.3, fill: amber },
              { tag: 'path', d: 'M6.5 13l3.5-3 3 2.5 2.5-2 2.5 2.5', fill: 'none', stroke: sky, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'rect', x: 5, y: 17.5, width: 14, height: 3, rx: 1.5, fill: tint(teal), stroke: teal, strokeWidth: 1.4 },
            ],
          };
        case 'ref_table_of_figures':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 4, y: 4.5, width: 7, height: 6.5, rx: 1.8, fill: tint(sky), stroke: sky, strokeWidth: 1.5 },
              { tag: 'line', x1: 13.5, y1: 6.5, x2: 20, y2: 6.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 13.5, y1: 10, x2: 18.5, y2: 10, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'rect', x: 4, y: 13.5, width: 7, height: 6.5, rx: 1.8, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'line', x1: 13.5, y1: 16.5, x2: 20, y2: 16.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'ref_cross_reference':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4.5, width: 7.5, height: 9, rx: 2, fill: tint(indigo), stroke: indigo, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 10.5, width: 7.5, height: 9, rx: 2, fill: tint(sky), stroke: sky, strokeWidth: 1.5 },
              { tag: 'path', d: 'M11.5 7.5c3 0 4.5 1 4.5 3', fill: 'none', stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'path', d: 'M14.3 9.2L16 10.8l1.6-1.6', fill: 'none', stroke: ink, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'ref_mark_entry':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'path', d: 'M4.5 6.5A2.5 2.5 0 0 1 7 4h6.8a2.5 2.5 0 0 1 1.8.7l4.4 4.5a2.5 2.5 0 0 1 0 3.6l-4.4 4.5a2.5 2.5 0 0 1-1.8.7H7a2.5 2.5 0 0 1-2.5-2.5V6.5z', fill: tint(amber), stroke: amber, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'circle', cx: 15, cy: 11, r: 1.3, fill: amber },
              { tag: 'line', x1: 7.5, y1: 11, x2: 11.5, y2: 11, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'ref_insert_index':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4, width: 17, height: 16, rx: 3, fill: tint(emerald), stroke: ink, strokeWidth: 1.5 },
              { tag: 'circle', cx: 7.5, cy: 8.5, r: 1.2, fill: emerald },
              { tag: 'line', x1: 7, y1: 12.5, x2: 10.5, y2: 12.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 7, y1: 15.5, x2: 10.5, y2: 15.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 13.5, y1: 8.5, x2: 17, y2: 8.5, stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 13.5, y1: 12.5, x2: 17, y2: 12.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };
        case 'ref_mark_citation':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'path', d: 'M12 3.5L19 6.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6.5l7-3z', fill: tint(rose), stroke: rose, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'path', d: 'M9 12l2 2 4-4', fill: 'none', stroke: rose, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'ref_table_of_authorities':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 16, height: 17, rx: 3, fill: tint(rose), stroke: ink, strokeWidth: 1.5 },
              { tag: 'line', x1: 7.5, y1: 7.5, x2: 16.5, y2: 7.5, stroke: rose, strokeWidth: 1.8, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 11.5, x2: 16.5, y2: 11.5, stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 15.5, x2: 14.5, y2: 15.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };

        // ── Mailings Tab ──────────────────────────────────────────────
        case 'mail_envelopes':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'rect', x: 3, y: 5, width: 18, height: 14, rx: 3, fill: tint(sky), stroke: blue, strokeWidth: 1.6 },
              { tag: 'path', d: 'M4 7l8 6 8-6', fill: 'none', stroke: blue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'mail_labels':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4.5, width: 7.5, height: 6.5, rx: 2, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 4.5, width: 7.5, height: 6.5, rx: 2, fill: 'none', stroke: ink, strokeWidth: 1.5 },
              { tag: 'rect', x: 3.5, y: 13, width: 7.5, height: 6.5, rx: 2, fill: 'none', stroke: muted, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 13, width: 7.5, height: 6.5, rx: 2, fill: 'none', stroke: muted, strokeWidth: 1.5 },
            ],
          };
        case 'mail_start_merge':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3, width: 12, height: 14, rx: 2.5, fill: 'none', stroke: ink, strokeWidth: 1.5 },
              { tag: 'line', x1: 6.5, y1: 7, x2: 12.5, y2: 7, stroke: muted, strokeWidth: 1.4, strokeLinecap: 'round' },
              { tag: 'rect', x: 8.5, y: 10.5, width: 12.5, height: 10, rx: 2.5, fill: tint(blue), stroke: blue, strokeWidth: 1.6 },
              { tag: 'path', d: 'M9.5 12l5.2 3.8L20 12', fill: 'none', stroke: blue, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'mail_select_recipients':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'circle', cx: 9.5, cy: 8.5, r: 3.2, fill: tint(teal), stroke: teal, strokeWidth: 1.6 },
              { tag: 'path', d: 'M4 19.5c.4-3.2 2.7-4.8 5.5-4.8s5.1 1.6 5.5 4.8', fill: tint(teal), stroke: teal, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'circle', cx: 16.5, cy: 9.5, r: 2.3, fill: 'none', stroke: muted, strokeWidth: 1.5 },
              { tag: 'path', d: 'M16.5 14.5c2.1.3 3.6 1.5 4 4', fill: 'none', stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };
        case 'mail_edit_recipients':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4.5, width: 13.5, height: 15, rx: 3, fill: tint(sky), stroke: ink, strokeWidth: 1.6 },
              { tag: 'circle', cx: 10.2, cy: 9.5, r: 2.2, fill: 'none', stroke: ink, strokeWidth: 1.5 },
              { tag: 'path', d: 'M6.8 16c.5-2 1.8-3 3.4-3s2.9 1 3.4 3', fill: 'none', stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'path', d: 'M14.5 19.5l5.5-5.5 1.8 1.8-5.5 5.5-2.3.5z', fill: tint(amber), stroke: amber, strokeWidth: 1.4, strokeLinejoin: 'round' },
            ],
          };
        case 'mail_highlight_fields':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'rect', x: 2.5, y: 5.5, width: 19, height: 13, rx: 3.5, fill: tint(amber), stroke: isActive ? amber : ink, strokeWidth: isActive ? 1.9 : 1.5 },
              { tag: 'path', d: 'M8.5 9.5L6 12l2.5 2.5M15.5 9.5L18 12l-2.5 2.5', fill: 'none', stroke: amber, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'mail_address_block':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'rect', x: 3, y: 5, width: 18, height: 14, rx: 3, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'rect', x: 15.5, y: 7.5, width: 3, height: 3, rx: 0.8, fill: amber },
              { tag: 'line', x1: 6, y1: 11.5, x2: 13, y2: 11.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 6, y1: 15, x2: 15.5, y2: 15, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
            ],
          };
        case 'mail_greeting_line':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'path', d: 'M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-4 3v-3H7a3 3 0 0 1-3-3V6z', fill: tint(teal), stroke: teal, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'line', x1: 8, y1: 8.5, x2: 16, y2: 8.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 8, y1: 12, x2: 13.5, y2: 12, stroke: teal, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'mail_insert_field':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3, y: 5.5, width: 15, height: 13, rx: 3.5, fill: tint(indigo), stroke: indigo, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8 9.5L5.8 12 8 14.5M13 9.5L15.2 12 13 14.5', fill: 'none', stroke: indigo, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'circle', cx: 18.5, cy: 17, r: 3.5, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
              { tag: 'path', d: 'M18.5 15.5v3M17 17h3', fill: 'none', stroke: emerald, strokeWidth: 1.4, strokeLinecap: 'round' },
            ],
          };
        case 'mail_rules':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'circle', cx: 6, cy: 12, r: 2.5, fill: tint(violet), stroke: violet, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 12h3c1.5 0 2-4.5 4-4.5h2M11.5 12c1.5 0 2 4.5 4 4.5h2', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'circle', cx: 18.5, cy: 7.5, r: 1.8, fill: emerald },
              { tag: 'circle', cx: 18.5, cy: 16.5, r: 1.8, fill: amber },
            ],
          };
        case 'mail_match_fields':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'rect', x: 3, y: 6.5, width: 6.5, height: 11, rx: 2, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'rect', x: 14.5, y: 6.5, width: 6.5, height: 11, rx: 2, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'path', d: 'M9.5 10h5M9.5 14h5', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'mail_update_labels':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'rect', x: 3.5, y: 5, width: 10, height: 7.5, rx: 2, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
              { tag: 'rect', x: 3.5, y: 14, width: 7, height: 5.5, rx: 1.5, fill: 'none', stroke: muted, strokeWidth: 1.4 },
              { tag: 'path', d: 'M19.5 12a4.2 4.2 0 1 0-1.1 3.4', fill: 'none', stroke: blue, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'path', d: 'M19.5 9.2V12h-2.8', fill: 'none', stroke: blue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'mail_preview_results':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3.5, width: 14, height: 16, rx: 3, fill: isActive ? tint(blue) : 'none', stroke: isActive ? blue : ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 6.5, y1: 8, x2: 14, y2: 8, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'path', d: 'M10 16.5c1.8-2.8 4.4-4 6.5-4s4.7 1.2 6.5 4c-1.8 2.8-4.4 4-6.5 4s-4.7-1.2-6.5-4z', fill: tint(sky), stroke: blue, strokeWidth: 1.5, strokeLinejoin: 'round' },
              { tag: 'circle', cx: 16.5, cy: 16.5, r: 1.5, fill: blue },
            ],
          };
        case 'mail_find_recipient':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'circle', cx: 10.5, cy: 10.5, r: 6, fill: tint(sky), stroke: blue, strokeWidth: 1.7 },
              { tag: 'circle', cx: 10.5, cy: 9.5, r: 1.8, fill: teal },
              { tag: 'line', x1: 15, y1: 15, x2: 19.5, y2: 19.5, stroke: ink, strokeWidth: 1.9, strokeLinecap: 'round' },
            ],
          };
        case 'mail_check_errors':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'circle', cx: 12, cy: 12, r: 8.5, fill: tint(emerald), stroke: emerald, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 12.2l2.3 2.3 4.7-5', fill: 'none', stroke: emerald, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'mail_finish_merge':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'path', d: 'M20.5 4L10 14.5', fill: 'none', stroke: emerald, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'path', d: 'M20.5 4L14 20.5l-3.8-6-6-3.8L20.5 4z', fill: tint(emerald), stroke: emerald, strokeWidth: 1.6, strokeLinejoin: 'round' },
            ],
          };

        // ── Layout Tab ────────────────────────────────────────────────
        case 'layout_margins':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 3, fill: tint(blue), stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 7.5, y: 6.5, width: 9, height: 11, rx: 1.5, fill: darkMode ? '#1e293b' : '#ffffff', stroke: blue, strokeWidth: 1.4, strokeDasharray: '2.2 1.8' },
            ],
          };
        case 'layout_orientation':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 10.5, height: 14, rx: 2.5, fill: 'none', stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 8.5, y: 9.5, width: 12, height: 10, rx: 2.5, fill: tint(teal), stroke: teal, strokeWidth: 1.6 },
            ],
          };
        case 'layout_size':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 6, y: 6, width: 14, height: 15, rx: 2.5, fill: tint(indigo), stroke: ink, strokeWidth: 1.6 },
              { tag: 'path', d: 'M6 3.5h14M3.5 6v15', fill: 'none', stroke: indigo, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'layout_columns':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3.5, width: 17, height: 17, rx: 3, fill: 'none', stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 6, y: 6.5, width: 4.8, height: 11, rx: 1.3, fill: tint(sky), stroke: sky, strokeWidth: 1.4 },
              { tag: 'rect', x: 13.2, y: 6.5, width: 4.8, height: 11, rx: 1.3, fill: tint(sky), stroke: sky, strokeWidth: 1.4 },
            ],
          };
        case 'layout_breaks':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'path', d: 'M5 8.5V5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5v3', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 3.5, y1: 12, x2: 20.5, y2: 12, stroke: amber, strokeWidth: 1.8, strokeLinecap: 'round', strokeDasharray: '2.5 2.5' },
              { tag: 'path', d: 'M5 15.5v3A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-3', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'layout_indent_left':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'line', x1: 11, y1: 7, x2: 20, y2: 7, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 12, x2: 20, y2: 12, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 17, x2: 18, y2: 17, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'path', d: 'M3.5 12h4.8M6.3 9.5L8.8 12l-2.5 2.5', fill: 'none', stroke: blue, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'layout_indent_right':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'line', x1: 4, y1: 7, x2: 13, y2: 7, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4, y1: 12, x2: 13, y2: 12, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 6, y1: 17, x2: 13, y2: 17, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'path', d: 'M20.5 12h-4.8M17.7 9.5L15.2 12l2.5 2.5', fill: 'none', stroke: blue, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'layout_spacing_before':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'path', d: 'M12 11.5V4.5M9.5 7L12 4.5 14.5 7', fill: 'none', stroke: emerald, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'line', x1: 5, y1: 15, x2: 19, y2: 15, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 5, y1: 19, x2: 15.5, y2: 19, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'layout_spacing_after':
          return {
            viewBox: '0 0 24 24',
            size: 15,
            shapes: [
              { tag: 'line', x1: 5, y1: 5, x2: 19, y2: 5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 5, y1: 9, x2: 15.5, y2: 9, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'path', d: 'M12 12.5v7M9.5 17L12 19.5l2.5-2.5', fill: 'none', stroke: amber, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'layout_wrap_text':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'line', x1: 4, y1: 5.5, x2: 20, y2: 5.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4, y1: 10, x2: 9, y2: 10, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4, y1: 14, x2: 9, y2: 14, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 4, y1: 18.5, x2: 20, y2: 18.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'rect', x: 12, y: 8.5, width: 8, height: 7, rx: 2, fill: tint(teal), stroke: teal, strokeWidth: 1.6 },
            ],
          };
        case 'layout_bring_forward':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 8.5, width: 11, height: 11, rx: 2.5, fill: 'none', stroke: muted, strokeWidth: 1.5 },
              { tag: 'rect', x: 9, y: 4, width: 11, height: 11, rx: 2.5, fill: tint(blue), stroke: blue, strokeWidth: 1.7 },
            ],
          };
        case 'layout_send_backward':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 9, y: 8.5, width: 11, height: 11, rx: 2.5, fill: tint(violet), stroke: violet, strokeWidth: 1.5 },
              { tag: 'rect', x: 4, y: 4, width: 11, height: 11, rx: 2.5, fill: darkMode ? '#1e293b' : '#ffffff', stroke: ink, strokeWidth: 1.7 },
            ],
          };
        case 'layout_align':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'line', x1: 5, y1: 4, x2: 5, y2: 20, stroke: indigo, strokeWidth: 1.8, strokeLinecap: 'round' },
              { tag: 'rect', x: 8.5, y: 6.5, width: 11, height: 4.5, rx: 1.6, fill: tint(sky), stroke: sky, strokeWidth: 1.5 },
              { tag: 'rect', x: 8.5, y: 13.5, width: 7, height: 4.5, rx: 1.6, fill: tint(indigo), stroke: indigo, strokeWidth: 1.5 },
            ],
          };
        case 'layout_group':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3.5, width: 17, height: 17, rx: 3, fill: 'none', stroke: amber, strokeWidth: 1.5, strokeDasharray: '3 2.2' },
              { tag: 'rect', x: 6.5, y: 6.5, width: 6, height: 6, rx: 1.5, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'rect', x: 11.5, y: 11.5, width: 6, height: 6, rx: 1.5, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
            ],
          };
        case 'layout_rotate':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'rect', x: 5, y: 8.5, width: 10, height: 11, rx: 2, fill: tint(sky), stroke: ink, strokeWidth: 1.5 },
              { tag: 'path', d: 'M12 4.5a7.5 7.5 0 0 1 7.5 7.5', fill: 'none', stroke: sky, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'path', d: 'M17 10.5l2.5 2 2-2.5', fill: 'none', stroke: sky, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'layout_selection_pane':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'path', d: 'M12 4l8 4-8 4-8-4 8-4z', fill: tint(violet), stroke: violet, strokeWidth: 1.6, strokeLinejoin: 'round' },
              { tag: 'path', d: 'M4 12l8 4 8-4', fill: 'none', stroke: blue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'path', d: 'M4 16l8 4 8-4', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };

        // ── Design Tab ────────────────────────────────────────────────
        case 'design_themes':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4, width: 13.5, height: 16, rx: 3, fill: tint(sky), stroke: ink, strokeWidth: 1.6 },
              { tag: 'circle', cx: 14.5, cy: 9.5, r: 4, fill: tint(indigo), stroke: indigo, strokeWidth: 1.5 },
              { tag: 'circle', cx: 16, cy: 15.5, r: 4, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
            ],
          };
        case 'design_colors':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 4, width: 7, height: 7, rx: 2, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 4, width: 7, height: 7, rx: 2, fill: tint(amber), stroke: amber, strokeWidth: 1.5 },
              { tag: 'rect', x: 4, y: 13, width: 7, height: 7, rx: 2, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 13, width: 7, height: 7, rx: 2, fill: tint(violet), stroke: violet, strokeWidth: 1.5 },
            ],
          };
        case 'design_fonts':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4, width: 17, height: 16, rx: 3.5, fill: tint(indigo), stroke: ink, strokeWidth: 1.5 },
              { tag: 'path', d: 'M7.5 16l3-8.5 3 8.5M8.4 13.5h4.2', fill: 'none', stroke: indigo, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'line', x1: 15.5, y1: 9.5, x2: 18, y2: 9.5, stroke: teal, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 15.5, y1: 13, x2: 18, y2: 13, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'design_paragraph_spacing':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'path', d: 'M6 5v14M4 7l2-2 2 2M4 17l2 2 2-2', fill: 'none', stroke: blue, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'line', x1: 11, y1: 6.5, x2: 20, y2: 6.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 12, x2: 20, y2: 12, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 17.5, x2: 18, y2: 17.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'design_effects':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'circle', cx: 12, cy: 12, r: 8, fill: tint(sky), stroke: sky, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 9.5a4.5 4.5 0 0 1 5.5-1.5', fill: 'none', stroke: teal, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'circle', cx: 16.5, cy: 15, r: 1.2, fill: indigo },
            ],
          };
        case 'design_sample_doc':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 14, height: 17, rx: 3, fill: isActive ? tint(blue) : tint(indigo), stroke: isActive ? blue : ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 7.5, y1: 8.5, x2: 14.5, y2: 8.5, stroke: isActive ? blue : indigo, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 12.5, x2: 13, y2: 12.5, stroke: muted, strokeWidth: 1.5, strokeLinecap: 'round' },
              { tag: 'path', d: 'M18 11l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z', fill: amber, stroke: 'none' },
            ],
          };
        case 'design_reset_defaults':
          return {
            viewBox: '0 0 24 24',
            size: 14,
            shapes: [
              { tag: 'path', d: 'M5.5 10a7 7 0 1 1 1.5 6.8', fill: 'none', stroke: amber, strokeWidth: 1.8, strokeLinecap: 'round' },
              { tag: 'path', d: 'M4.5 6v4.2h4.2', fill: 'none', stroke: amber, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'design_set_default':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'circle', cx: 12, cy: 12, r: 8.5, fill: tint(emerald), stroke: emerald, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 12.2l2.3 2.3 4.7-5', fill: 'none', stroke: emerald, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'design_watermark':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4.5, y: 3, width: 15, height: 18, rx: 3, fill: 'none', stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 7, y: 9.5, width: 10, height: 5, rx: 1.6, fill: tint(sky), stroke: sky, strokeWidth: 1.4, transform: 'rotate(-22 12 12)' },
            ],
          };
        case 'design_page_color':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3.5, width: 16, height: 17, rx: 3, fill: tint(amber), stroke: ink, strokeWidth: 1.6 },
              { tag: 'path', d: 'M12 7.5c2 2.4 3.5 4.2 3.5 5.8a3.5 3.5 0 1 1-7 0c0-1.6 1.5-3.4 3.5-5.8z', fill: tint(teal), stroke: teal, strokeWidth: 1.6, strokeLinejoin: 'round' },
            ],
          };
        case 'design_page_borders':
          return {
            viewBox: '0 0 24 24',
            size: 24,
            shapes: [
              { tag: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 3, fill: 'none', stroke: indigo, strokeWidth: 1.7, strokeDasharray: '2.6 2' },
              { tag: 'rect', x: 7.5, y: 6.5, width: 9, height: 11, rx: 1.5, fill: tint(sky), stroke: sky, strokeWidth: 1.4 },
            ],
          };

        // ── Bangla Studio & Typing Tab ────────────────────────────────
        case 'bangla_toggle':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3.5, width: 17, height: 17, rx: 4, fill: isActive ? '#ffffff26' : tint(emerald), stroke: isActive ? '#ffffff' : emerald, strokeWidth: 1.6 },
              { tag: 'path', d: 'M8.5 11.2c1.2-1.8 3.6-1.8 4.4 0 .6 1.4-.4 3.6-2.4 4.2M13 10.2v5.4M15.8 8.6v7', fill: 'none', stroke: isActive ? '#ffffff' : ink, strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'circle', cx: 17.5, cy: 6.5, r: 2, fill: emerald, stroke: 'none' },
            ],
          };
        case 'bangla_line_spacing':
          return {
            viewBox: '0 0 24 24',
            size: 16,
            shapes: [
              { tag: 'path', d: 'M6 5v14M4 7l2-2 2 2M4 17l2 2 2-2', fill: 'none', stroke: sky, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'line', x1: 11, y1: 6.5, x2: 20, y2: 6.5, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 12, x2: 19, y2: 12, stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'line', x1: 11, y1: 17.5, x2: 20, y2: 17.5, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
            ],
          };
        case 'bangla_keyboard_map':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 2.5, y: 5.5, width: 19, height: 13, rx: 3, fill: tint(blue), stroke: blue, strokeWidth: 1.6 },
              { tag: 'line', x1: 6, y1: 9.5, x2: 8, y2: 9.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'line', x1: 10.5, y1: 9.5, x2: 13.5, y2: 9.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'line', x1: 16, y1: 9.5, x2: 18, y2: 9.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'line', x1: 7.5, y1: 14.5, x2: 16.5, y2: 14.5, stroke: indigo, strokeWidth: 1.8, strokeLinecap: 'round' },
            ],
          };
        case 'bangla_conjuncts':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3.5, y: 3.5, width: 7.5, height: 7.5, rx: 2, fill: tint(violet), stroke: violet, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 3.5, width: 7.5, height: 7.5, rx: 2, fill: tint(indigo), stroke: indigo, strokeWidth: 1.5 },
              { tag: 'rect', x: 3.5, y: 13, width: 7.5, height: 7.5, rx: 2, fill: tint(sky), stroke: sky, strokeWidth: 1.5 },
              { tag: 'rect', x: 13, y: 13, width: 7.5, height: 7.5, rx: 2, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
            ],
          };
        case 'bangla_converter':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'path', d: 'M5 8h13l-3-3M19 16H6l3 3', fill: 'none', stroke: amber, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'circle', cx: 6.5, cy: 12, r: 1.4, fill: blue, stroke: 'none' },
              { tag: 'circle', cx: 17.5, cy: 12, r: 1.4, fill: emerald, stroke: 'none' },
            ],
          };
        case 'bangla_eng_to_bng':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3, y: 4.5, width: 8.5, height: 8.5, rx: 2, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'path', d: 'M5.6 10.5l1.6-3.8 1.6 3.8M6.1 9.5h2.2', fill: 'none', stroke: ink, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'path', d: 'M12.5 8.5h4l-1.5-1.5M11.5 15.5h-4l1.5 1.5', fill: 'none', stroke: emerald, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
              { tag: 'rect', x: 12.5, y: 11, width: 8.5, height: 8.5, rx: 2, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
              { tag: 'circle', cx: 16.75, cy: 15.25, r: 2.1, fill: 'none', stroke: ink, strokeWidth: 1.4 },
            ],
          };
        case 'bangla_numerals':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4.5, width: 17, height: 15, rx: 3, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'path', d: 'M9 9.5l-1.5 1v4.5M14 10c1.8 0 2.5 1 2.5 2s-.9 2-2.5 2.8h2.8', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'bangla_date':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3.5, y: 5, width: 17, height: 15.5, rx: 3, fill: tint(rose), stroke: ink, strokeWidth: 1.6 },
              { tag: 'line', x1: 3.5, y1: 9.5, x2: 20.5, y2: 9.5, stroke: rose, strokeWidth: 1.6 },
              { tag: 'line', x1: 8, y1: 3.5, x2: 8, y2: 6.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'line', x1: 16, y1: 3.5, x2: 16, y2: 6.5, stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' },
              { tag: 'circle', cx: 12, cy: 14.5, r: 2, fill: rose, stroke: 'none' },
            ],
          };
        case 'bangla_print':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'path', d: 'M7 8V4.5h10V8', fill: 'none', stroke: muted, strokeWidth: 1.5, strokeLinejoin: 'round' },
              { tag: 'rect', x: 4, y: 8, width: 16, height: 8, rx: 2.5, fill: tint(sky), stroke: ink, strokeWidth: 1.6 },
              { tag: 'rect', x: 7, y: 13.5, width: 10, height: 6.5, rx: 1.5, fill: darkMode ? '#1e293b' : '#ffffff', stroke: blue, strokeWidth: 1.5 },
            ],
          };
        case 'bangla_settings':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'line', x1: 4, y1: 8, x2: 20, y2: 8, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'circle', cx: 9, cy: 8, r: 2.5, fill: tint(sky), stroke: sky, strokeWidth: 1.6 },
              { tag: 'line', x1: 4, y1: 16, x2: 20, y2: 16, stroke: muted, strokeWidth: 1.6, strokeLinecap: 'round' },
              { tag: 'circle', cx: 15, cy: 16, r: 2.5, fill: tint(indigo), stroke: indigo, strokeWidth: 1.6 },
            ],
          };
        case 'bangla_store':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              { tag: 'path', d: 'M12 3.5l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z', fill: tint(violet), stroke: violet, strokeWidth: 1.5, strokeLinejoin: 'round' },
              { tag: 'circle', cx: 18, cy: 17.5, r: 2, fill: amber, stroke: 'none' },
            ],
          };
        case 'insert_mermaid':
          return {
            viewBox: '0 0 24 24',
            size: 22,
            shapes: [
              { tag: 'rect', x: 3.5, y: 4, width: 7, height: 5.5, rx: 1.8, fill: tint(teal), stroke: teal, strokeWidth: 1.5 },
              { tag: 'rect', x: 13.5, y: 4, width: 7, height: 5.5, rx: 1.8, fill: tint(blue), stroke: blue, strokeWidth: 1.5 },
              { tag: 'rect', x: 8.5, y: 14.5, width: 7, height: 5.5, rx: 1.8, fill: tint(emerald), stroke: emerald, strokeWidth: 1.5 },
              { tag: 'path', d: 'M7 9.5v2.2h10V9.5M12 11.7v2.8', fill: 'none', stroke: ink, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
            ],
          };
        case 'docx_file':
          return {
            viewBox: '0 0 24 24',
            size: 18,
            shapes: [
              {
                tag: 'path',
                d: 'M6.25 2.75H14L18.75 7.5V19.75C18.75 20.58 18.08 21.25 17.25 21.25H6.25C5.42 21.25 4.75 20.58 4.75 19.75V4.25C4.75 3.42 5.42 2.75 6.25 2.75Z',
                fill: tint(blue),
                stroke: active ? blue : blue,
                strokeWidth: 1.6,
                strokeLinejoin: 'round',
              },
              {
                tag: 'path',
                d: 'M14 2.75V7.5H18.75',
                fill: 'none',
                stroke: blue,
                strokeWidth: 1.5,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
              },
              {
                tag: 'line',
                x1: 7.75,
                y1: 8.75,
                x2: 11.75,
                y2: 8.75,
                stroke: muted,
                strokeWidth: 1.4,
                strokeLinecap: 'round',
              },
              {
                tag: 'path',
                d: 'M7.85 12.6L9.25 17.4L11.75 13.75L14.25 17.4L15.65 12.6',
                fill: 'none',
                stroke: ink,
                strokeWidth: 1.7,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
              },
            ],
          };

        default:
          return null;
      }
    }
  }
}

export function activate(_context = {}) {
  return {
    id: PLUGIN_META.id,
    name: PLUGIN_META.name,
    version: PLUGIN_META.version,
    MINIMAL_ICON_PALETTE,
    buildMinimalistStylesheet,
    getMinimalistIconSpec,
    applyTheme,
    dispose,
  };
}
