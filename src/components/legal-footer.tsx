import Link from '@/components/page-link';

export default function LegalFooter() {
  return (
    <footer className="legal-footer">
      <span>Parkour Reborn Hub</span>
      <nav aria-label="Footer links">
        <Link href="/credits">Credits</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
    </footer>
  );
}
