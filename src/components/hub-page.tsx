import Link from '@/components/page-link';
import type { ReactNode } from 'react';
import ImageCard from '@/components/image-card';
import { Button } from '@/components/ui/button';

type HubPageProps = {
  title: string;
  image: string;
  link?: { href: string; label: string; image?: string };
  children: ReactNode;
};

export default function HubPage({ title, image, link, children }: HubPageProps) {
  return (
    <main className="hub-shell overflow-x-hidden">
      <section className="hub-page hub-page--wide">
        <div className="hub-container">
          <Button asChild className="back-btn">
            <Link href="/">&#8592; Back</Link>
          </Button>
          <header className="page-hero">
            <span className="page-hero__image" style={{ backgroundImage: `url(${image})` }} />
            <span className="page-hero__shade" />
            <div className="page-hero__content">
              <h1>{title}</h1>
            </div>
          </header>
          {link ? (
            <nav className="image-cards" aria-label="Related site">
              <ImageCard className="image-card--slim" href={link.href} image={link.image ?? image} title={link.label} />
            </nav>
          ) : null}
          {children}
        </div>
      </section>
    </main>
  );
}
