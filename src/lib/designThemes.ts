// Office Design Tab Data Models, Themes, Style Sets, and Palettes
import { WatermarkConfig } from '../types/document';

export interface OfficeTheme {
  id: string;
  name: string;
  primaryColor: string;
  colors: [string, string, string, string, string, string];
  headingFont: string;
  bodyFont: string;
  cardBannerColor?: string;
}

export interface DocumentStyleSet {
  id: string;
  name: string;
  description: string;
  titleFont: string;
  titleCase: 'normal' | 'uppercase' | 'capitalize';
  titleWeight: string;
  titleColorType: 'primary' | 'dark' | 'white' | 'accent';
  heading1Font: string;
  heading1Weight: string;
  heading1ColorType: 'primary' | 'dark' | 'accent';
  hasHeadingUnderline?: boolean;
  hasHeadingLeftBar?: boolean;
  hasTitleBanner?: boolean;
  titleBannerBg?: string;
  hasRulesAboveBelow?: boolean;
  isCentered?: boolean;
  isItalicHeading?: boolean;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: [string, string, string, string, string, string];
}

export interface FontPairing {
  id: string;
  name: string;
  headingFont: string;
  bodyFont: string;
  category: string;
}

export interface ParagraphSpacingOption {
  id: 'none' | 'compact' | 'tight' | 'open' | 'relaxed' | 'double';
  name: string;
  beforePt: number;
  afterPt: number;
  lineHeight: number;
  description: string;
}

export interface EffectPreset {
  id: string;
  name: string;
  shadow: string;
  borderStyle: string;
}

// 29 Authentic Microsoft Office Themes (Matches user specification image 2)
export const OFFICE_THEMES: OfficeTheme[] = [
  {
    id: 'office',
    name: 'Office',
    primaryColor: '#185ABD',
    colors: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47'],
    headingFont: 'Aptos Display, Calibri, sans-serif',
    bodyFont: 'Aptos, Calibri, sans-serif',
    cardBannerColor: '#2B579A',
  },
  {
    id: 'facet',
    name: 'Facet',
    primaryColor: '#97C434',
    colors: ['#97C434', '#8FAADC', '#61A375', '#E5AC44', '#4480A3', '#B87654'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#7AA326',
  },
  {
    id: 'integral',
    name: 'Integral',
    primaryColor: '#005A70',
    colors: ['#005A70', '#1F777D', '#67B0A8', '#E2B007', '#E4701E', '#92443E'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#005A70',
  },
  {
    id: 'ion',
    name: 'Ion',
    primaryColor: '#E84C3D',
    colors: ['#E84C3D', '#F17A37', '#FDB813', '#E85E64', '#9453A7', '#5C62AC'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#C0392B',
  },
  {
    id: 'ion_boardroom',
    name: 'Ion Boardroom',
    primaryColor: '#800080',
    colors: ['#800080', '#9333EA', '#A855F7', '#C084FC', '#E879F9', '#F472B6'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#6B21A8',
  },
  {
    id: 'organic',
    name: 'Organic',
    primaryColor: '#604A0E',
    colors: ['#604A0E', '#7E6514', '#B49B37', '#8B5E3C', '#4B6E40', '#5C755E'],
    headingFont: 'Garamond, serif',
    bodyFont: 'Garamond, serif',
    cardBannerColor: '#785A12',
  },
  {
    id: 'retrospect',
    name: 'Retrospect',
    primaryColor: '#C0804D',
    colors: ['#5E5B52', '#928B81', '#C0804D', '#4E8088', '#C75841', '#DE9E43'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#A0683A',
  },
  {
    id: 'slice',
    name: 'Slice',
    primaryColor: '#006699',
    colors: ['#006699', '#3399CC', '#66B2FF', '#004C80', '#336699', '#003366'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#0083B0',
  },
  {
    id: 'wisp',
    name: 'Wisp',
    primaryColor: '#7C9885',
    colors: ['#4A5B4E', '#7C9885', '#A2B9A6', '#80735E', '#BFA78A', '#D6C4B2'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#5C7464',
  },
  {
    id: 'banded',
    name: 'Banded',
    primaryColor: '#1B365D',
    colors: ['#1B365D', '#3B6E8C', '#6D98BA', '#C57B57', '#E2847A', '#3A506B'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#1A365D',
  },
  {
    id: 'basis',
    name: 'Basis',
    primaryColor: '#2E4057',
    colors: ['#2E4057', '#048A81', '#545E56', '#877666', '#A6808C', '#EAE0D5'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#2E4057',
  },
  {
    id: 'berlin',
    name: 'Berlin',
    primaryColor: '#C0392B',
    colors: ['#C0392B', '#E67E22', '#D35400', '#8E44AD', '#2980B9', '#27AE60'],
    headingFont: 'Trebuchet MS, sans-serif',
    bodyFont: 'Trebuchet MS, sans-serif',
    cardBannerColor: '#B03A2E',
  },
  {
    id: 'celestial',
    name: 'Celestial',
    primaryColor: '#6B2D5C',
    colors: ['#4A154B', '#6B2D5C', '#8C489F', '#F08CAE', '#4392F1', '#E8C547'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#5B224E',
  },
  {
    id: 'circuit',
    name: 'Circuit',
    primaryColor: '#008080',
    colors: ['#008080', '#00A896', '#028090', '#05668D', '#02C39A', '#2EC4B6'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#007070',
  },
  {
    id: 'damask',
    name: 'Damask',
    primaryColor: '#800020',
    colors: ['#800020', '#A83244', '#C75B6C', '#DDA7A5', '#8B7355', '#CDBA96'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#6E001B',
  },
  {
    id: 'depth',
    name: 'Depth',
    primaryColor: '#325D6B',
    colors: ['#1A3644', '#325D6B', '#4B8594', '#6BB0BE', '#9BD6E2', '#7AA095'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#2B515E',
  },
  {
    id: 'dividend',
    name: 'Dividend',
    primaryColor: '#0E4749',
    colors: ['#0E4749', '#002626', '#95C623', '#E55812', '#EFE7DA', '#D1495B'],
    headingFont: 'Times New Roman, serif',
    bodyFont: 'Times New Roman, serif',
    cardBannerColor: '#0C3D3E',
  },
  {
    id: 'droplet',
    name: 'Droplet',
    primaryColor: '#2E5984',
    colors: ['#1E3F66', '#2E5984', '#528AAE', '#73A5C6', '#BCD5E6', '#007791'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#264B70',
  },
  {
    id: 'frame',
    name: 'Frame',
    primaryColor: '#A0522D',
    colors: ['#8B4513', '#A0522D', '#CD853F', '#D2691E', '#F4A460', '#DEB887'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#8E4826',
  },
  {
    id: 'main_event',
    name: 'Main Event',
    primaryColor: '#B22222',
    colors: ['#1C1C1C', '#B22222', '#DC143C', '#4F4F4F', '#808080', '#A9A9A9'],
    headingFont: 'Arial Black, Arial, sans-serif',
    bodyFont: 'Arial, sans-serif',
    cardBannerColor: '#1A1A1A',
  },
  {
    id: 'mesh',
    name: 'Mesh',
    primaryColor: '#7A8E4C',
    colors: ['#5B6B38', '#7A8E4C', '#9BB562', '#B9CD83', '#D7E4AB', '#827717'],
    headingFont: 'Trebuchet MS, sans-serif',
    bodyFont: 'Trebuchet MS, sans-serif',
    cardBannerColor: '#687A40',
  },
  {
    id: 'metropolitan',
    name: 'Metropolitan',
    primaryColor: '#607D8B',
    colors: ['#465866', '#607D8B', '#90A4AE', '#CFD8DC', '#37474F', '#546E7A'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#546E7A',
  },
  {
    id: 'parallax',
    name: 'Parallax',
    primaryColor: '#C94A29',
    colors: ['#8D230F', '#C94A29', '#D97D54', '#E9B29C', '#F4DCD0', '#A04000'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#B03E20',
  },
  {
    id: 'quotable',
    name: 'Quotable',
    primaryColor: '#008080',
    colors: ['#2F4F4F', '#008080', '#20B2AA', '#5F9EA0', '#4682B4', '#708090'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#006E6E',
  },
  {
    id: 'savon',
    name: 'Savon',
    primaryColor: '#40916C',
    colors: ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2', '#B7E4C7'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#347C5C',
  },
  {
    id: 'slate',
    name: 'Slate',
    primaryColor: '#34495E',
    colors: ['#34495E', '#2C3E50', '#7F8C8D', '#95A5A6', '#BDC3C7', '#1ABC9C'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#2C3E50',
  },
  {
    id: 'vapor_trail',
    name: 'Vapor Trail',
    primaryColor: '#007ACC',
    colors: ['#007ACC', '#0098FF', '#40B4FF', '#80D0FF', '#BFE6FF', '#005999'],
    headingFont: 'Century Gothic, sans-serif',
    bodyFont: 'Century Gothic, sans-serif',
    cardBannerColor: '#006BB3',
  },
  {
    id: 'view',
    name: 'View',
    primaryColor: '#6D5B4F',
    colors: ['#4A3B32', '#6D5B4F', '#958172', '#BCAC9B', '#DFD7C9', '#8C6D58'],
    headingFont: 'Aptos Display, sans-serif',
    bodyFont: 'Aptos, sans-serif',
    cardBannerColor: '#5C4D43',
  },
  {
    id: 'wood_type',
    name: 'Wood Type',
    primaryColor: '#8B0000',
    colors: ['#8B0000', '#A52A2A', '#B22222', '#800000', '#C04000', '#D2691E'],
    headingFont: 'Georgia, serif',
    bodyFont: 'Georgia, serif',
    cardBannerColor: '#780000',
  },
];

// Document Formatting Style Sets (Visualized in user's image 1 carousel)
export const DOCUMENT_STYLE_SETS: DocumentStyleSet[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Clean modern layout with bold accent title and crisp headings',
    titleFont: 'Aptos Display, Calibri, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-semibold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, Calibri, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
  },
  {
    id: 'casual',
    name: 'Casual',
    description: 'Relaxed, friendly typography with warm serif accents',
    titleFont: 'Georgia, serif',
    titleCase: 'normal',
    titleWeight: 'font-normal',
    titleColorType: 'dark',
    heading1Font: 'Georgia, serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
  },
  {
    id: 'centered',
    name: 'Centered',
    description: 'Centered uppercase title with accent underline bar',
    titleFont: 'Aptos Display, sans-serif',
    titleCase: 'uppercase',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
    isCentered: true,
    hasHeadingUnderline: true,
  },
  {
    id: 'chic',
    name: 'Chic',
    description: 'High elegance, light serif title with spacious letter tracking',
    titleFont: 'Georgia, Garamond, serif',
    titleCase: 'normal',
    titleWeight: 'font-light',
    titleColorType: 'dark',
    heading1Font: 'Georgia, serif',
    heading1Weight: 'font-normal',
    heading1ColorType: 'primary',
    isItalicHeading: true,
  },
  {
    id: 'distinctive',
    name: 'Distinctive',
    description: 'Bold colored left border accent on titles and section headers',
    titleFont: 'Aptos Display, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
    hasHeadingLeftBar: true,
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Classic Garamond styling with delicate rule dividers',
    titleFont: 'Garamond, Georgia, serif',
    titleCase: 'normal',
    titleWeight: 'font-normal',
    titleColorType: 'dark',
    heading1Font: 'Garamond, Georgia, serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'dark',
    hasRulesAboveBelow: true,
  },
  {
    id: 'formal',
    name: 'Formal',
    description: 'Traditional corporate typography with structured hierarchy',
    titleFont: 'Times New Roman, serif',
    titleCase: 'uppercase',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Times New Roman, serif',
    heading1Weight: 'font-bold',
    heading1ColorType: 'dark',
  },
  {
    id: 'lines_distinctive',
    name: 'Lines (Distinctive)',
    description: 'Framed with colored accent lines spanning above and below',
    titleFont: 'Aptos Display, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
    hasRulesAboveBelow: true,
  },
  {
    id: 'lines_simple',
    name: 'Lines (Simple)',
    description: 'Section headings accented with a clean horizontal underline',
    titleFont: 'Aptos Display, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-semibold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
    hasHeadingUnderline: true,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Understated Swiss typography with clean sans-serif spacing',
    titleFont: 'Arial, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-normal',
    titleColorType: 'dark',
    heading1Font: 'Arial, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'dark',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Vibrant geometric typography with colored heading text',
    titleFont: 'Century Gothic, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'primary',
    heading1Font: 'Century Gothic, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
  },
  {
    id: 'shaded',
    name: 'Shaded',
    description: 'Soft tinted background block for major titles and headings',
    titleFont: 'Aptos Display, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
    hasTitleBanner: true,
    titleBannerBg: 'rgba(24, 90, 189, 0.08)',
  },
  {
    id: 'streamlined',
    name: 'Streamlined',
    description: 'Contemporary tech documentation look with compact headers',
    titleFont: 'Trebuchet MS, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Trebuchet MS, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'primary',
  },
  {
    id: 'block_orange',
    name: 'Block (Banner)',
    description: 'Bold solid color block banner for the title (as shown in Word gallery)',
    titleFont: 'Aptos Display, Arial, sans-serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'white',
    heading1Font: 'Aptos, sans-serif',
    heading1Weight: 'font-semibold',
    heading1ColorType: 'accent',
    hasTitleBanner: true,
    titleBannerBg: '#ED7D31',
  },
  {
    id: 'black_white',
    name: 'Black & White',
    description: 'Timeless monochrome high-contrast document styling',
    titleFont: 'Georgia, serif',
    titleCase: 'normal',
    titleWeight: 'font-bold',
    titleColorType: 'dark',
    heading1Font: 'Georgia, serif',
    heading1Weight: 'font-bold',
    heading1ColorType: 'dark',
    hasHeadingUnderline: true,
  },
];

// Color Palettes
export const COLOR_PALETTES: ColorPalette[] = [
  { id: 'office', name: 'Office', colors: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47'] },
  { id: 'office_2007_2010', name: 'Office 2007 - 2010', colors: ['#4F81BD', '#F79646', '#9CBB58', '#8064A2', '#4BACC6', '#C0504D'] },
  { id: 'grayscale', name: 'Grayscale', colors: ['#000000', '#404040', '#737373', '#A6A6A6', '#D9D9D9', '#F2F2F2'] },
  { id: 'warm_grayscale', name: 'Warm Grayscale', colors: ['#282624', '#55514E', '#847D78', '#B3ABA4', '#D4CDC7', '#ECE7E3'] },
  { id: 'apex', name: 'Apex', colors: ['#CE6B5D', '#697B89', '#C2AC8A', '#A3685C', '#586A7A', '#9B8563'] },
  { id: 'aspect', name: 'Aspect', colors: ['#F07C38', '#5D85A6', '#D68846', '#8FA8C2', '#C7753A', '#4A6F8F'] },
  { id: 'blue', name: 'Blue', colors: ['#2E75B6', '#5B9BD5', '#41719C', '#1F4E79', '#9DC3E6', '#BDD7EE'] },
  { id: 'blue_green', name: 'Blue Green', colors: ['#009999', '#2E75B6', '#41B5B5', '#5B9BD5', '#006666', '#1F4E79'] },
  { id: 'blue_warm', name: 'Blue Warm', colors: ['#0070C0', '#002060', '#41719C', '#1F4E79', '#2E75B6', '#5B9BD5'] },
  { id: 'green', name: 'Green', colors: ['#548235', '#70AD47', '#385723', '#A9D18E', '#223616', '#C5E0B4'] },
  { id: 'green_yellow', name: 'Green Yellow', colors: ['#70AD47', '#B5D333', '#548235', '#C5E0B4', '#92B527', '#E2F0D9'] },
  { id: 'orange', name: 'Orange', colors: ['#C65911', '#ED7D31', '#833C0C', '#F4B183', '#542607', '#F8CBAD'] },
  { id: 'orange_red', name: 'Orange Red', colors: ['#C00000', '#ED7D31', '#800000', '#F4B183', '#500000', '#F8CBAD'] },
  { id: 'red', name: 'Red', colors: ['#C00000', '#FF0000', '#800000', '#FF6666', '#500000', '#FFB3B3'] },
  { id: 'red_violet', name: 'Red Violet', colors: ['#7030A0', '#C00000', '#4A1D6B', '#FF0000', '#2E1143', '#800000'] },
  { id: 'violet', name: 'Violet', colors: ['#7030A0', '#9933FF', '#4A1D6B', '#BF80FF', '#2E1143', '#DFBFEE'] },
  { id: 'violet_ii', name: 'Violet II', colors: ['#4B0082', '#7030A0', '#310055', '#9933FF', '#1E0033', '#BF80FF'] },
  { id: 'yellow', name: 'Yellow', colors: ['#FFC000', '#FFD966', '#BF9000', '#FFE699', '#7F6000', '#FFF2CC'] },
];

// Font Pairings (Heading + Body)
export const FONT_PAIRINGS: FontPairing[] = [
  { id: 'office', name: 'Office', headingFont: 'Aptos Display', bodyFont: 'Aptos', category: 'Modern Office' },
  { id: 'calibri', name: 'Calibri', headingFont: 'Calibri Light', bodyFont: 'Calibri', category: 'Classic Office' },
  { id: 'arial', name: 'Arial', headingFont: 'Arial Black', bodyFont: 'Arial', category: 'Clean Sans' },
  { id: 'century_gothic', name: 'Century Gothic', headingFont: 'Century Gothic', bodyFont: 'Century Gothic', category: 'Geometric Sans' },
  { id: 'garamond', name: 'Garamond', headingFont: 'Garamond', bodyFont: 'Garamond', category: 'Traditional Serif' },
  { id: 'georgia', name: 'Georgia', headingFont: 'Georgia', bodyFont: 'Georgia', category: 'Editorial Serif' },
  { id: 'trebuchet', name: 'Trebuchet MS', headingFont: 'Trebuchet MS', bodyFont: 'Trebuchet MS', category: 'Humanist Sans' },
  { id: 'times', name: 'Times New Roman', headingFont: 'Times New Roman', bodyFont: 'Times New Roman', category: 'Formal Serif' },
  { id: 'franklin', name: 'Franklin Gothic', headingFont: 'Franklin Gothic Medium', bodyFont: 'Franklin Gothic Book', category: 'Bold Editorial' },
  { id: 'candara', name: 'Candara', headingFont: 'Candara', bodyFont: 'Candara', category: 'Casual Sans' },
  { id: 'corbel', name: 'Corbel', headingFont: 'Corbel', bodyFont: 'Corbel', category: 'Compact Sans' },
];

// Paragraph Spacing Presets
export const PARAGRAPH_SPACING_PRESETS: ParagraphSpacingOption[] = [
  {
    id: 'none',
    name: 'No Paragraph Space',
    beforePt: 0,
    afterPt: 0,
    lineHeight: 1.0,
    description: 'Before: 0 pt, After: 0 pt, Line Spacing: 1.0',
  },
  {
    id: 'compact',
    name: 'Compact',
    beforePt: 0,
    afterPt: 4,
    lineHeight: 1.0,
    description: 'Before: 0 pt, After: 4 pt, Line Spacing: 1.0',
  },
  {
    id: 'tight',
    name: 'Tight',
    beforePt: 0,
    afterPt: 6,
    lineHeight: 1.15,
    description: 'Before: 0 pt, After: 6 pt, Line Spacing: 1.15',
  },
  {
    id: 'open',
    name: 'Open',
    beforePt: 0,
    afterPt: 10,
    lineHeight: 1.15,
    description: 'Before: 0 pt, After: 10 pt, Line Spacing: 1.15',
  },
  {
    id: 'relaxed',
    name: 'Relaxed',
    beforePt: 0,
    afterPt: 12,
    lineHeight: 1.25,
    description: 'Before: 0 pt, After: 12 pt, Line Spacing: 1.25',
  },
  {
    id: 'double',
    name: 'Double',
    beforePt: 0,
    afterPt: 12,
    lineHeight: 2.0,
    description: 'Before: 0 pt, After: 12 pt, Line Spacing: 2.0',
  },
];

// Effects Presets
export const EFFECTS_PRESETS: EffectPreset[] = [
  { id: 'office', name: 'Office', shadow: '0 2px 4px rgba(0,0,0,0.1)', borderStyle: 'solid' },
  { id: 'apex', name: 'Apex', shadow: '0 3px 6px rgba(0,0,0,0.12)', borderStyle: 'solid' },
  { id: 'aspect', name: 'Aspect', shadow: '0 4px 8px rgba(0,0,0,0.14)', borderStyle: 'solid' },
  { id: 'concourse', name: 'Concourse', shadow: '0 1px 3px rgba(0,0,0,0.08)', borderStyle: 'solid' },
  { id: 'equity', name: 'Equity', shadow: '0 2px 5px rgba(0,0,0,0.1)', borderStyle: 'solid' },
  { id: 'flow', name: 'Flow', shadow: '0 4px 12px rgba(0,0,0,0.15)', borderStyle: 'solid' },
  { id: 'foundry', name: 'Foundry', shadow: '0 2px 2px rgba(0,0,0,0.2)', borderStyle: 'solid' },
  { id: 'median', name: 'Median', shadow: '0 3px 6px rgba(0,0,0,0.12)', borderStyle: 'solid' },
  { id: 'metro', name: 'Metro', shadow: 'none', borderStyle: 'solid' },
  { id: 'module', name: 'Module', shadow: '0 1px 2px rgba(0,0,0,0.06)', borderStyle: 'solid' },
  { id: 'origin', name: 'Origin', shadow: '0 2px 4px rgba(0,0,0,0.1)', borderStyle: 'solid' },
  { id: 'paper', name: 'Paper', shadow: '0 1px 4px rgba(0,0,0,0.08)', borderStyle: 'solid' },
  { id: 'solstice', name: 'Solstice', shadow: '0 4px 10px rgba(0,0,0,0.14)', borderStyle: 'solid' },
  { id: 'urban', name: 'Urban', shadow: '0 2px 6px rgba(0,0,0,0.12)', borderStyle: 'solid' },
];

// Watermark Presets
export const WATERMARK_PRESETS: { id: string; label: string; text: string; layout: 'diagonal' | 'horizontal' }[] = [
  { id: 'confidential_1', label: 'CONFIDENTIAL 1', text: 'CONFIDENTIAL', layout: 'diagonal' },
  { id: 'confidential_2', label: 'CONFIDENTIAL 2', text: 'CONFIDENTIAL', layout: 'horizontal' },
  { id: 'do_not_copy_1', label: 'DO NOT COPY 1', text: 'DO NOT COPY', layout: 'diagonal' },
  { id: 'do_not_copy_2', label: 'DO NOT COPY 2', text: 'DO NOT COPY', layout: 'horizontal' },
  { id: 'draft_1', label: 'DRAFT 1', text: 'DRAFT', layout: 'diagonal' },
  { id: 'draft_2', label: 'DRAFT 2', text: 'DRAFT', layout: 'horizontal' },
  { id: 'sample_1', label: 'SAMPLE 1', text: 'SAMPLE', layout: 'diagonal' },
  { id: 'sample_2', label: 'SAMPLE 2', text: 'SAMPLE', layout: 'horizontal' },
  { id: 'urgent_1', label: 'URGENT 1', text: 'URGENT', layout: 'diagonal' },
  { id: 'urgent_2', label: 'URGENT 2', text: 'URGENT', layout: 'horizontal' },
];

// Standard Page Colors
export const STANDARD_PAGE_COLORS = [
  '#FFFFFF', // White / Default
  '#F8FAFC', // Slate 50
  '#F1F5F9', // Slate 100
  '#FFFBEB', // Amber 50 (Warm Tint / Parchment)
  '#FEF3C7', // Amber 100
  '#ECFDF5', // Emerald 50 (Mint)
  '#F0FDF4', // Green 50
  '#F0F9FF', // Sky 50 (Cool Blue)
  '#EFF6FF', // Blue 50
  '#FAF5FF', // Purple 50
  '#FFF1F2', // Rose 50
  '#1E293B', // Dark Slate (Night / Invert)
];
