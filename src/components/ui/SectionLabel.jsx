/**
 * Small uppercase section heading used above groups in sidebars, popovers and
 * settings: `text-[10px] font-semibold uppercase tracking-wider
 * text-gray-400 dark:text-gray-500`. Render as the right heading level with
 * `as` (defaults to h3). Use className for spacing (e.g. mb-2).
 */
export default function SectionLabel({ as: Tag = 'h3', className = '', children, ...rest }) {
  return (
    <Tag className={`text-[10px] font-semibold uppercase tracking-wider text-fg-subtle ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
