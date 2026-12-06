import { useState, useRef, useEffect, useCallback, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import { HexColorPicker } from 'react-colorful';
import { PICKER_PRESETS, HEX_PLACEHOLDER } from './ui';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialog } from '../hooks/useDialog';

/**
 * A compact color swatch that opens a popover with preset swatches + a custom hex picker.
 *
 * Props:
 *   color     string    — current hex color
 *   onChange  fn        — called with new hex string
 *   size      'sm'|'md' — swatch button size (default 'md')
 *   presets   string[]  — override default palette
 */
interface ColorPickerButtonProps {
  color: string;
  onChange: (hex: string) => void;
  size?: 'tiny' | 'sm' | 'md';
  presets?: readonly string[];
}

export default function ColorPickerButton({ color, onChange, size = 'md', presets = PICKER_PRESETS }: ColorPickerButtonProps) {
  const [open, setOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [hex, setHex] = useState(color);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setHex(color); }, [color]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      // Event targets of a document mousedown are DOM nodes.
      const target = e.target as Node | null;
      if (!popRef.current?.contains(target) && !btnRef.current?.contains(target)) {
        setOpen(false);
        setShowCustom(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Focus moves into the popover on open and back to the swatch on close (no
  // Tab trap). Escape stays with the capture-phase useEscapeKey below so it
  // never reaches a dialog the picker sits in.
  useDialog(popRef, { open, onClose: () => { setOpen(false); setShowCustom(false); }, trap: false });

  // Escape closes only this popover, not a dialog it sits in.
  useEscapeKey(open, (e) => {
    e.stopPropagation();
    setOpen(false);
    setShowCustom(false);
    btnRef.current?.focus();
  }, { capture: true });

  const handlePickerChange = (val: string) => { setHex(val); onChange(val); };

  const handleHexInput = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHex(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val)) onChange(val);
  };

  const selectPreset = (c: string) => { onChange(c); setHex(c); };

  const btnSize = size === 'tiny' ? 'w-3 h-3' : size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const btnStyle = size === 'tiny'
    ? 'rounded-full hover:scale-110 transition-transform shrink-0'
    : 'rounded-full border-2 border-swatch-border shadow ring-1 ring-swatch-ring hover:scale-110 transition-transform shrink-0';

  const [pos, setPos] = useState({ top: 0, left: 0 });

  const calcPos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const popW = 192;
    const popH = showCustom ? 340 : 140;
    let left = r.left;
    let top = r.bottom + 6;
    if (left + popW > window.innerWidth - 8) left = window.innerWidth - popW - 8;
    if (top + popH > window.innerHeight - 8) top = r.top - popH - 6;
    setPos({ top, left });
  }, [showCustom]);

  useEffect(() => {
    if (!open) return;
    calcPos();
    window.addEventListener('scroll', calcPos, true);
    window.addEventListener('resize', calcPos);
    return () => {
      window.removeEventListener('scroll', calcPos, true);
      window.removeEventListener('resize', calcPos);
    };
  }, [open, calcPos]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Pick color"
        aria-label="Pick color"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`${btnSize} ${btnStyle} relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500`}
        style={{ backgroundColor: color }}
      >
        <span className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/25 transition-opacity" aria-hidden="true">
          <svg className="w-2 h-2 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
          </svg>
        </span>
      </button>

      {open && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label="Choose a color"
          tabIndex={-1}
          className="fixed z-picker bg-surface rounded-2xl shadow-2xl border border-line-strong p-3 w-48 focus:outline-none"
          style={pos}
        >
          {/* Preset palette grid */}
          <div className="grid grid-cols-6 gap-1.5 mb-2">
            {presets.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => selectPreset(c)}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
                className="w-6 h-6 rounded-full transition-transform hover:scale-110 shrink-0 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                style={{ backgroundColor: c }}
              >
                {color === c && (
                  <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                    <svg className="w-3 h-3 text-white drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Custom toggle */}
          <button
            type="button"
            onClick={() => setShowCustom((s) => !s)}
            aria-expanded={showCustom}
            className="w-full flex items-center justify-between px-2 py-1 rounded-lg text-xs font-medium text-fg-muted hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
          >
            <span>Custom</span>
            <svg className={`w-3 h-3 transition-transform ${showCustom ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showCustom && (
            <div className="mt-2">
              <HexColorPicker color={hex} onChange={handlePickerChange} style={{ width: '100%', height: 140 }} />
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-5 h-5 rounded-md shrink-0 border border-line-strong" style={{ backgroundColor: hex }} aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Hex color"
                  value={hex}
                  onChange={handleHexInput}
                  maxLength={7}
                  className="flex-1 min-w-0 px-2 py-1 text-xs font-mono bg-surface-muted border border-line-strong rounded-lg text-fg-secondary focus:outline-none focus:ring-1 focus:ring-accent-500 uppercase"
                  placeholder={HEX_PLACEHOLDER}
                />
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
