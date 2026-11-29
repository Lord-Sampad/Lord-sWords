import React, { useState, useEffect } from 'react';
import {
  Sun,
  Palette,
  Wand2,
  Image as ImageIcon,
  RotateCcw,
  Square,
  Sparkles,
  Eye,
  Move,
  WrapText,
  Layers,
  AlignLeft,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  ChevronDown,
  ChevronUp,
  Minus,
  Globe,
  Crop,
  Link2,
  Unlink,
  Check,
  Trash2,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { CustomColorsSection } from '../../shared/CustomColorsSection';

export interface PictureFormatTabProps {
  onApplyPictureStyle?: (styleId: string) => void;
  onApplyPictureBorder?: (color: string, width?: number, style?: string) => void;
  onApplyPictureEffect?: (effectId: string) => void;
  onApplyPictureCorrection?: (brightness: number, contrast: number) => void;
  onApplyPictureColor?: (preset: string) => void;
  onApplyPictureArtisticEffect?: (effectId: string) => void;
  onApplyPictureCrop?: (type: string, value?: any) => void;
  onResetPicture?: () => void;
  onDeletePicture?: () => void;
  onChangePicture?: (newSrc: string) => void;
  onSetPictureDimensions?: (width?: number, height?: number) => void;
  onPositionElement?: (pos: string) => void;
  onWrapTextElement?: (mode: string) => void;
  onBringForwardElement?: (sendToFront?: boolean) => void;
  onSendBackwardElement?: (sendToBack?: boolean) => void;
  onAlignElement?: (align: string) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => void;
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onOpenAltText: () => void;
  pictureFileInputRef: React.RefObject<HTMLInputElement | null>;
}

export const PICTURE_STYLES = [
  { id: 'simple_white', label: 'Simple White', preview: 'border-2 border-white shadow-xs' },
  { id: 'matte_frame', label: 'Matte Frame', preview: 'border-3 border-slate-200 shadow-md' },
  { id: 'compound_black', label: 'Compound Black', preview: 'border-2 border-slate-900 shadow-md' },
  { id: 'drop_shadow_rect', label: 'Drop Shadow', preview: 'shadow-lg border border-slate-300' },
  { id: 'soft_edge_rect', label: 'Soft Edge', preview: 'rounded-md shadow-sm border-transparent' },
  { id: 'rounded_diagonal', label: 'Diagonal', preview: 'rounded-tl-lg rounded-br-lg border border-slate-400 shadow-xs' },
  { id: 'reflected_rounded', label: 'Reflected', preview: 'rounded-md shadow-xs border-b-2 border-blue-300' },
  { id: 'beveled_oval', label: 'Beveled Oval', preview: 'rounded-full border-2 border-white shadow-md' },
  { id: 'metal_frame', label: 'Metal Frame', preview: 'border-3 border-slate-400 shadow-md' },
  { id: 'rotated_perspective', label: '3D Perspective', preview: 'shadow-xl border border-slate-300 transform -skew-x-3' },
  { id: 'double_frame', label: 'Double Line', preview: 'border-3 border-double border-slate-700 shadow-xs' },
  { id: 'glow_accent', label: 'Glow Frame', preview: 'border-2 border-[#185ABD] shadow-md shadow-blue-400/50' },
  { id: 'circle_photo', label: 'Circular', preview: 'rounded-full border-2 border-slate-300 shadow-xs' },
  { id: 'thick_white_border', label: 'Polaroid', preview: 'border-2 border-white border-b-4 shadow-md' },
];

export const PictureFormatTab: React.FC<PictureFormatTabProps> = React.memo(({
  onApplyPictureStyle,
  onApplyPictureBorder,
  onApplyPictureEffect,
  onApplyPictureCorrection,
  onApplyPictureColor,
  onApplyPictureArtisticEffect,
  onApplyPictureCrop,
  onResetPicture,
  onDeletePicture,
  onChangePicture,
  onSetPictureDimensions,
  onPositionElement,
  onWrapTextElement,
  onBringForwardElement,
  onSendBackwardElement,
  onAlignElement,
  onRotateElement,
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onOpenAltText,
  pictureFileInputRef,
}) => {
  const [styleIndex, setStyleIndex] = useState(0);
  const [activeStyleId, setActiveStyleId] = useState<string>('simple_white');
  const [picBorderColor, setPicBorderColor] = useState('#185ABD');
  const [picBorderWidth, setPicBorderWidth] = useState(2);
  const [picBorderStyle, setPicBorderStyle] = useState('solid');
  const [picWidthInput, setPicWidthInput] = useState<number>(360);
  const [picHeightInput, setPicHeightInput] = useState<number>(240);
  const isPictureAspectRatioLocked = useDocumentStore((state) => state.isPictureAspectRatioLocked);
  const togglePictureAspectRatioLocked = useDocumentStore((state) => state.togglePictureAspectRatioLocked);
  const pictureDimensions = useDocumentStore((state) => state.pictureDimensions);
  const setPictureDimensions = useDocumentStore((state) => state.setPictureDimensions);

  useEffect(() => {
    if (pictureDimensions.width) setPicWidthInput(pictureDimensions.width);
    if (pictureDimensions.height) setPicHeightInput(pictureDimensions.height);
  }, [pictureDimensions]);


  const showPictureCorrectionsMenu = activeMenu === 'pictureCorrections';
  const showPictureColorMenu = activeMenu === 'pictureColor';
  const showPictureArtisticMenu = activeMenu === 'pictureArtistic';
  const showPictureChangeMenu = activeMenu === 'pictureChange';
  const showPictureStylesMenu = activeMenu === 'pictureStylesGallery';
  const showPictureBorderMenu = activeMenu === 'pictureBorder';
  const showPictureEffectsMenu = activeMenu === 'pictureEffects';
  const showPicturePositionMenu = activeMenu === 'picturePosition';
  const showPictureWrapMenu = activeMenu === 'pictureWrap';
  const showPictureAlignMenu = activeMenu === 'pictureAlign';
  const showPictureRotateMenu = activeMenu === 'pictureRotate';
  const showPictureCropMenu = activeMenu === 'pictureCrop';

  return (
    <div className="flex items-center gap-1.5 h-full">
      {/* GROUP 1: ADJUST */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Corrections Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('pictureCorrections');
              }}
              className="flex flex-col items-center justify-center px-2 py-1 hover:bg-slate-200 rounded transition group text-slate-700 min-w-[52px] cursor-pointer"
              title="Adjust Brightness and Contrast"
            >
              <Sun className="w-5 h-5 text-amber-500 mb-0.5" />
              <div className="flex items-center gap-0.5 text-[11px]">
                <span>Corrections</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </div>
            </button>

            {showPictureCorrectionsMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-56 text-slate-800 text-xs"
              >
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Brightness & Contrast Presets
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Normal (Default)', b: 0, c: 0 },
                    { label: 'Brighter (+20%)', b: 20, c: 0 },
                    { label: 'Brighter (+40%)', b: 40, c: 0 },
                    { label: 'Darker (-20%)', b: -20, c: 0 },
                    { label: 'Darker (-40%)', b: -40, c: 0 },
                    { label: 'High Contrast (+30%)', b: 0, c: 30 },
                    { label: 'Low Contrast (-30%)', b: 0, c: -30 },
                    { label: 'High Key Soft', b: 15, c: 15 },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        onApplyPictureCorrection?.(item.b, item.c);
                        closeAllMenus();
                      }}
                      className="px-2 py-1.5 text-left text-[11px] rounded hover:bg-blue-50 hover:text-[#185ABD] border border-slate-100 hover:border-blue-200 transition font-medium cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Color Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('pictureColor');
              }}
              className="flex flex-col items-center justify-center px-2 py-1 hover:bg-slate-200 rounded transition group text-slate-700 min-w-[50px] cursor-pointer"
              title="Adjust Color Tone and Saturation"
            >
              <Palette className="w-5 h-5 text-indigo-500 mb-0.5" />
              <div className="flex items-center gap-0.5 text-[11px]">
                <span>Color</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </div>
            </button>

            {showPictureColorMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-52 text-slate-800 text-xs"
              >
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Color Saturation & Recolor
                </span>
                <div className="space-y-1">
                  {[
                    { id: 'none', label: 'Original Color', icon: '🎨' },
                    { id: 'grayscale', label: 'Grayscale (B&W)', icon: '⚪' },
                    { id: 'sepia', label: 'Sepia Tone', icon: '📜' },
                    { id: 'warm', label: 'Warm Sunlight', icon: '☀️' },
                    { id: 'cool', label: 'Cool Blue', icon: '❄️' },
                    { id: 'saturated', label: 'Vivid Saturation (200%)', icon: '🌈' },
                    { id: 'desaturated', label: 'Muted (40%)', icon: '🌫️' },
                    { id: 'invert', label: 'Negative / Invert', icon: '🔄' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onApplyPictureColor?.(item.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] flex items-center gap-2 cursor-pointer transition font-medium"
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Artistic Effects Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('pictureArtistic');
              }}
              className="flex flex-col items-center justify-center px-2 py-1 hover:bg-slate-200 rounded transition group text-slate-700 min-w-[52px] cursor-pointer"
              title="Apply Artistic Filters and Effects"
            >
              <Wand2 className="w-5 h-5 text-purple-600 mb-0.5" />
              <div className="flex items-center gap-0.5 text-[11px]">
                <span>Artistic</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </div>
            </button>

            {showPictureArtisticMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-52 text-slate-800 text-xs"
              >
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Artistic Effects
                </span>
                <div className="space-y-1">
                  {[
                    { id: 'none', label: 'None (Original)', desc: 'Clear filter' },
                    { id: 'blur', label: 'Soft Blur', desc: 'Gaussian softening' },
                    { id: 'sharpen', label: 'High Sharpness', desc: 'Crisp high-contrast edges' },
                    { id: 'pencil', label: 'Pencil Sketch', desc: 'Monochrome line drawing' },
                    { id: 'vintage', label: 'Vintage Film', desc: 'Aged sepia contrast' },
                    { id: 'xray', label: 'X-Ray Film', desc: 'Inverted film negative' },
                    { id: 'watercolor', label: 'Watercolor', desc: 'Rich saturation and soft brush' },
                    { id: 'glow_diffuse', label: 'Diffuse Glow', desc: 'Luminous highlights' },
                    { id: 'cement', label: 'Cement Texture', desc: 'High texture monochrome' },
                    { id: 'photocopier', label: 'Photocopy', desc: 'High contrast black and white' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onApplyPictureArtisticEffect?.(item.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] flex flex-col cursor-pointer transition"
                    >
                      <span className="font-medium">{item.label}</span>
                      <span className="text-[9px] text-slate-400">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Change Picture & Reset Picture column */}
          <div className="flex flex-col justify-center gap-1 pl-1 border-l border-slate-200/70">
            {/* Change Picture */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('pictureChange');
                }}
                className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
                title="Replace Image with Another File or URL"
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <span>Change Picture</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showPictureChangeMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                >
                  <button
                    onClick={() => {
                      closeAllMenus();
                      pictureFileInputRef.current?.click();
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium flex items-center gap-2 cursor-pointer transition"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                    <span>From This Device...</span>
                  </button>
                  <button
                    onClick={() => {
                      closeAllMenus();
                      useDocumentStore.getState().setInsertPictureUrlDialogOpen(true);
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium flex items-center gap-2 cursor-pointer transition"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    <span>From Web URL...</span>
                  </button>
                </div>
              )}
            </div>

            {/* Reset Picture */}
            <button
              onClick={() => {
                onResetPicture?.();
                setPicWidthInput(360);
                setPicHeightInput(240);
              }}
              className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
              title="Discard all formatting changes made to this picture"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>Reset</span>
            </button>
            {onDeletePicture && (
              <button
                onClick={() => onDeletePicture()}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-rose-50 text-rose-600 rounded text-xs transition font-medium cursor-pointer"
                title="Delete Picture (Del)"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Adjust
        </span>
      </div>

      {/* GROUP 2: PICTURE STYLES CAROUSEL (Styled like Home Tab with 3 Navigation Buttons) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Style Cards Strip (4 Visible) */}
          <div className="flex items-center gap-1">
            {PICTURE_STYLES.slice(styleIndex, styleIndex + 4).map((st) => {
              const isActive = activeStyleId === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    setActiveStyleId(st.id);
                    onApplyPictureStyle?.(st.id);
                  }}
                  className={`w-[68px] h-[58px] p-1.5 rounded-sm border transition flex flex-col justify-between items-center text-center bg-white shadow-2xs group cursor-pointer ${
                    isActive
                      ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]/40'
                      : 'border-slate-200 hover:border-[#185ABD] hover:bg-slate-50'
                  }`}
                  title={`Apply ${st.label} Style`}
                >
                  <div
                    className={`w-9 h-6 bg-gradient-to-tr from-sky-400 via-indigo-400 to-rose-300 shrink-0 ${st.preview}`}
                  />
                  <span className="text-[9px] text-slate-600 truncate w-full font-sans group-hover:text-[#185ABD] font-medium">
                    {st.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Vertical Quick Navigation Buttons: Up, Down, More */}
          <div className="flex flex-col h-[58px] justify-between border border-slate-200 rounded-sm bg-white overflow-hidden shadow-2xs">
            {/* Up button */}
            <button
              onClick={() => setStyleIndex((prev) => Math.max(0, prev - 1))}
              disabled={styleIndex === 0}
              className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100 cursor-pointer"
              title="Previous Picture Styles"
            >
              <ChevronUp className="w-3 h-3" />
            </button>

            {/* Down button */}
            <button
              onClick={() => setStyleIndex((prev) => Math.min(PICTURE_STYLES.length - 4, prev + 1))}
              disabled={styleIndex >= PICTURE_STYLES.length - 4}
              className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100 cursor-pointer"
              title="Next Picture Styles"
            >
              <ChevronDown className="w-3 h-3" />
            </button>

            {/* More button: opens full gallery dropdown */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('pictureStylesGallery');
              }}
              className="px-1 py-0.5 hover:bg-blue-50 text-slate-700 hover:text-[#185ABD] flex flex-col items-center justify-center transition cursor-pointer"
              title="More Picture Styles Gallery"
            >
              <Minus className="w-2.5 h-1 -mb-1 text-slate-500" />
              <ChevronDown className="w-3 h-2.5" />
            </button>
          </div>

          {/* More Picture Styles Dropdown Popover */}
          {showPictureStylesMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-3 z-50 w-80 text-slate-800 text-xs animate-in fade-in duration-100"
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-2">
                <span className="font-semibold text-slate-800 text-xs">Picture Style Presets</span>
                <span className="text-[10px] text-slate-400">{PICTURE_STYLES.length} styles</span>
              </div>
              <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto p-0.5">
                {PICTURE_STYLES.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      setActiveStyleId(st.id);
                      onApplyPictureStyle?.(st.id);
                      closeAllMenus();
                    }}
                    className={`flex flex-col items-center p-1.5 rounded border transition cursor-pointer ${
                      activeStyleId === st.id
                        ? 'border-[#185ABD] bg-blue-50 ring-1 ring-[#185ABD]'
                        : 'border-slate-200 hover:border-[#185ABD] hover:bg-slate-50'
                    }`}
                    title={st.label}
                  >
                    <div
                      className={`w-11 h-8 bg-gradient-to-tr from-sky-400 via-indigo-400 to-rose-300 mb-1 ${st.preview}`}
                    />
                    <span className="text-[9px] text-slate-600 truncate w-full text-center">
                      {st.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Border and Effects stacked controls */}
          <div className="flex flex-col justify-center gap-1 pl-1 border-l border-slate-200/70">
            {/* Picture Border */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('pictureBorder');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
                title="Picture Border Color, Width and Style"
              >
                <div
                  className="w-3.5 h-3.5 rounded-xs border border-slate-400"
                  style={{ backgroundColor: picBorderColor }}
                />
                <span>Picture Border</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showPictureBorderMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-56 text-slate-800 text-xs"
                >
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Theme Colors
                  </span>
                  <div className="grid grid-cols-6 gap-1 mb-2.5">
                    {[
                      '#000000', '#1E293B', '#185ABD', '#2563EB', '#059669', '#107C41',
                      '#D97706', '#EA580C', '#DC2626', '#7C3AED', '#DB2777', '#FFFFFF',
                    ].map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setPicBorderColor(c);
                          onApplyPictureBorder?.(c, picBorderWidth, picBorderStyle);
                          closeAllMenus();
                        }}
                        className="w-6 h-6 rounded-xs border border-slate-300 hover:scale-110 transition cursor-pointer"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>

                  <CustomColorsSection
                    currentColor={picBorderColor}
                    onSelectColor={(c) => {
                      setPicBorderColor(c);
                      onApplyPictureBorder?.(c, picBorderWidth, picBorderStyle);
                      closeAllMenus();
                    }}
                    onBeforeOpenEditor={closeAllMenus}
                    editorTitle="Custom Picture Border Color"
                    swatchClassName="w-6 h-6"
                    className="mb-2.5"
                  />

                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Border Weight
                  </span>
                  <div className="flex items-center gap-1 mb-2">
                    {[1, 2, 3, 5].map((w) => (
                      <button
                        key={w}
                        onClick={() => {
                          setPicBorderWidth(w);
                          onApplyPictureBorder?.(picBorderColor, w, picBorderStyle);
                          closeAllMenus();
                        }}
                        className={`flex-1 py-0.5 rounded text-[10px] border transition cursor-pointer ${
                          picBorderWidth === w
                            ? 'bg-[#185ABD] text-white border-[#185ABD]'
                            : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {w}pt
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      onApplyPictureBorder?.('none');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1 hover:bg-rose-50 text-rose-600 rounded text-[11px] font-medium transition cursor-pointer"
                  >
                    No Border
                  </button>
                </div>
              )}
            </div>

            {/* Picture Effects */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('pictureEffects');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
                title="Picture Effects (Shadow, Reflection, Glow, Soft Edges)"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Picture Effects</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showPictureEffectsMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                >
                  {[
                    { id: 'shadow_soft', label: 'Soft Shadow' },
                    { id: 'shadow_hard', label: 'Hard Shadow' },
                    { id: 'glow_blue', label: 'Blue Glow' },
                    { id: 'glow_amber', label: 'Amber Glow' },
                    { id: 'glow_emerald', label: 'Emerald Glow' },
                    { id: 'reflection', label: 'Full Reflection' },
                    { id: 'rounded_lg', label: 'Rounded Corners' },
                    { id: 'rounded_full', label: 'Full Ellipse' },
                    { id: 'none', label: 'No Effects (Clear)' },
                  ].map((eff) => (
                    <button
                      key={eff.id}
                      onClick={() => {
                        onApplyPictureEffect?.(eff.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                    >
                      {eff.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto text-center pb-0.5">
          Picture Styles
        </span>
      </div>

      {/* GROUP 3: ACCESSIBILITY */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            onClick={onOpenAltText}
            className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-slate-200 rounded transition group text-slate-700 cursor-pointer"
            title="Add Alt Text for Screen Readers and Accessibility"
          >
            <Eye className="w-5 h-5 text-slate-600 mb-0.5" />
            <span className="text-[11px] font-medium">Alt Text</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Accessibility
        </span>
      </div>

      {/* GROUP 4: ARRANGE */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Position & Wrap Text */}
          <div className="flex flex-col justify-center gap-1">
            {/* Position */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('picturePosition');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
                title="Position Graphic on Page"
              >
                <Move className="w-3.5 h-3.5 text-blue-600" />
                <span>Position</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showPicturePositionMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                >
                  <button
                    onClick={() => {
                      onPositionElement?.('top_left');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                  >
                    Top Left
                  </button>
                  <button
                    onClick={() => {
                      onPositionElement?.('top_center');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                  >
                    Top Center
                  </button>
                  <button
                    onClick={() => {
                      onPositionElement?.('top_right');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                  >
                    Top Right
                  </button>
                  <button
                    onClick={() => {
                      onPositionElement?.('middle_center');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                  >
                    Middle Center
                  </button>
                </div>
              )}
            </div>

            {/* Wrap Text */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('pictureWrap');
                }}
                className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs transition font-medium cursor-pointer"
                title="Wrap Text Around Graphic"
              >
                <WrapText className="w-3.5 h-3.5 text-indigo-600" />
                <span>Wrap Text</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
              </button>

              {showPictureWrapMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                >
                  {[
                    { id: 'inline', label: 'In Line with Text' },
                    { id: 'square', label: 'Square Wrapping' },
                    { id: 'tight', label: 'Tight' },
                    { id: 'top_bottom', label: 'Top and Bottom' },
                    { id: 'behind', label: 'Behind Text' },
                    { id: 'in_front', label: 'In Front of Text' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        onWrapTextElement?.(w.id);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition"
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Forward / Backward & Rotate */}
          <div className="flex flex-col justify-center gap-1 pl-1 border-l border-slate-200/70">
            {/* Bring Forward / Send Backward row */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onBringForwardElement?.(false)}
                className="p-1 hover:bg-slate-200 rounded text-slate-700 transition cursor-pointer"
                title="Bring Forward"
              >
                <Layers className="w-3.5 h-3.5 text-blue-600" />
              </button>
              <button
                onClick={() => onSendBackwardElement?.(false)}
                className="p-1 hover:bg-slate-200 rounded text-slate-700 transition cursor-pointer"
                title="Send Backward"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500 rotate-180" />
              </button>
            </div>

            {/* Align & Rotate */}
            <div className="flex items-center gap-1">
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('pictureAlign');
                  }}
                  className="p-1 hover:bg-slate-200 rounded text-slate-700 transition cursor-pointer"
                  title="Align Element"
                >
                  <AlignLeft className="w-3.5 h-3.5 text-slate-600" />
                </button>

                {showPictureAlignMenu && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-36 text-slate-800 text-xs"
                  >
                    {['left', 'center', 'right'].map((al) => (
                      <button
                        key={al}
                        onClick={() => {
                          onAlignElement?.(al);
                          closeAllMenus();
                        }}
                        className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer capitalize transition"
                      >
                        Align {al}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('pictureRotate');
                  }}
                  className="p-1 hover:bg-slate-200 rounded text-slate-700 transition cursor-pointer"
                  title="Rotate & Flip Graphic"
                >
                  <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
                </button>

                {showPictureRotateMenu && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-8 right-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                  >
                    <button
                      onClick={() => {
                        onRotateElement?.(90);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition flex items-center gap-2"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-blue-600" />
                      <span>Rotate Right 90°</span>
                    </button>
                    <button
                      onClick={() => {
                        onRotateElement?.(-90);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition flex items-center gap-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
                      <span>Rotate Left 90°</span>
                    </button>
                    <button
                      onClick={() => {
                        onRotateElement?.(0, 'x');
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition flex items-center gap-2"
                    >
                      <FlipHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Flip Horizontal</span>
                    </button>
                    <button
                      onClick={() => {
                        onRotateElement?.(0, 'y');
                        closeAllMenus();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] font-medium cursor-pointer transition flex items-center gap-2"
                    >
                      <FlipVertical className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Flip Vertical</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Arrange
        </span>
      </div>

      {/* GROUP 5: SIZE & CROP */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0 relative">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Crop Button (Large, standalone, no dropdown/arrow) */}
          <button
            onClick={() => {
              closeAllMenus();
              useDocumentStore.getState().setCropDialogOpen(true);
            }}
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
            title="Crop: Open interactive Picture Crop Tool"
          >
            <Crop className="w-6 h-6 text-[#185ABD] group-hover:scale-105 transition" />
            <span className="text-[11px] font-sans font-medium mt-1 group-hover:text-[#185ABD]">
              Crop
            </span>
          </button>

          {/* Width & Height Dimensions with Aspect Ratio Lock */}
          <div className="flex items-center gap-1.5">
            <div className="flex flex-col justify-center gap-1">
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-slate-600 w-4">H:</span>
                <input
                  type="number"
                  step="10"
                  min="20"
                  max="2000"
                  value={picHeightInput}
                  onChange={(e) => {
                    const newH = Math.max(10, parseInt(e.target.value, 10) || 10);
                    setPicHeightInput(newH);
                    if (isPictureAspectRatioLocked && picHeightInput > 0) {
                      const ratio = picWidthInput / picHeightInput;
                      const newW = Math.round(newH * ratio);
                      setPicWidthInput(newW);
                      setPictureDimensions({ width: newW, height: newH });
                      onSetPictureDimensions?.(newW, newH);
                    } else {
                      setPictureDimensions({ width: picWidthInput, height: newH });
                      onSetPictureDimensions?.(undefined, newH);
                    }
                  }}
                  className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
                />
                <span className="text-slate-400 text-[10px]">px</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-slate-600 w-4">W:</span>
                <input
                  type="number"
                  step="10"
                  min="20"
                  max="2000"
                  value={picWidthInput}
                  onChange={(e) => {
                    const newW = Math.max(10, parseInt(e.target.value, 10) || 10);
                    setPicWidthInput(newW);
                    if (isPictureAspectRatioLocked && picWidthInput > 0) {
                      const ratio = picHeightInput / picWidthInput;
                      const newH = Math.round(newW * ratio);
                      setPicHeightInput(newH);
                      setPictureDimensions({ width: newW, height: newH });
                      onSetPictureDimensions?.(newW, newH);
                    } else {
                      setPictureDimensions({ width: newW, height: picHeightInput });
                      onSetPictureDimensions?.(newW, undefined);
                    }
                  }}
                  className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
                />
                <span className="text-slate-400 text-[10px]">px</span>
              </div>
            </div>

            {/* Lock Aspect Ratio Toggle Button */}
            <button
              onClick={togglePictureAspectRatioLocked}
              className={`h-[48px] px-1.5 flex flex-col items-center justify-center rounded border transition cursor-pointer select-none ${
                isPictureAspectRatioLocked
                  ? 'bg-blue-50/80 border-[#185ABD]/50 text-[#185ABD] shadow-2xs hover:bg-blue-100/70'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
              title={
                isPictureAspectRatioLocked
                  ? 'Aspect Ratio: Locked (maintain aspect ratio when resizing)'
                  : 'Aspect Ratio: Unlocked (free resizing in any direction)'
              }
            >
              {isPictureAspectRatioLocked ? (
                <Link2 className="w-3.5 h-3.5" />
              ) : (
                <Unlink className="w-3.5 h-3.5" />
              )}
              <span className="text-[8px] font-sans font-medium mt-0.5">
                {isPictureAspectRatioLocked ? 'Locked' : 'Free'}
              </span>
            </button>
          </div>

            {/* Quick Scale Presets */}
            <div className="flex items-center gap-1 pt-0.5">
              {[
                { label: '50%', w: 180, h: 120 },
                { label: '100%', w: 360, h: 240 },
                { label: '150%', w: 540, h: 360 },
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={() => {
                    setPicWidthInput(s.w);
                    setPicHeightInput(s.h);
                    onSetPictureDimensions?.(s.w, s.h);
                  }}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] border border-slate-200 transition font-mono font-medium cursor-pointer"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
          Size
        </span>
      </div>
    </div>
  );
});

PictureFormatTab.displayName = 'PictureFormatTab';
