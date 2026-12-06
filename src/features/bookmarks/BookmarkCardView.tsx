import StarIcon from './StarIcon';
import BookmarkCard from './BookmarkCard';
import DateLabel from './DateLabel';
import type { BookmarkItemProps } from './bookmarkUtils';
import type { Bookmark } from '../../types/domain';

interface BookmarkCardViewProps {
  favorites: Bookmark[];
  hasOthers: boolean;
  dateGroups: [string, Bookmark[]][];
  itemProps: (b: Bookmark) => BookmarkItemProps;
}

/** Card view: a two-column grid of starred cards, then the rest grouped by date. */
export default function BookmarkCardView({ favorites, hasOthers, dateGroups, itemProps }: BookmarkCardViewProps) {
  return (
    <div className="p-2 space-y-2">
      {favorites.length > 0 && (
        <div>
          <p className="pb-1 pt-0.5 text-xs font-bold text-favorite-fg uppercase tracking-widest flex items-center gap-1 px-1">
            <StarIcon filled size="w-3 h-3" /> Starred
          </p>
          <div className="grid grid-cols-2 gap-2">
            {favorites.map((b) => <BookmarkCard key={b.id} {...itemProps(b)} />)}
          </div>
          {hasOthers && <div className="h-px bg-line-subtle mt-2" />}
        </div>
      )}
      {dateGroups.map(([label, items]) => (
        <div key={label}>
          <DateLabel label={label} />
          <div className="grid grid-cols-2 gap-2">
            {items.map((b) => <BookmarkCard key={b.id} {...itemProps(b)} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
