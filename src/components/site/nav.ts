export type NavItem = {
  href: string;
  id: 'home' | 'calendar' | 'studio' | 'download';
  label: string;
  /** Read after the name once the stage is behind the visitor, in the name's gender: «التقويم (مكتمل)». */
  doneLabel: string;
};

/** The studio with the download dialog open: stage 4 has an address, so links, reload and Back all work. */
export const DOWNLOAD_HREF = '/studio?download=1';

/** Which stage of the journey the visitor is on (0–3), or -1 on pages outside it (privacy). */
export function currentStep(pathname: string, downloadOpen: boolean): number {
  if (pathname === '/') return 0;
  if (pathname === '/calendar') return 1;
  if (pathname === '/studio') return downloadOpen ? 3 : 2;
  if (pathname.startsWith('/download/')) return 3;
  return -1;
}

/** Opens the download dialog in place (no server round trip, so unsaved typing is untouched). Back closes it. */
export const openDownload = () => window.history.pushState({ rzDialog: true }, '', DOWNLOAD_HREF);

/** Closes it: undoes our own history entry, or drops the query when the visitor arrived on the link directly. */
export function closeDownload() {
  if (window.history.state?.rzDialog) window.history.back();
  else window.history.replaceState(null, '', '/studio');
}
