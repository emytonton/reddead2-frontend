import { Link } from '@tanstack/react-router'

import { useI18n } from '@/i18n/useI18n'

export function NotFoundPage({ message }: { message?: string }) {
  const { t } = useI18n()
  return (
    <section className="flex flex-col items-start gap-3 py-10">
      <h1 className="font-display text-3xl">{message ?? t.common.notFound}</h1>
      <Link to="/" className="underline">
        {t.common.backHome}
      </Link>
    </section>
  )
}
