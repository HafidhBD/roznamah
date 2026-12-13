export type NavItem = {
  href: string;
  id: 'home' | 'calendar' | 'studio';
  label: string;
};

/** `/` is active only on the home page; other items stay active on their sub-pages. */
export const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
