'use client';

import { useState } from 'react';
import { clipVideo, previewKind } from '@/lib/pages/techlist';

// Plays the video copy of a wiki GIF. A GIF added later has no copy yet, so it
// falls back to the GIF itself.
export function useClip(url: string) {
  const video = clipVideo(url);
  const [missing, setMissing] = useState('');
  const src = video && missing !== url ? video : url;
  return { src, kind: previewKind(src), copy: src !== url, playGif: () => setMissing(url) };
}
