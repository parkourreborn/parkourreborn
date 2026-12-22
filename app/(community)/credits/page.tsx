import type { Metadata } from 'next';
import HubPage from '@/components/hub-page';
import ImageCard from '@/components/image-card';
import { images } from '@/lib/assets';

export const metadata: Metadata = {
  title: 'Credits',
  description: 'The people and sites behind Parkour Reborn Hub.',
  alternates: { canonical: '/credits' },
};

type Contributor = { name: string; added: string };

const contributors: Contributor[] = [];

export default function Page() {
  return (
    <HubPage title="Credits" image={images.backgrounds.community.credits}>
      <section className="image-cards" aria-label="Sources">
        <ImageCard href="https://parkourreborn.wiki" image={images.backgrounds.links.wiki} title="Wiki" note="Guides and clips" />
        <ImageCard href="https://wasans.tully.sh" image={images.backgrounds.tools.timetrialhub} title="WASANS" note="Records and scores" />
        <ImageCard href="https://www.roblox.com/games/11639495622/PARKOUR-Reborn" image={images.backgrounds.links.gamepage} title="Parkour Reborn" note="The game" />
      </section>

      <section className="credits-table" aria-label="Contributors">
        <table>
          <thead>
            <tr>
              <th scope="col">Contributor</th>
              <th scope="col">Added</th>
            </tr>
          </thead>
          <tbody>
            {contributors.map((person) => (
              <tr key={`${person.name}-${person.added}`}>
                <td>{person.name}</td>
                <td>{person.added}</td>
              </tr>
            ))}
            {!contributors.length ? (
              <tr>
                <td className="credits-table__empty" colSpan={2}>No contributors yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </HubPage>
  );
}
