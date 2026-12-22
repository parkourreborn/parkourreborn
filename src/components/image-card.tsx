type ImageCardProps = {
  href: string;
  image: string;
  title: string;
  note?: string;
  className?: string;
};

/** A link to another site, drawn as a picture. Put them in an `.image-cards` grid. */
export default function ImageCard({ href, image, title, note, className = '' }: ImageCardProps) {
  return (
    <a className={`feature-card image-card ${className}`.trim()} href={href} target="_blank" rel="noopener noreferrer">
      <span className="feature-card__image" style={{ backgroundImage: `url(${image})` }} />
      <span className="feature-card__shade" />
      <span className="feature-card__content">
        <strong>{title}</strong>
        {note ? <small>{note}</small> : null}
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
