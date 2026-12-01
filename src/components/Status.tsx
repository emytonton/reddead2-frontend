import { useI18n } from '@/i18n/useI18n'

export function Loading() {
  const { t } = useI18n()
  return (
    <p role="status" className="eyebrow animate-pulse py-16 text-center opacity-70">
      {t.common.loading}
    </p>
  )
}

interface ErrorMessageProps {
  error: unknown
  onRetry?: () => void
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const { t } = useI18n()
  return (
    <div role="alert" className="my-6 border-l-4 border-blood bg-blood/10 p-4">
      <p className="font-semibold">{t.common.error}</p>
      {error instanceof Error && <p className="mt-1 text-sm opacity-75">{error.message}</p>}
      {onRetry && (
        <button type="button" className="btn btn-ghost mt-3" onClick={onRetry}>
          {t.common.retry}
        </button>
      )}
    </div>
  )
}
