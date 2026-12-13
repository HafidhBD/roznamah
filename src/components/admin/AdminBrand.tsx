import { t } from '@/i18n/core';

/** The Readex wordmark with a quiet "Admin" line, as on the public header. */
export function AdminBrand() {
  return (
    <div data-testid="admin-brand" className="flex items-baseline gap-2">
      <span className="font-display text-[22px] leading-none font-bold text-brand">رَزنامة</span>
      <span className="text-xs text-muted">{t('ar', 'admin.panel')}</span>
    </div>
  );
}
