import { notFound } from 'next/navigation';

/** Any address the site does not have: shown in the site's own frame and language (../not-found.tsx). */
export default function Page() {
  notFound();
}
