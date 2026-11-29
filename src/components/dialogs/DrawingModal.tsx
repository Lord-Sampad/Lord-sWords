import React, { useRef, useState, useEffect } from 'react';
import { X, Pen, Paintbrush, Eraser, Square, Circle, ArrowRight, Minus, RotateCcw, Trash2, Check, Star } from 'lucide-react';
import { CustomColorsSection } from '../shared/CustomColorsSection';

interface DrawingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (imgHtml: string) => void;
}

type ToolType = 'pen' | 'brush' | 'highlighter' | 'eraser' | 'line' | 'arrow' | 'rect' | 'circle' | 'star';

export const DrawingModal: React.FC<DrawingModalProps> = ({ isOpen, onClose, onInsert }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<ToolType>('pen');
  const [color, setColor] = useState('#0078D4');
  const [lineWidth, setLineWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);

  const colors = [
    '#000000', '#475569', '#0078D4', '#107C41', '#D83B01', '#E3008C', '#5C2D91', '#008272', '#B4009E', '#FFB900'
  ];

  // Initialize canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([initialData]);
  }, [isOpen]);

  if (!isOpen) return null;

  const saveHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-15), imgData]);
  };

  const undo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const newHistory = history.slice(0, -1);
    const last = newHistory[newHistory.length - 1];
    ctx.putImageData(last, 0, 0);
    setHistory(newHistory);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveHistory();
  };

  const getCanvasPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const pos = getCanvasPos(e);
    setStartPos(pos);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const current = getCanvasPos(e);

    if (tool === 'pen' || tool === 'brush' || tool === 'highlighter' || tool === 'eraser') {
      ctx.lineWidth = tool === 'brush' ? lineWidth * 2.5 : tool === 'highlighter' ? lineWidth * 4 : lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tool === 'eraser') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = lineWidth * 4;
      } else if (tool === 'highlighter') {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.35;
      } else {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 1.0;
      }

      ctx.lineTo(current.x, current.y);
      ctx.stroke();
    }
  };

  const stopDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const end = getCanvasPos(e);

    // If shape tool, draw final shape from startPos to end
    if (['line', 'arrow', 'rect', 'circle', 'star'].includes(tool)) {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.globalAlpha = 1.0;
      ctx.beginPath();

      if (tool === 'line') {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      } else if (tool === 'arrow') {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        // Arrow head
        const angle = Math.atan2(end.y - startPos.y, end.x - startPos.x);
        const headLen = Math.max(12, lineWidth * 3);
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - headLen * Math.cos(angle - Math.PI / 6), end.y - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(end.x - headLen * Math.cos(angle + Math.PI / 6), end.y - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
      } else if (tool === 'rect') {
        ctx.strokeRect(
          Math.min(startPos.x, end.x),
          Math.min(startPos.y, end.y),
          Math.abs(end.x - startPos.x),
          Math.abs(end.y - startPos.y)
        );
      } else if (tool === 'circle') {
        const rx = Math.abs(end.x - startPos.x) / 2;
        const ry = Math.abs(end.y - startPos.y) / 2;
        const cx = Math.min(startPos.x, end.x) + rx;
        const cy = Math.min(startPos.y, end.y) + ry;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (tool === 'star') {
        const cx = (startPos.x + end.x) / 2;
        const cy = (startPos.y + end.y) / 2;
        const outerR = Math.hypot(end.x - startPos.x, end.y - startPos.y) / 2;
        const innerR = outerR / 2.5;
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / 5;
        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < 5; i++) {
          ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
          rot += step;
          ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
          rot += step;
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    ctx.restore();
    setStartPos(null);
    saveHistory();
  };

  const handleInsertDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const html = `<div class="doc-drawing-wrapper" style="text-align: center; margin: 16px 0;"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border: 1px solid #CBD5E1; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);" /><p style="font-size: 10px; color: #94A3B8; margin-top: 4px;">Illustration Drawing</p></div><p></p>`;
    onInsert(html);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Paintbrush className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Drawing Canvas & Shapes</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs dark:bg-[#252526] dark:border-slate-700">
          {/* Tools */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#1E1E1E] p-1 rounded border border-slate-200 dark:border-slate-700 shadow-2xs">
            <button
              onClick={() => setTool('pen')}
              className={`p-1.5 rounded transition flex items-center gap-1 cursor-pointer ${tool === 'pen' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Pen"
            >
              {tool === 'pen' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Pen className="w-3.5 h-3.5" />}
              <span>Pen</span>
            </button>
            <button
              onClick={() => setTool('brush')}
              className={`p-1.5 rounded transition flex items-center gap-1 cursor-pointer ${tool === 'brush' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Brush"
            >
              {tool === 'brush' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Paintbrush className="w-3.5 h-3.5" />}
              <span>Brush</span>
            </button>
            <button
              onClick={() => setTool('highlighter')}
              className={`p-1.5 rounded transition flex items-center gap-1 cursor-pointer ${tool === 'highlighter' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Highlighter"
            >
              {tool === 'highlighter' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <span className="font-bold text-amber-500">H</span>}
              <span>Marker</span>
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={`p-1.5 rounded transition flex items-center gap-1 cursor-pointer ${tool === 'eraser' ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-500 text-rose-700 dark:text-rose-300 font-semibold ring-1 ring-rose-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Eraser"
            >
              {tool === 'eraser' ? <Check className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> : <Eraser className="w-3.5 h-3.5" />}
              <span>Eraser</span>
            </button>
          </div>

          {/* Shapes */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#1E1E1E] p-1 rounded border border-slate-200 dark:border-slate-700 shadow-2xs">
            <button
              onClick={() => setTool('line')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center gap-1 ${tool === 'line' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Line"
            >
              {tool === 'line' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Minus className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setTool('arrow')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center gap-1 ${tool === 'arrow' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Arrow"
            >
              {tool === 'arrow' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setTool('rect')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center gap-1 ${tool === 'rect' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Rectangle"
            >
              {tool === 'rect' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Square className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setTool('circle')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center gap-1 ${tool === 'circle' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Circle / Ellipse"
            >
              {tool === 'circle' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Circle className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setTool('star')}
              className={`p-1.5 rounded transition cursor-pointer flex items-center gap-1 ${tool === 'star' ? 'bg-blue-50 dark:bg-blue-950/60 border border-[#185ABD] dark:border-blue-500 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              title="Star Shape"
            >
              {tool === 'star' ? <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-300" /> : <Star className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Color Palette */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#1E1E1E] p-1 rounded border border-slate-200 dark:border-slate-700 shadow-2xs">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`w-5 h-5 rounded-full transition transform cursor-pointer flex items-center justify-center ${color === c ? 'scale-125 ring-2 ring-[#185ABD] ring-offset-1' : 'hover:scale-110'}`}
                title={c}
              >
                {color === c && <Check className="w-3 h-3 text-white drop-shadow-sm" />}
              </button>
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-5 h-5 rounded cursor-pointer border-0 p-0 ml-1"
              title="Custom Color"
            />
          </div>
          <CustomColorsSection
            currentColor={color}
            onSelectColor={(hex) => setColor(hex)}
            editorTitle="Custom Drawing Color"
            swatchClassName="w-5 h-5"
            roundSwatches
            className="mt-0 pt-0 border-t-0"
          />

          {/* Stroke Width */}
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
            <span>Size:</span>
            {[2, 4, 8, 14].map((w) => (
              <button
                key={w}
                onClick={() => setLineWidth(w)}
                className={`w-6 h-6 rounded flex items-center justify-center border transition cursor-pointer ${lineWidth === w ? 'border-[#185ABD] dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-[#185ABD] dark:text-blue-300 font-bold' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/60'}`}
              >
                {w}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={undo}
              disabled={history.length <= 1}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
              title="Undo Stroke"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={clearCanvas}
              className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
              title="Clear Canvas"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="p-4 bg-slate-100 dark:bg-[#161616] flex items-center justify-center overflow-auto">
          <canvas
            ref={canvasRef}
            width={720}
            height={400}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
            className="bg-white rounded border border-slate-300 shadow-md cursor-crosshair touch-none"
            style={{ maxWidth: '100%', height: 'auto' }}
          />
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
          <span className="text-xs text-slate-500">
            Sketch freehand or pick geometric shapes, then click Insert to place in your document.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
            >
              Cancel
            </button>
            <button
              onClick={handleInsertDrawing}
              className="px-4 py-1.5 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white rounded shadow-sm flex items-center gap-1.5 transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Drawing</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
