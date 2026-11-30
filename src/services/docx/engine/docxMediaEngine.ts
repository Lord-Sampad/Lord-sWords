import { PageDisplayList, IllustrationItem } from '../../tauriDocxService';
import { ImageBlock, IllustrationBlock } from '../docxTypes';
import { pxToPt } from '../docxUnits';
import {
  generateSmartArtHtml,
  generateChartHtml,
  DEFAULT_SMARTART_ITEMS,
} from '../../../lib/graphicsGenerators';
import {
  findShapeDefinition,
  renderShapeSvg,
  renderGroupShapeHtml,
  renderMergedShapeHtml,
  SHAPE_DEFINITIONS,
} from '../../../lib/shapeLibrary';
import { computeMergedShapeGeometry } from '../../../lib/shapeBooleanEngine';
import { buildSignatureLineHtml } from '../../../lib/signatureLine';
import { DocxTableEngine } from './docxTableEngine';

export class DocxMediaEngine extends DocxTableEngine {
  private imageIdCounter = 0;

  private generateUniqueImageId(): string {
    const existing = new Set<string>();
    for (const item of this.document.body) {
      if (item.type === 'image' && item.data.id) {
        existing.add(item.data.id);
      }
    }
    let id = `img-${Date.now()}-${++this.imageIdCounter}-${Math.random().toString(36).slice(2, 6)}`;
    while (existing.has(id)) {
      id = `img-${Date.now()}-${++this.imageIdCounter}-${Math.random().toString(36).slice(2, 6)}`;
    }
    return id;
  }

  public getImage(id?: string): ImageBlock | undefined {
    if (id) {
      const b = this.document.body.find((item) => item.type === 'image' && item.data.id === id);
      if (b && b.type === 'image') return b.data;
    }
    const images = this.document.body.filter((item): item is { type: 'image'; data: ImageBlock } => item.type === 'image');
    return images.length > 0 ? images[images.length - 1].data : undefined;
  }

  public insertImage(
    src: string,
    width: number = 350,
    height: number = 220,
    options?: {
      alt?: string;
      wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
      styleId?: string;
      rotation?: number;
      vectorSvg?: string;
    }
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Picture');
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'image',
      data: {
        id: this.generateUniqueImageId(),
        src,
        width_px: width,
        height_px: height,
        alt: options?.alt || 'Embedded Image',
        wrapMode: options?.wrapMode || 'inline',
        styleId: options?.styleId,
        rotation: options?.rotation,
        vectorSvg: options?.vectorSvg,
      },
    });

    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }

  public deleteImage(id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Picture');
    let idx = -1;
    if (id) {
      idx = this.document.body.findIndex((b) => b.type === 'image' && b.data.id === id);
    }
    if (idx === -1) {
      const target = this.getImage(id);
      if (target) {
        idx = this.document.body.findIndex((b) => b.type === 'image' && b.data.id === target.id);
      }
    }
    if (idx === -1) {
      for (let i = this.document.body.length - 1; i >= 0; i--) {
        if (this.document.body[i].type === 'image') {
          idx = i;
          break;
        }
      }
    }
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      if (this.caret.block_idx >= this.document.body.length) {
        this.caret.block_idx = Math.max(0, this.document.body.length - 1);
        this.caret.char_offset = 0;
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureStyle(styleId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Picture Style: ${styleId}`);
    const img = this.getImage(id);
    if (img) {
      img.styleId = styleId;
      if (styleId === 'simple_white') {
        img.borderColor = '#FFFFFF';
        img.borderWidth = 2;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'matte_frame') {
        img.borderColor = '#E2E8F0';
        img.borderWidth = 8;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'compound_black') {
        img.borderColor = '#0F172A';
        img.borderWidth = 4;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'drop_shadow_rect') {
        img.borderColor = '#CBD5E1';
        img.borderWidth = 1;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'soft_edge_rect') {
        img.borderColor = undefined;
        img.borderWidth = 0;
        img.effectId = 'soft_edge';
      } else if (styleId === 'beveled_oval' || styleId === 'circle_photo') {
        img.borderColor = '#FFFFFF';
        img.borderWidth = 3;
        img.effectId = 'shadow';
      } else if (styleId === 'metal_frame') {
        img.borderColor = '#64748B';
        img.borderWidth = 6;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'glow_accent') {
        img.borderColor = '#185ABD';
        img.borderWidth = 2;
        img.effectId = 'glow';
      } else if (styleId === 'double_frame') {
        img.borderColor = '#1E293B';
        img.borderWidth = 4;
        img.borderStyle = 'solid';
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureBorder(color: string, width?: number, style?: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Picture Border');
    const img = this.getImage(id);
    if (img) {
      img.borderColor = color;
      if (width !== undefined) img.borderWidth = width;
      if (style !== undefined) img.borderStyle = style;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureEffect(effectId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Picture Effect: ${effectId}`);
    const img = this.getImage(id);
    if (img) {
      img.effectId = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureCorrection(brightness: number, contrast: number, id?: string, isDelta: boolean = true): PageDisplayList[] {
    this.pushUndoSnapshot('Picture Correction');
    const img = this.getImage(id);
    if (img) {
      if (!isDelta || (brightness === 0 && contrast === 0)) {
        img.brightness = brightness;
        img.contrast = contrast;
      } else {
        img.brightness = Math.min(150, Math.max(-100, Math.round((img.brightness || 0) + brightness)));
        img.contrast = Math.min(150, Math.max(-100, Math.round((img.contrast || 0) + contrast)));
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureColor(preset: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Picture Color: ${preset}`);
    const img = this.getImage(id);
    if (img) {
      img.colorPreset = preset;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureArtisticEffect(effectId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Artistic Effect: ${effectId}`);
    const img = this.getImage(id);
    if (img) {
      img.artisticEffect = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }

  public resetPicture(id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Reset Picture');
    const img = this.getImage(id);
    if (img) {
      img.styleId = undefined;
      img.borderColor = undefined;
      img.borderWidth = 0;
      img.borderStyle = 'solid';
      img.effectId = undefined;
      img.brightness = 0;
      img.contrast = 0;
      img.colorPreset = undefined;
      img.artisticEffect = undefined;
      img.crop = undefined;
      this.refreshLayout();
    }
    return this.pages;
  }

  public changePicture(newSrc: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Change Picture');
    const img = this.getImage(id);
    if (img) {
      img.src = newSrc;
      this.refreshLayout();
    }
    return this.pages;
  }

  public setPictureDimensions(width?: number, height?: number, id?: string, position?: { x: number; y: number }): PageDisplayList[] {
    this.pushUndoSnapshot('Resize Picture');
    const img = this.getImage(id);
    if (img) {
      if (width !== undefined && width > 0) img.width_px = width;
      if (height !== undefined && height > 0) img.height_px = height;
      if (position) {
        img.position = { ...(img.position || {}), ...position };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureCrop(type: string, value?: any, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Crop Picture');
    const img = this.getImage(id);
    if (img) {
      if (type === 'reset') {
        img.crop = undefined;
      } else {
        img.crop = { type, value };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public getIllustration(id: string): IllustrationBlock | undefined {
    for (const b of this.document.body) {
      if (b.type === 'illustration' && b.data.id === id) {
        return b.data;
      }
    }
    return undefined;
  }

  public insertIllustration(block: IllustrationBlock): PageDisplayList[] {
    this.pushUndoSnapshot(`Insert ${block.illustrationType || 'Illustration'}`);
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'illustration',
      data: block,
    });
    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }

  public deleteIllustration(id: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Illustration');
    const idx = this.document.body.findIndex(
      (b) => b.type === 'illustration' && b.data.id === id
    );
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      if (this.caret.block_idx >= this.document.body.length) {
        this.caret.block_idx = Math.max(0, this.document.body.length - 1);
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateIllustration(id: string, updates: Partial<IllustrationBlock>): PageDisplayList[] {
    this.pushUndoSnapshot('Update Illustration');
    const ill = this.getIllustration(id);
    if (ill) {
      Object.assign(ill, updates);
      if (updates.position) {
        ill.position = { ...(ill.position || {}), ...updates.position };
      }
      const w = updates.width_px || ill.width_px || 540;
      const h = updates.height_px || ill.height_px || 240;
      if (ill.illustrationType === 'smartart' && ill.data) {
        ill.html = generateSmartArtHtml(
          ill.data.layout || 'basic_list',
          ill.data.theme || 'colorful',
          ill.data.items || DEFAULT_SMARTART_ITEMS,
          w,
          h
        );
      } else if (ill.illustrationType === 'chart' && ill.data) {
        const cData = ill.data.chartData || {
          categories: ill.data.categories,
          series: ill.data.series,
        };
        ill.html = generateChartHtml(
          ill.data.type || 'column',
          ill.data.title,
          ill.data.showLegend,
          ill.data.legendPos,
          ill.data.showDataLabels,
          pxToPt(w),
          pxToPt(h),
          cData
        );
      } else if (ill.illustrationType === 'drawing' && ill.data?.kind === 'signature_line') {
        ill.html = buildSignatureLineHtml(ill.data, w, h);
      } else if (ill.illustrationType === 'shape' && ill.data) {
        if (ill.data.isGroup || ill.data.kind === 'group') {
          ill.html = renderGroupShapeHtml(ill, w, h);
        } else if (ill.data.kind === 'merged') {
          ill.html = renderMergedShapeHtml(ill, w, h);
        } else {
          const shapeDef = findShapeDefinition(ill.data.shapeId || ill.data.prst) || SHAPE_DEFINITIONS[0];
          const svg = renderShapeSvg(shapeDef, {
            width: w,
            height: h,
            fill: ill.data.fill,
            stroke: ill.data.stroke,
            strokeWidth: ill.data.strokeWidth,
            text: ill.data.text,
            shadow: ill.data.shadow,
            customPoints: ill.data.customPoints,
            lineStart: ill.data.lineStart,
            lineEnd: ill.data.lineEnd,
          });
          ill.html = `<div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateSmartArt(id?: string, layout?: string, theme?: string, items?: any[]): PageDisplayList[] {
    this.pushUndoSnapshot('Update SmartArt');
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    }
    if (!target) {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'smartart')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const newLayout = (layout || currentData.layout || 'basic_list') as any;
      const newTheme = theme || currentData.theme || 'colorful';
      const newItems = items || currentData.items || DEFAULT_SMARTART_ITEMS;
      const newHtml = generateSmartArtHtml(newLayout, newTheme, newItems, target.width_px || 540, target.height_px || 240);
      target.html = newHtml;
      target.data = {
        ...currentData,
        layout: newLayout,
        theme: newTheme,
        items: newItems,
      };
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateChart(id?: string, updates?: any): PageDisplayList[] {
    this.pushUndoSnapshot('Update Chart');
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    } else {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'chart')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const chartType = updates?.type || currentData.type || 'column';
      const title = updates?.title !== undefined ? updates.title : (currentData.title ?? 'Sales Performance');
      const showLegend = updates?.showLegend !== undefined ? updates.showLegend : (currentData.showLegend ?? true);
      const legendPos = updates?.legendPos || currentData.legendPos || 'right';
      const showDataLabels = updates?.showDataLabels !== undefined ? updates.showDataLabels : Boolean(currentData.showDataLabels);
      const categories = updates?.categories || currentData.categories || ['Q1', 'Q2', 'Q3', 'Q4'];
      const series = updates?.series || currentData.series || [
        { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
        { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
        { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
      ];
      const widthPt = (target.width_px || 566) / 1.33;
      const heightPt = (target.height_px || 283) / 1.33;

      const newHtml = generateChartHtml(chartType, title, showLegend, legendPos, showDataLabels, widthPt, heightPt, { categories, series });
      target.html = newHtml;
      target.data = {
        ...currentData,
        type: chartType,
        title,
        showLegend,
        legendPos,
        showDataLabels,
        categories,
        series,
      };
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateDrawing(id?: string, updates?: any): PageDisplayList[] {
    this.pushUndoSnapshot('Update Drawing');
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    } else {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'drawing')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const dataUrl = updates?.dataUrl || currentData.dataUrl;
      const fill = updates?.fill !== undefined ? updates.fill : (currentData.fill || '#FFFFFF');
      const stroke = updates?.stroke !== undefined ? updates.stroke : (currentData.stroke || '#0078D4');
      const strokeWidth = updates?.strokeWidth !== undefined ? updates.strokeWidth : (currentData.strokeWidth || 2);
      const shadow = updates?.shadow !== undefined ? updates.shadow : (currentData.shadow ?? true);

      target.data = {
        ...currentData,
        dataUrl,
        fill,
        stroke,
        strokeWidth,
        shadow,
      };

      const shadowCss = shadow ? 'box-shadow: 0 4px 12px rgba(0,0,0,0.12);' : '';
      const borderCss = `border: ${strokeWidth}px solid ${stroke};`;
      const bgCss = fill ? `background-color: ${fill};` : '';

      target.html = `<div class="doc-drawing-wrapper" style="text-align: center; margin: 8px 0; ${bgCss}"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border-radius: 4px; ${borderCss} ${shadowCss}" /></div>`;
      this.refreshLayout();
    }
    return this.pages;
  }

  public getElement(id?: string): ImageBlock | IllustrationBlock | undefined {
    if (id) {
      for (const b of this.document.body) {
        if ((b.type === 'image' || b.type === 'illustration') && b.data.id === id) {
          return b.data;
        }
      }
    }
    for (let i = this.document.body.length - 1; i >= 0; i--) {
      const b = this.document.body[i];
      if (b.type === 'image' || b.type === 'illustration') {
        return b.data;
      }
    }
    return undefined;
  }

  public wrapElement(mode: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Wrap Text: ${mode}`);
    const el = this.getElement(id);
    if (el) {
      el.wrapMode = mode as any;
      this.refreshLayout();
    }
    return this.pages;
  }

  public positionElement(pos: string | { x: number; y: number }, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Position Object');
    const el = this.getElement(id);
    if (el) {
      if (typeof pos === 'string') {
        const [v, h] = pos.includes('_') ? pos.split('_') : ['middle', pos];
        el.position = {
          alignV: v === 'top' ? 'top' : v === 'bottom' ? 'bottom' : 'middle',
          alignH: h === 'left' ? 'left' : h === 'right' ? 'right' : 'center',
        };
      } else {
        el.position = { x: pos.x, y: pos.y };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public rotateElement(deg: number, flip?: 'x' | 'y', id?: string, isAbsolute?: boolean): PageDisplayList[] {
    this.pushUndoSnapshot('Rotate Object');
    const el = this.getElement(id);
    if (el) {
      if (flip === 'x') {
        el.flipH = !el.flipH;
      } else if (flip === 'y') {
        el.flipV = !el.flipV;
      } else {
        if (isAbsolute || (deg === 0 && !flip)) {
          el.rotation = ((deg % 360) + 360) % 360;
        } else {
          el.rotation = (((el.rotation || 0) + deg) % 360 + 360) % 360;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public setElementRotation(deg: number, id?: string): PageDisplayList[] {
    return this.rotateElement(deg, undefined, id, true);
  }

  public alignElement(align: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Align: ${align}`);
    const el = this.getElement(id);
    if (el) {
      if (!el.position) el.position = {};
      if (['left', 'center', 'right'].includes(align)) {
        el.position.alignH = align;
      } else if (['top', 'middle', 'bottom'].includes(align)) {
        el.position.alignV = align;
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public arrangeElementLayer(direction: 'forward' | 'backward' | 'front' | 'back', id?: string): PageDisplayList[] {
    this.pushUndoSnapshot(`Layer: ${direction}`);
    const idx = this.document.body.findIndex(
      (b) => (b.type === 'image' || b.type === 'illustration') && (!id || b.data.id === id)
    );
    if (idx !== -1) {
      const [item] = this.document.body.splice(idx, 1);
      if (direction === 'front') {
        this.document.body.push(item);
      } else if (direction === 'back') {
        this.document.body.unshift(item);
      } else if (direction === 'forward') {
        this.document.body.splice(Math.min(this.document.body.length, idx + 1), 0, item);
      } else if (direction === 'backward') {
        this.document.body.splice(Math.max(0, idx - 1), 0, item);
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateShapesFill(color: string, ids?: string[]): PageDisplayList[] {
    this.pushUndoSnapshot(`Shape Fill: ${color}`);
    const targetIds = ids && ids.length > 0 ? new Set(ids) : null;
    let modified = false;
    for (const b of this.document.body) {
      if (b.type === 'illustration' && b.data.illustrationType === 'shape') {
        if (!targetIds || targetIds.has(b.data.id)) {
          if (!b.data.data) b.data.data = {};
          b.data.data.fill = color;
          const w = b.data.width_px || 120;
          const h = b.data.height_px || 80;
          if (b.data.data.isGroup || b.data.data.kind === 'group') {
            b.data.html = renderGroupShapeHtml(b.data, w, h);
          } else if (b.data.data.kind === 'merged') {
            b.data.html = renderMergedShapeHtml(b.data, w, h);
          } else {
            const shapeDef = findShapeDefinition(b.data.data.shapeId || b.data.data.prst) || SHAPE_DEFINITIONS[0];
            const svg = renderShapeSvg(shapeDef, {
              width: w,
              height: h,
              fill: color,
              stroke: b.data.data.stroke,
              strokeWidth: b.data.data.strokeWidth,
              text: b.data.data.text,
              shadow: b.data.data.shadow,
              customPoints: b.data.data.customPoints,
            });
            b.data.html = `<div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`;
            b.data.vectorSvg = svg;
          }
          modified = true;
        }
      }
    }
    if (modified) {
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateShapesStroke(color: string, width?: number, ids?: string[]): PageDisplayList[] {
    this.pushUndoSnapshot(`Shape Outline: ${color}`);
    const targetIds = ids && ids.length > 0 ? new Set(ids) : null;
    let modified = false;
    for (const b of this.document.body) {
      if (b.type === 'illustration' && b.data.illustrationType === 'shape') {
        if (!targetIds || targetIds.has(b.data.id)) {
          if (!b.data.data) b.data.data = {};
          b.data.data.stroke = color;
          if (width !== undefined) {
            b.data.data.strokeWidth = width;
          }
          const w = b.data.width_px || 120;
          const h = b.data.height_px || 80;
          if (b.data.data.isGroup || b.data.data.kind === 'group') {
            b.data.html = renderGroupShapeHtml(b.data, w, h);
          } else if (b.data.data.kind === 'merged') {
            b.data.html = renderMergedShapeHtml(b.data, w, h);
          } else {
            const shapeDef = findShapeDefinition(b.data.data.shapeId || b.data.data.prst) || SHAPE_DEFINITIONS[0];
            const svg = renderShapeSvg(shapeDef, {
              width: w,
              height: h,
              fill: b.data.data.fill,
              stroke: color,
              strokeWidth: b.data.data.strokeWidth,
              text: b.data.data.text,
              shadow: b.data.data.shadow,
              customPoints: b.data.data.customPoints,
            });
            b.data.html = `<div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`;
            b.data.vectorSvg = svg;
          }
          modified = true;
        }
      }
    }
    if (modified) {
      this.refreshLayout();
    }
    return this.pages;
  }

  public groupIllustrations(ids: string[]): PageDisplayList[] {
    if (!ids || ids.length < 2) return this.pages;
    const targetBlocks: { index: number; block: IllustrationBlock }[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'illustration' && ids.includes(b.data.id)) {
        targetBlocks.push({ index: idx, block: b.data });
      }
    });
    if (targetBlocks.length < 2) return this.pages;

    this.pushUndoSnapshot('Group Shapes');

    const itemsMap = new Map<string, { x: number; y: number; width: number; height: number }>();
    for (const p of this.pages) {
      for (const it of p.items) {
        if (it.type === 'Illustration' && ids.includes(it.id)) {
          itemsMap.set(it.id, { x: it.x, y: it.y, width: it.width, height: it.height });
        }
      }
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const shapesWithLayout = targetBlocks.map(({ block }) => {
      const layout = itemsMap.get(block.id) || {
        x: block.position?.x ?? 72,
        y: block.position?.y ?? 72,
        width: block.width_px || 120,
        height: block.height_px || 80,
      };
      minX = Math.min(minX, layout.x);
      minY = Math.min(minY, layout.y);
      maxX = Math.max(maxX, layout.x + layout.width);
      maxY = Math.max(maxY, layout.y + layout.height);
      return { block, layout };
    });

    const groupW = Math.max(20, maxX - minX);
    const groupH = Math.max(20, maxY - minY);

    const children = shapesWithLayout.map(({ block, layout }) => ({
      id: block.id,
      relX: (layout.x - minX) / groupW,
      relY: (layout.y - minY) / groupH,
      relWidth: layout.width / groupW,
      relHeight: layout.height / groupH,
      width_px: layout.width,
      height_px: layout.height,
      rotation: block.rotation,
      flipH: block.flipH,
      flipV: block.flipV,
      data: { ...(block.data || {}) },
    }));

    const groupId = `group-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const groupBlock: IllustrationBlock = {
      id: groupId,
      illustrationType: 'shape',
      width_px: Math.round(groupW),
      height_px: Math.round(groupH),
      position: { x: Math.round(minX), y: Math.round(minY) },
      wrapMode: 'in_front',
      data: {
        isGroup: true,
        kind: 'group',
        shapeName: 'Grouped Shapes',
        children,
        fill: 'none',
        stroke: '#0078D4',
        strokeWidth: 1.5,
      },
      html: '',
    };
    groupBlock.html = renderGroupShapeHtml(groupBlock, groupBlock.width_px, groupBlock.height_px);

    const firstIdx = targetBlocks[0].index;
    const idsSet = new Set(ids);
    this.document.body = this.document.body.filter((b) => !(b.type === 'illustration' && idsSet.has((b as any).data.id)));
    this.document.body.splice(firstIdx, 0, {
      type: 'illustration',
      data: groupBlock,
    });

    this.refreshLayout();
    return this.pages;
  }

  public ungroupIllustration(id: string): PageDisplayList[] {
    const idx = this.document.body.findIndex(
      (b) => b.type === 'illustration' && b.data.id === id
    );
    if (idx === -1) return this.pages;
    const targetEl = this.document.body[idx];
    if (targetEl.type !== 'illustration') return this.pages;
    const targetBlock = targetEl.data;
    const isGroup = targetBlock.data?.isGroup || targetBlock.data?.kind === 'group';
    const isMergedWithSource = targetBlock.data?.kind === 'merged' && Array.isArray(targetBlock.data?.sourceChildren);

    if (!isGroup && !isMergedWithSource) return this.pages;

    this.pushUndoSnapshot('Ungroup Shapes');

    let groupX = targetBlock.position?.x ?? 72;
    let groupY = targetBlock.position?.y ?? 72;
    let groupW = targetBlock.width_px || 120;
    let groupH = targetBlock.height_px || 80;

    for (const p of this.pages) {
      for (const it of p.items) {
        if (it.type === 'Illustration' && it.id === id) {
          groupX = it.x;
          groupY = it.y;
          groupW = it.width;
          groupH = it.height;
          break;
        }
      }
    }

    const childrenList = isGroup
      ? (targetBlock.data?.children || [])
      : (targetBlock.data?.sourceChildren || []);

    const newBlocks: { type: 'illustration'; data: IllustrationBlock }[] = childrenList.map((child: any) => {
      const childW = Math.max(10, Math.round((child.relWidth ?? 1) * groupW));
      const childH = Math.max(10, Math.round((child.relHeight ?? 1) * groupH));
      const childX = Math.round(groupX + (child.relX ?? 0) * groupW);
      const childY = Math.round(groupY + (child.relY ?? 0) * groupH);
      const shapeDef = findShapeDefinition(child.data?.shapeId || child.data?.prst) || SHAPE_DEFINITIONS[0];
      const fill = child.data?.fill !== undefined ? child.data.fill : (targetBlock.data?.fill || 'none');
      const stroke = child.data?.stroke || targetBlock.data?.stroke || '#0078D4';
      const strokeWidth = child.data?.strokeWidth || targetBlock.data?.strokeWidth || 1.5;
      const text = child.data?.text || '';
      const svg = renderShapeSvg(shapeDef, {
        width: childW,
        height: childH,
        fill,
        stroke,
        strokeWidth,
        text,
        shadow: false,
        customPoints: child.data?.customPoints,
      });

      const childBlock: IllustrationBlock = {
        id: child.id || `shape-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        illustrationType: 'shape',
        width_px: childW,
        height_px: childH,
        position: { x: childX, y: childY },
        wrapMode: 'in_front',
        rotation: child.rotation,
        flipH: child.flipH,
        flipV: child.flipV,
        data: {
          ...(child.data || {}),
          fill,
          stroke,
          strokeWidth,
          text,
        },
        html: `<div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`,
        vectorSvg: svg,
      };

      return { type: 'illustration', data: childBlock };
    });

    this.document.body.splice(idx, 1, ...newBlocks);
    this.refreshLayout();
    return this.pages;
  }

  public mergeIllustrations(ids: string[], mode: 'union' | 'combine' | 'intersect' = 'union'): PageDisplayList[] {
    if (!ids || ids.length < 2) return this.pages;
    const targetBlocks: { index: number; block: IllustrationBlock }[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'illustration' && ids.includes(b.data.id)) {
        targetBlocks.push({ index: idx, block: b.data });
      }
    });
    if (targetBlocks.length < 2) return this.pages;

    this.pushUndoSnapshot(`Merge Shapes: ${mode}`);

    const itemsMap = new Map<string, { x: number; y: number; width: number; height: number }>();
    for (const p of this.pages) {
      for (const it of p.items) {
        if (it.type === 'Illustration' && ids.includes(it.id)) {
          itemsMap.set(it.id, { x: it.x, y: it.y, width: it.width, height: it.height });
        }
      }
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const shapesWithLayout = targetBlocks.map(({ block }) => {
      const layout = itemsMap.get(block.id) || {
        x: block.position?.x ?? 72,
        y: block.position?.y ?? 72,
        width: block.width_px || 120,
        height: block.height_px || 80,
      };
      minX = Math.min(minX, layout.x);
      minY = Math.min(minY, layout.y);
      maxX = Math.max(maxX, layout.x + layout.width);
      maxY = Math.max(maxY, layout.y + layout.height);
      return { block, layout };
    });

    const unionW = Math.max(20, maxX - minX);
    const unionH = Math.max(20, maxY - minY);

    const paths = shapesWithLayout.map(({ block, layout }) => {
      const shapeDef = findShapeDefinition(block.data?.shapeId || block.data?.prst) || SHAPE_DEFINITIONS[0];
      const hasCustom = Array.isArray(block.data?.customPoints) && block.data.customPoints.length >= 2;
      const d = hasCustom
        ? block.data.customPoints
            .map((pt: any, i: number) => `${i === 0 ? 'M' : 'L'} ${((pt.x / 100) * layout.width).toFixed(1)} ${((pt.y / 100) * layout.height).toFixed(1)}`)
            .join(' ') + (shapeDef.isLineOnly ? '' : ' Z')
        : shapeDef.generateSvgPath(layout.width, layout.height);

      const vbMatch = (shapeDef.viewBox || '0 0 100 100').match(/[\d.-]+/g);
      const vbW = vbMatch && vbMatch.length >= 4 ? parseFloat(vbMatch[2]) : 100;
      const vbH = vbMatch && vbMatch.length >= 4 ? parseFloat(vbMatch[3]) : 100;
      const effVbW = hasCustom ? layout.width : (vbW || 100);
      const effVbH = hasCustom ? layout.height : (vbH || 100);

      const scaleX = hasCustom ? 1 : layout.width / effVbW;
      const scaleY = hasCustom ? 1 : layout.height / effVbH;

      const offsetX = layout.x - minX;
      const offsetY = layout.y - minY;
      return {
        d,
        offsetX: Math.round(offsetX),
        offsetY: Math.round(offsetY),
        scaleX,
        scaleY,
        width: layout.width,
        height: layout.height,
      };
    });

    const geomResult = computeMergedShapeGeometry(paths, unionW, unionH, mode);

    const sourceChildren = shapesWithLayout.map(({ block, layout }) => ({
      id: block.id,
      shapeId: block.data?.shapeId || block.data?.prst,
      prst: block.data?.prst,
      relX: (layout.x - minX) / unionW,
      relY: (layout.y - minY) / unionH,
      relWidth: layout.width / unionW,
      relHeight: layout.height / unionH,
      width_px: layout.width,
      height_px: layout.height,
      rotation: block.rotation,
      flipH: block.flipH,
      flipV: block.flipV,
      data: { ...(block.data || {}) },
    }));

    const firstBlock = targetBlocks[0].block;
    const fill = firstBlock.data?.fill || 'none';
    const stroke = firstBlock.data?.stroke || '#0078D4';
    const strokeWidth = firstBlock.data?.strokeWidth !== undefined ? firstBlock.data.strokeWidth : 1.5;

    const mergedId = `merged-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const mergedBlock: IllustrationBlock = {
      id: mergedId,
      illustrationType: 'shape',
      width_px: Math.round(unionW),
      height_px: Math.round(unionH),
      position: { x: Math.round(minX), y: Math.round(minY) },
      wrapMode: 'in_front',
      data: {
        kind: 'merged',
        mergeMode: mode,
        shapeName: `Merged Shapes (${mode})`,
        fill,
        stroke,
        strokeWidth,
        fillRule: mode === 'combine' ? 'evenodd' : 'nonzero',
        origWidth: Math.round(unionW),
        origHeight: Math.round(unionH),
        viewBox: `0 0 ${Math.round(unionW)} ${Math.round(unionH)}`,
        unifiedD: geomResult.unifiedD,
        paths,
        sourceChildren,
      },
      html: '',
    };
    mergedBlock.html = renderMergedShapeHtml(mergedBlock, mergedBlock.width_px, mergedBlock.height_px);
    mergedBlock.vectorSvg = mergedBlock.html;

    const firstIdx = targetBlocks[0].index;
    const idsSet = new Set(ids);
    this.document.body = this.document.body.filter((b) => !(b.type === 'illustration' && idsSet.has((b as any).data.id)));
    this.document.body.splice(firstIdx, 0, {
      type: 'illustration',
      data: mergedBlock,
    });

    this.refreshLayout();
    return this.pages;
  }
}
