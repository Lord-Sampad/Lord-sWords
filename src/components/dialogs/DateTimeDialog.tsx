import React, { useState, useMemo } from 'react';
import { X, CalendarClock } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface DateTimeDialogProps {
  onInsertDate: (html: string) => void;
}

interface DateFormatOption {
  pattern: string;
  label: string;
}

function formatDateByPattern(d: Date, pattern: string): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const year = d.getFullYear();
  const yy = String(year).slice(-2);
  const m = d.getMonth() + 1;
  const mm = String(m).padStart(2, '0');
  const day = d.getDate();
  const dd = String(day).padStart(2, '0');
  const weekday = days[d.getDay()];
  const monthFull = months[d.getMonth()];
  const monthShort = shortMonths[d.getMonth()];

  const h24 = d.getHours();
  const hh24 = String(h24).padStart(2, '0');
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const min = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  const ampm = h24 >= 12 ? 'PM' : 'AM';

  switch (pattern) {
    case 'M/d/yyyy': return `${m}/${day}/${year}`;
    case 'dddd, MMMM d, yyyy': return `${weekday}, ${monthFull} ${day}, ${year}`;
    case 'MMMM d, yyyy': return `${monthFull} ${day}, ${year}`;
    case 'M/d/yy': return `${m}/${day}/${yy}`;
    case 'yyyy-MM-dd': return `${year}-${mm}-${dd}`;
    case 'd-MMM-yy': return `${day}-${monthShort}-${yy}`;
    case 'M.d.yyyy': return `${m}.${day}.${year}`;
    case 'MMM d, yy': return `${monthShort} ${day}, ${yy}`;
    case 'd MMMM yyyy': return `${day} ${monthFull} ${year}`;
    case 'MMMM yy': return `${monthFull} ${yy}`;
    case 'MMM-yy': return `${monthShort}-${yy}`;
    case 'M/d/yyyy h:mm am/pm': return `${m}/${day}/${year} ${h12}:${min} ${ampm}`;
    case 'M/d/yyyy h:mm:ss am/pm': return `${m}/${day}/${year} ${h12}:${min}:${sec} ${ampm}`;
    case 'h:mm am/pm': return `${h12}:${min} ${ampm}`;
    case 'h:mm:ss am/pm': return `${h12}:${min}:${sec} ${ampm}`;
    case 'HH:mm': return `${hh24}:${min}`;
    case 'HH:mm:ss': return `${hh24}:${min}:${sec}`;
    default: return d.toLocaleDateString();
  }
}

const DATE_PATTERNS = [
  'M/d/yyyy',
  'dddd, MMMM d, yyyy',
  'MMMM d, yyyy',
  'M/d/yy',
  'yyyy-MM-dd',
  'd-MMM-yy',
  'M.d.yyyy',
  'MMM d, yy',
  'd MMMM yyyy',
  'MMMM yy',
  'MMM-yy',
  'M/d/yyyy h:mm am/pm',
  'M/d/yyyy h:mm:ss am/pm',
  'h:mm am/pm',
  'h:mm:ss am/pm',
  'HH:mm',
  'HH:mm:ss',
];

export const DateTimeDialog: React.FC<DateTimeDialogProps> = ({ onInsertDate }) => {
  const isOpen = useDocumentStore((s) => s.isDateTimeDialogOpen);
  const setOpen = useDocumentStore((s) => s.setDateTimeDialogOpen);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [autoUpdate, setAutoUpdate] = useState(true);

  const options: DateFormatOption[] = useMemo(() => {
    const now = new Date();
    return DATE_PATTERNS.map((pattern) => ({
      pattern,
      label: formatDateByPattern(now, pattern),
    }));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInsert = () => {
    const chosen = options[selectedIdx] || options[0];
    if (!chosen) return;

    if (autoUpdate) {
      // ECMA-376 OpenXML Date Field (<w:fldSimple w:instr="DATE \@ ...">)
      const escapedFmt = chosen.pattern.replace(/"/g, '');
      const html = `<span class="doc-date-field" data-date-format="${escapedFmt}" data-auto-update="true">${chosen.label}</span>`;
      onInsertDate(html);
    } else {
      onInsertDate(chosen.label);
    }
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-[1px] font-sans"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white border border-slate-300 rounded-md shadow-2xl w-[360px] text-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4 text-[#185ABD]" />
            <span className="text-xs font-semibold text-slate-800">Date and Time</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          <div>
            <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
              Available formats:
            </span>
            <div className="border border-slate-300 rounded h-56 overflow-y-auto bg-white divide-y divide-slate-100">
              {options.map((opt, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={opt.pattern}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    onDoubleClick={() => {
                      setSelectedIdx(idx);
                      const chosen = opt;
                      if (autoUpdate) {
                        const escapedFmt = chosen.pattern.replace(/"/g, '');
                        onInsertDate(
                          `<span class="doc-date-field" data-date-format="${escapedFmt}" data-auto-update="true">${chosen.label}</span>`
                        );
                      } else {
                        onInsertDate(chosen.label);
                      }
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 flex items-center justify-between transition cursor-pointer ${
                      isSelected ? 'bg-[#185ABD] text-white font-medium' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-slate-700 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={autoUpdate}
              onChange={(e) => setAutoUpdate(e.target.checked)}
              className="rounded border-slate-300 text-[#185ABD] focus:ring-[#185ABD]"
            />
            <span className="text-[11.5px]">Update automatically (OpenXML DATE field)</span>
          </label>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-1.5 border border-slate-300 rounded bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInsert}
              className="px-5 py-1.5 rounded bg-[#185ABD] hover:bg-[#104A9B] text-white font-medium cursor-pointer transition shadow-xs"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
