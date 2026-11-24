import React, { useState, useEffect } from 'react';
import { X, Mail, Tag, Printer, FileText, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const EnvelopesLabelsDialog: React.FC = () => {
  const {
    isEnvelopesLabelsOpen,
    envelopesLabelsInitialTab,
    setEnvelopesLabelsOpen,
    setContent,
    content,
    recipients,
    currentRecipientIndex,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setEnvelopesLabelsOpen(false);
    }
  };

  const currentRec = recipients[currentRecipientIndex] || recipients[0];

  const defaultDelivery = currentRec
    ? `${currentRec.title ? currentRec.title + ' ' : ''}${currentRec.firstName || ''} ${currentRec.lastName || ''}\n${currentRec.company ? currentRec.company + '\n' : ''}${currentRec.address1 || ''}\n${currentRec.city || ''}${currentRec.city && currentRec.state ? ', ' : ''}${currentRec.state || ''} ${currentRec.zipCode || ''}`.trim()
    : '';

  const defaultReturn = '';

  const [activeTab, setActiveTab] = useState<'envelopes' | 'labels'>(envelopesLabelsInitialTab || 'envelopes');
  const [deliveryAddress, setDeliveryAddress] = useState(defaultDelivery);
  const [returnAddress, setReturnAddress] = useState(defaultReturn);
  const [omitReturn, setOmitReturn] = useState(false);
  const [envelopeSize, setEnvelopeSize] = useState('Size 10 (4 1/8 x 9 1/2 in)');
  const [labelVendor, setLabelVendor] = useState('Avery US Letter 5160 - Easy Peel Address Labels');
  const [labelMode, setLabelMode] = useState<'full' | 'single'>('full');
  const [singleRow, setSingleRow] = useState(1);
  const [singleCol, setSingleCol] = useState(1);

  useEffect(() => {
    if (isEnvelopesLabelsOpen) {
      if (envelopesLabelsInitialTab) {
        setActiveTab(envelopesLabelsInitialTab);
      }
      if (!deliveryAddress.trim() && defaultDelivery) {
        setDeliveryAddress(defaultDelivery);
      }
    }
  }, [isEnvelopesLabelsOpen, envelopesLabelsInitialTab, defaultDelivery]);

  if (!isEnvelopesLabelsOpen) return null;

  const handleAddToDocument = () => {
    if (!deliveryAddress.trim()) return;

    if (activeTab === 'envelopes') {
      const envelopeHtml = `
<div style="padding: 30px; border: 2px dashed #94A3B8; margin-bottom: 24px; background: #FAFAFA; font-family: Calibri, sans-serif;">
  <div style="font-size: 11px; color: #475569; margin-bottom: 50px;">
    ${omitReturn ? '' : returnAddress.replace(/\n/g, '<br/>')}
  </div>
  <div style="margin-left: 200px; font-size: 14px; line-height: 1.5; color: #0F172A; font-weight: 500;">
    ${deliveryAddress.replace(/\n/g, '<br/>')}
  </div>
</div>
<p></p>`;
      setContent(envelopeHtml + content, true);
    } else {
      // Generate labels grid
      const tableRows = [];
      for (let i = 0; i < (labelMode === 'full' ? 10 : 1); i++) {
        tableRows.push(`
<tr>
  <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
  <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
  <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
</tr>`);
      }

      const labelTable = `
<p><strong>Mailing Labels Sheet (${labelVendor}):</strong></p>
<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
  ${tableRows.join('')}
</table>
<p></p>`;
      setContent(labelTable + content, true);
    }
    handleClose();
  };

  const handlePrint = () => {
    if (!deliveryAddress.trim()) return;

    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;top:-10000px;left:-10000px;width:1000px;height:1000px;opacity:0;border:none;pointer-events:none;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      return;
    }

    let bodyHtml = '';
    if (activeTab === 'envelopes') {
      bodyHtml = `
        <div style="width: 9.5in; height: 4.125in; padding: 0.5in; box-sizing: border-box; font-family: Calibri, 'Segoe UI', Arial, sans-serif; position: relative;">
          <div style="font-size: 11pt; color: #222222; line-height: 1.3;">
            ${omitReturn ? '' : returnAddress.replace(/\n/g, '<br/>')}
          </div>
          <div style="position: absolute; left: 4in; top: 1.8in; font-size: 14pt; line-height: 1.4; color: #000000; font-weight: 600;">
            ${deliveryAddress.replace(/\n/g, '<br/>')}
          </div>
        </div>
      `;
    } else {
      const tableRows = [];
      const rowCount = labelMode === 'full' ? 10 : 1;
      for (let i = 0; i < rowCount; i++) {
        tableRows.push(`
          <tr>
            <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
            <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
            <td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${deliveryAddress.replace(/\n/g, '<br/>')}</td>
          </tr>
        `);
      }
      bodyHtml = `
        <div style="padding: 0.5in; font-family: Calibri, 'Segoe UI', Arial, sans-serif;">
          <h3 style="margin-top: 0; font-size: 12pt; color: #334155;">Mailing Labels Sheet (${labelVendor})</h3>
          <table style="width: 100%; border-collapse: collapse;">
            ${tableRows.join('')}
          </table>
        </div>
      `;
    }

    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Print - ${activeTab === 'envelopes' ? 'Envelope' : 'Labels'}</title><style>@page{margin:0;size:auto;}body{margin:0;padding:0;background:#fff;}</style></head><body>${bodyHtml}</body></html>`);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        console.warn('Envelope print error:', e);
      }
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 3000);
    }, 150);

    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-xl flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden text-xs">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            {activeTab === 'envelopes' ? <Mail className="w-4 h-4 text-brand-primary shrink-0" /> : <Tag className="w-4 h-4 text-brand-primary shrink-0" />}
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">
              {activeTab === 'envelopes' ? 'Envelopes' : 'Labels'}
            </h3>
            {isDialogFromWizard && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                Mail Merge Wizard
              </span>
            )}
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-b border-slate-200 bg-white px-2 pt-1 gap-1 dark:bg-[#1E1E1E] dark:border-slate-700">
          <button
            onClick={() => setActiveTab('envelopes')}
            className={`flex items-center gap-1.5 px-4 py-2 border-b-2 font-medium cursor-pointer transition ${
              activeTab === 'envelopes'
                ? 'border-[#185ABD] text-[#185ABD] font-semibold bg-blue-50/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Envelopes</span>
          </button>
          <button
            onClick={() => setActiveTab('labels')}
            className={`flex items-center gap-1.5 px-4 py-2 border-b-2 font-medium cursor-pointer transition ${
              activeTab === 'labels'
                ? 'border-[#185ABD] text-[#185ABD] font-semibold bg-blue-50/40'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Labels</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 space-y-4 max-h-[460px] overflow-y-auto">
          {activeTab === 'envelopes' ? (
            <>
              {/* Delivery Address */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery address:</label>
                <textarea
                  rows={4}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Type delivery address here..."
                  className="w-full bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border border-slate-300 rounded p-2 font-sans text-xs focus:outline-none focus:border-[#185ABD] shadow-2xs resize-none"
                />
              </div>

              {/* Return Address */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Return address:</label>
                  <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={omitReturn}
                      onChange={(e) => setOmitReturn(e.target.checked)}
                      className="rounded accent-[#185ABD]"
                    />
                    <span>Omit</span>
                  </label>
                </div>
                <textarea
                  rows={3}
                  disabled={omitReturn}
                  value={returnAddress}
                  onChange={(e) => setReturnAddress(e.target.value)}
                  placeholder="Type return address here (or check 'Omit')..."
                  className={`w-full border rounded p-2 font-sans text-xs focus:outline-none focus:border-[#185ABD] shadow-2xs resize-none ${
                    omitReturn ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              {/* Preview Graphic & Options */}
              <div className="flex items-center gap-4 bg-white border border-slate-200 p-3 rounded">
                <div className="w-32 h-20 border border-slate-300 rounded bg-slate-50 flex flex-col justify-between p-2 shadow-2xs shrink-0">
                  <div className="text-[7px] text-slate-500 font-mono leading-tight truncate">
                    {omitReturn || !returnAddress.trim() ? '' : 'FROM:\n' + returnAddress.split('\n')[0]}
                  </div>
                  <div className="text-[7px] text-slate-800 font-mono text-center font-bold truncate">
                    TO: {deliveryAddress.trim() ? deliveryAddress.split('\n')[0] : 'RECIPIENT'}
                  </div>
                  <div className="self-end w-4 h-3 border border-slate-300 bg-amber-100 text-[6px] text-center font-bold">STAMP</div>
                </div>
                <div className="flex-1 space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-700">Envelope size:</label>
                  <select
                    value={envelopeSize}
                    onChange={(e) => setEnvelopeSize(e.target.value)}
                    className="w-full bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border border-slate-300 rounded p-1.5 text-xs focus:outline-none focus:border-[#185ABD]"
                  >
                    <option>Size 10 (4 1/8 x 9 1/2 in)</option>
                    <option>DL (110 x 220 mm)</option>
                    <option>C5 (162 x 229 mm)</option>
                    <option>Monarch (3 7/8 x 7 1/2 in)</option>
                    <option>B5 (176 x 250 mm)</option>
                  </select>
                  <div className="text-[10px] text-slate-500">Feed: Face up, clockwise rotation</div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Labels Tab */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Address text:</label>
                <textarea
                  rows={4}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Type label address text here..."
                  className="w-full bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border border-slate-300 rounded p-2 font-sans text-xs focus:outline-none focus:border-[#185ABD] shadow-2xs resize-none"
                />
              </div>

              {/* Print Modes */}
              <div className="bg-white border border-slate-200 rounded p-3 space-y-2">
                <span className="font-semibold text-slate-700 block">Number of labels:</span>
                <label
                  onClick={() => setLabelMode('full')}
                  className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer ${
                    labelMode === 'full'
                      ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="labelMode"
                      checked={labelMode === 'full'}
                      onChange={() => setLabelMode('full')}
                      className="accent-[#185ABD]"
                    />
                    <span>Full page of the same label (30 per sheet)</span>
                  </div>
                  {labelMode === 'full' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                </label>
                <label
                  onClick={() => setLabelMode('single')}
                  className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer ${
                    labelMode === 'single'
                      ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="labelMode"
                      checked={labelMode === 'single'}
                      onChange={() => setLabelMode('single')}
                      className="accent-[#185ABD]"
                    />
                    <span>Single label</span>
                  </div>
                  {labelMode === 'single' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                </label>

                {labelMode === 'single' && (
                  <div className="flex items-center gap-4 pl-6 pt-1 text-slate-600">
                    <label className="flex items-center gap-1.5">
                      <span>Row:</span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={singleRow}
                        onChange={(e) => setSingleRow(parseInt(e.target.value, 10) || 1)}
                        className="w-12 border border-slate-300 rounded px-1.5 py-0.5 text-xs text-center"
                      />
                    </label>
                    <label className="flex items-center gap-1.5">
                      <span>Column:</span>
                      <input
                        type="number"
                        min={1}
                        max={3}
                        value={singleCol}
                        onChange={(e) => setSingleCol(parseInt(e.target.value, 10) || 1)}
                        className="w-12 border border-slate-300 rounded px-1.5 py-0.5 text-xs text-center"
                      />
                    </label>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Label vendor product:</label>
                  <select
                    value={labelVendor}
                    onChange={(e) => setLabelVendor(e.target.value)}
                    className="w-full bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border border-slate-300 rounded p-1.5 text-xs focus:outline-none focus:border-[#185ABD]"
                  >
                    <option>Avery US Letter 5160 - Easy Peel Address Labels (30/page)</option>
                    <option>Avery US Letter 5163 - Shipping Labels (10/page)</option>
                    <option>Avery US Letter 5167 - Return Address Labels (80/page)</option>
                    <option>Avery A4 L7160 - European Address Labels (21/page)</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-2.5 bg-slate-200/80 border-t border-slate-300 rounded-b-lg">
          <button
            onClick={handlePrint}
            disabled={!deliveryAddress.trim()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-300 text-slate-700 rounded font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            title={!deliveryAddress.trim() ? 'Please enter a delivery address first' : 'Print envelopes or labels'}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print...</span>
          </button>
          <button
            onClick={handleAddToDocument}
            disabled={!deliveryAddress.trim()}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#114A9B] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded font-semibold transition cursor-pointer shadow-xs"
            title={!deliveryAddress.trim() ? 'Please enter a delivery address first' : 'Insert into current document'}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Add to Document</span>
          </button>
          <button
            onClick={handleClose}
            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
