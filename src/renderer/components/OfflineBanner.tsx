import { useTranslation } from '../i18n'

interface Props {
  cacheAge: number | null
  formatCacheAge: (m: number) => string
}

export default function OfflineBanner({ cacheAge, formatCacheAge }: Props) {
  const { t } = useTranslation()

  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 px-4 py-2
      bg-amber-500/10 border-b border-amber-500/20 text-[11px] text-amber-400">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" d="M18.36 6.64a9 9 0 11-12.73 0"/>
        <line x1="12" y1="2" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span>{t('offline.mode')}</span>
      {cacheAge !== null && (
        <span className="text-amber-400/60">
          - {t('offline.cached', { time: formatCacheAge(cacheAge) })}
        </span>
      )}
    </div>
  )
}
