import { useI18n } from '@/i18n/useI18n'

export function Loading() {
  const { t } = useI18n()
  return (
    <p role="status" className="py-8 text-center text-dust">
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
    <div role="alert" className="my-6 rounded border border-blood/60 bg-blood/10 p-4">
      <p className="font-semibold">{t.common.error}</p>
      {error instanceof Error && <p className="mt-1 text-sm text-dust">{error.message}</p>}
      {onRetry && (
        <button type="button" className="btn mt-3" onClick={onRetry}>
          {t.common.retry}
        </button>
      )}
    </div>
  )
}
