'use client';

import { useState } from 'react';
import ImageCard from '@/components/image-card';
import { images } from '@/lib/assets';

const modUrl = 'https://modrinth.com/mod/parkour-reborn';
const mapUrl = 'https://modrinth.com/mod/parkour-reborn';
const serverIp = 'play.parkourreborn.com';
const serverOnline: boolean = false;

export default function ParkourMC() {
  const [copyText, setCopyText] = useState('Click to copy');

  async function copyIP() {
    try {
      await navigator.clipboard.writeText(serverIp);
      setCopyText('Copied');
    } catch {
      setCopyText('Could not copy');
    }

    window.setTimeout(() => setCopyText('Click to copy'), 1800);
  }

  return (
    <>
      <section className="image-cards" aria-label="Downloads">
        <ImageCard href={modUrl} image={images.backgrounds.games.parkourmcMod} title="Get the mod" note="Fabric 26.3" />
        <ImageCard href={mapUrl} image={images.backgrounds.community.map} title="Get the map" note="Minecraft world" />
      </section>

      <section className="mc-page" aria-label="Parkour MC server details">
        <div className={`mc-server${serverOnline ? '' : ' is-off'}`}>
          <span>Server IP</span>
          {serverOnline ? (
            <button className="mc-ip" type="button" onClick={() => void copyIP()}>
              <strong>{serverIp}</strong>
              <small aria-live="polite">{copyText}</small>
            </button>
          ) : (
            <div className="mc-ip">
              <strong>{serverIp}</strong>
              <small>Server is offline right now</small>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
