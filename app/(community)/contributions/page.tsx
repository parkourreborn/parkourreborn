import type { Metadata } from 'next';
import Contributions from '@/components/community/contributions';
import HubPage from '@/components/hub-page';
import { images } from '@/lib/assets';

export const metadata: Metadata = {
  title: 'Contributions',
  description: 'Send techs, GIFs, files, links and Guessr spots to Parkour Reborn Hub.',
  alternates: { canonical: '/contributions' },
};

export default function Page() {
  return (
    <HubPage title="Contributions" image={images.backgrounds.community.contributions}>
      <Contributions />
    </HubPage>
  );
}
