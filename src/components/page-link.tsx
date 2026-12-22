import Link from 'next/link';
import type { ComponentProps } from 'react';

// Pages load when they are opened, not ahead of time. A page loaded ahead never
// reaches the server on the click, so middleware.ts could not count the visit.
export default function PageLink(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}
