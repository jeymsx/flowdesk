// Browser and React APIs the app uses that the installed type packages lack.

import 'react';

declare module 'react' {
  // `inert` is in React 19's DOM types but not React 18's; React 18 passes it
  // through to the DOM unchanged ('' = inert, undefined = omitted).
  // Merging requires the same type parameter as React's declaration; the
  // conditional only references it, the property type is '' | undefined.
  interface HTMLAttributes<T> {
    inert?: T extends unknown ? '' | undefined : never;
  }
}

declare global {
  // Document Picture-in-Picture (Chromium only) isn't in lib.dom yet.
  // Check `'documentPictureInPicture' in window` before using it.
  interface DocumentPictureInPicture {
    requestWindow(options: { width: number; height: number }): Promise<Window>;
  }

  interface Window {
    readonly documentPictureInPicture: DocumentPictureInPicture;
  }
}

export {};
