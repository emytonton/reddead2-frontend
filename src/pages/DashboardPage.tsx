import { Link } from '@tanstack/react-router'

import { useSummary } from '@/api/queries'
import { ProgressBar } from '@/components/ProgressBar'
import { ErrorMessage, Loading } from '@/components/Status'
import { CATEGORIES, format } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'

export function DashboardPage() {
  const { t } = useI18n()
  const summary = useSummary()

  if (summary.isPending) return <Loading />
  if (summary.isError)
    return <ErrorMessage error={summary.error} onRetry={() => void summary.refetch()} />

  const { data } = summary
  const categories = [...data.categories].sort(
    (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
  )

  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-display text-3xl">{t.dashboard.heading}</h1>

      <div className="card flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl">{t.dashboard.overall}</h2>
          <p className="font-display text-4xl">{data.percent}%</p>
        </div>
        <ProgressBar percent={data.percent} label={t.dashboard.overall} />
        <p className="text-sm text-dust">
          {format(t.dashboard.itemsOf, { done: data.completed, total: data.total })}
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {categories.map((entry) => {
          const label = t.categories[entry.category]
          return (
            <li key={entry.category}>
              <Link
                to="/c/$category"
                params={{ category: entry.category }}
                className="card flex flex-col gap-2 hover:border-dust"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">{label}</span>
                  <span>{entry.percent}%</span>
                </div>
                <ProgressBar percent={entry.percent} label={label} />
                <span className="text-xs text-dust">
                  {format(t.dashboard.itemsOf, { done: entry.completed, total: entry.total })}
                  {entry.steps_total !== entry.total &&
                    ` · ${format(t.dashboard.stepsOf, {
                      done: entry.steps_completed,
                      total: entry.steps_total,
                    })}`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
