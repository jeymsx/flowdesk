import type { ElementType, HTMLAttributes, ReactNode } from 'react';

interface SectionLabelProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/**
 * Small uppercase section heading used above groups in sidebars, popovers and
 * settings: `text-xs font-semibold uppercase tracking-wider
 * text-fg-subtle`. Render as the right heading level with
 * `as` (defaults to h3). Use className for spacing (e.g. mb-2).
 */
export default function SectionLabel({ as: Tag = 'h3', className = '', children, ...rest }: SectionLabelProps) {
  return (
    <Tag className={`text-xs font-semibold uppercase tracking-wider text-fg-subtle ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
