import StarIcon from './StarIcon';
import BookmarkRow from './BookmarkRow';
import DateLabel from './DateLabel';
import type { BookmarkItemProps } from './bookmarkUtils';
import type { Bookmark } from '../../types/domain';

interface BookmarkListViewProps {
  favorites: Bookmark[];
  hasOthers: boolean;
  dateGroups: [string, Bookmark[]][];
  itemProps: (b: Bookmark) => BookmarkItemProps;
}

/** List view: starred rows first, then the rest grouped by date. */
export default function BookmarkListView({ favorites, hasOthers, dateGroups, itemProps }: BookmarkListViewProps) {
  return (
    <div className="py-1">
      {/* Starred section */}
      {favorites.length > 0 && (
        <>
          <p className="px-2.5 pt-1.5 pb-1 text-xs font-bold text-favorite-fg uppercase tracking-widest flex items-center gap-1">
            <StarIcon filled size="w-3 h-3" /> Starred
          </p>
          {favorites.map((b) => <BookmarkRow key={b.id} {...itemProps(b)} />)}
          {hasOthers && <div className="mx-3 my-1 h-px bg-line-subtle" />}
        </>
      )}
      {/* Date-grouped sections */}
      {dateGroups.map(([label, items]) => (
        <div key={label}>
          <DateLabel label={label} />
          {items.map((b) => <BookmarkRow key={b.id} {...itemProps(b)} />)}
        </div>
      ))}
    </div>
  );
}
