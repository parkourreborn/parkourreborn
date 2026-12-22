import type { Metadata } from 'next';
import HubPage from '@/components/hub-page';
import TechList from '@/components/tools/techlist';
import { images } from '@/lib/assets';
import { loadTechs } from '@/lib/server/reborn-ai-data';

export const metadata: Metadata = {
  title: 'Tech List',
  description: 'See all PARKOUR Reborn techs.',
  alternates: { canonical: '/techlist' },
};

export const revalidate = 300;

export default async function Page() {
  const initial = await loadTechs().then(({ data }) => data).catch(() => null);

  return (
    <HubPage title="Tech List" image={images.backgrounds.tools.techlist}>
      <TechList initial={initial} />
    </HubPage>
  );
}
