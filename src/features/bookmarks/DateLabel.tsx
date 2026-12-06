import { SectionLabel } from '../../components/ui';

interface DateLabelProps {
  label: string;
}

/** Section label above a date group ("Today", "Yesterday", …). */
export default function DateLabel({ label }: DateLabelProps) {
  return (
    <SectionLabel as="p" className="px-2.5 pt-2 pb-1">
      {label}
    </SectionLabel>
  );
}
