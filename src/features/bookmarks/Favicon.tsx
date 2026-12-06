import { useState } from 'react';
import { getFaviconUrl } from './bookmarkUtils';

interface FaviconProps {
  url: string;
  size?: number;
}

export default function Favicon({ url, size = 16 }: FaviconProps) {
  const [err, setErr] = useState(false);
  const src = getFaviconUrl(url);
  if (!src || err) {
    return (
      <span className="shrink-0 flex items-center justify-center text-fg-icon" style={{ width: size, height: size }} aria-hidden="true">
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      </span>
    );
  }
  return <img src={src} width={size} height={size} className="rounded-sm shrink-0 object-contain" onError={() => setErr(true)} alt="" />;
}
