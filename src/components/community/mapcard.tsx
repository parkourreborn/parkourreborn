'use client';

import { useState } from 'react';
import Image from 'next/image';
import MapViewer from '@/components/community/mapview';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { images } from '@/lib/assets';
import type { GuessrMap } from '@/lib/guessr';
import { defaultMetersPerPixel } from '@/lib/guessr-score';

// main-v1 with its locations marked. Also shown when no newer map can be loaded.
const markedMap: GuessrMap = { id: 'main-v1', url: images.elements.map.normal, width: 5688, height: 4800, metersPerPixel: defaultMetersPerPixel };

export default function MapCard({ active }: { active: GuessrMap | null }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const map = active && !failed && active.id !== markedMap.id ? active : markedMap;

  return (
    <>
      <Card className="map-card">
        <Button className="map-card__open" type="button" aria-label="Open fullscreen map" onClick={() => setOpen(true)}>
          Fullscreen
        </Button>
        <Image
          src={map.url}
          alt="PARKOUR Reborn world map"
          width={map.width}
          height={map.height}
          sizes="(max-width: 1152px) 100vw, 1120px"
          unoptimized={!map.url.startsWith('/') && !map.url.startsWith('https://assets.parkourreborn.com/')}
          onError={() => setFailed(true)}
          key={map.url}
        />
      </Card>
      <MapViewer map={map} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
