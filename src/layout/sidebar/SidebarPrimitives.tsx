import { ICON_SIZE, type IconSize } from './constants';
import type { ReactNode } from 'react';

interface IconProps {
  d: string;
  size?: IconSize;
}

export function Icon({ d, size = 5 }: IconProps) {
  return (
    <svg className={`${ICON_SIZE[size] ?? ICON_SIZE[5]} shrink-0`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

// Height-animated disclosure. Uses grid rows (0fr ↔ 1fr) instead of a fixed
// max-height, so long content is never clipped. Collapsed content is inert,
// so keyboard users can't tab into invisible controls.
interface CollapsibleProps {
  open: boolean;
  id: string;
  children: ReactNode;
}

export function Collapsible({ open, id, children }: CollapsibleProps) {
  return (
    <div
      id={id}
      inert={open ? undefined : ''}
      className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
