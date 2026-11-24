import React, { useRef, useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface ScrubbableInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
  className?: string;
  inputClassName?: string;
}

export const ScrubbableInput: React.FC<ScrubbableInputProps> = ({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  label,
  className = '',
  inputClassName = '',
  disabled,
  ...rest
}) => {
  const [internalValue, setInternalValue] = useState<string>(String(value));
  const isEditingRef = useRef(false);

  useEffect(() => {
    if (!isEditingRef.current) {
      setInternalValue(String(value));
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalValue(e.target.value);
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed)) {
      onChange(Math.min(max, Math.max(min, parsed)));
    }
  };

  const handleBlur = () => {
    isEditingRef.current = false;
    const parsed = parseFloat(internalValue);
    if (isNaN(parsed)) {
      setInternalValue(String(value));
    } else {
      const clamped = Math.min(max, Math.max(min, parsed));
      setInternalValue(String(clamped));
      onChange(clamped);
    }
  };

  const handleFocus = () => {
    isEditingRef.current = true;
  };

  const increment = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const curr = parseFloat(internalValue) || 0;
    const next = Math.min(max, curr + step);
    setInternalValue(String(next));
    onChange(next);
  };

  const decrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const curr = parseFloat(internalValue) || 0;
    const next = Math.max(min, curr - step);
    setInternalValue(String(next));
    onChange(next);
  };

  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-[11px] font-medium text-dialog-text-muted flex items-center justify-between">
          <span>{label}</span>
          {unit && <span className="text-[10px] opacity-75">{unit}</span>}
        </label>
      )}
      <div className="relative inline-flex items-center group">
        <input
          {...rest}
          type="number"
          min={min !== -Infinity ? min : undefined}
          max={max !== Infinity ? max : undefined}
          step={step}
          value={internalValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          title="Drag horizontally to scrub value (Shift for 10x, Alt for 0.1x), or click to type"
          className={`w-full cursor-ew-resize bg-input-bg text-input-text border border-input-border rounded px-2.5 py-1 text-xs outline-none transition focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 pr-7 ${inputClassName} ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        />
        {unit && (
          <span className="absolute right-6 text-[10px] text-dialog-text-muted pointer-events-none select-none">
            {unit}
          </span>
        )}
        <div className="absolute right-1 top-0 bottom-0 flex flex-col justify-center gap-0.5 opacity-60 group-hover:opacity-100 transition">
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={increment}
            className="w-3.5 h-3 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 rounded cursor-pointer text-dialog-text-muted hover:text-dialog-text"
          >
            <ChevronUp className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={decrement}
            className="w-3.5 h-3 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 rounded cursor-pointer text-dialog-text-muted hover:text-dialog-text"
          >
            <ChevronDown className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
