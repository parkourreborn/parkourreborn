import type { Metadata } from 'next';
import MapCard from '@/components/community/mapcard';
import HubPage from '@/components/hub-page';
import { images } from '@/lib/assets';
import { getActiveGuessrMap } from '@/lib/server/guessr';

export const metadata: Metadata = {
  title: 'Map',
  description: 'View the PARKOUR Reborn map.',
  alternates: { canonical: '/map' },
};

export const revalidate = 300;

export default async function Page() {
  const active = await getActiveGuessrMap().catch(() => null);

  return (
    <HubPage title="Map" image={images.backgrounds.community.map} link={{ href: 'https://map.themirrorcafe.cc', label: 'Official Interactive Map', image: images.backgrounds.community.interactivemap }}>
      <MapCard active={active} />
    </HubPage>
  );
}
