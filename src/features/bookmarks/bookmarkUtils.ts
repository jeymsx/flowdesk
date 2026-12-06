import type { Bookmark } from '../../types/domain';

export const PRESS = 'transition-[color,background-color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.97] motion-reduce:transform-none';

export type BookmarksView = 'list' | 'card';

export interface EditForm {
  url: string;
  title: string;
  annotation: string;
  folder: string;
}

/** Handlers shared by the star / edit / delete buttons on rows and cards. */
export interface RowActionsProps {
  b: Bookmark;
  onStartEdit: (b: Bookmark, anchorEl: HTMLElement) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, current: boolean) => void;
}

/** Props for one bookmark rendered as a list row or a card. */
export interface BookmarkItemProps extends RowActionsProps {
  isEditing: boolean;
}

export function normalizeUrl(url: string): string {
  if (!url) return url;
  if (/^javascript:/i.test(url)) return 'https://';
  if (!/^https?:\/\//i.test(url)) return 'https://' + url;
  return url;
}

// Rejects javascript: input and anything that can't parse as an http(s) URL.
export function isValidUrl(value: string): boolean {
  if (!value || /^javascript:/i.test(value)) return false;
  try {
    const u = new URL(normalizeUrl(value));
    return (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname;
  } catch {
    return false;
  }
}

export function getDomain(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

export function getFaviconUrl(url: string): string | null {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;
  } catch { return null; }
}

function getDateLabel(isoString: string): string {
  const d = new Date(isoString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const item  = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff  = Math.round((today.getTime() - item.getTime()) / 86400000);

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7)  return d.toLocaleDateString('en-US', { weekday: 'long' });
  if (d.getFullYear() === now.getFullYear())
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function groupByDate(items: Bookmark[]): [string, Bookmark[]][] {
  const map = new Map<string, Bookmark[]>();
  for (const b of items) {
    const label = getDateLabel(b.created_at);
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(b); // set on the line above
  }
  return [...map.entries()];
}
