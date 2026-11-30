import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'

import { useCategories, useCategoryItems, useCategoryProgress } from '@/api/queries'
import { StepControls } from '@/components/StepControls'
import { ErrorMessage, Loading } from '@/components/Status'
import { type Category, CHAPTERS, format, localName } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'

import { type Filters, filterItems, STATUSES } from './filters'

interface Props {
  category: Category
  filters: Filters
  onFiltersChange: (filters: Filters) => void
}

export function CategoryPage({ category, filters, onFiltersChange }: Props) {
  const { language, t } = useI18n()
  const items = useCategoryItems(category)
  const progress = useCategoryProgress(category)
  const categories = useCategories()

  const progressById = useMemo(
    () => new Map(progress.data?.map((entry) => [entry.item_id, entry])),
    [progress.data],
  )

  if (items.isPending || progress.isPending) return <Loading />
  if (items.isError)
    return <ErrorMessage error={items.error} onRetry={() => void items.refetch()} />
  if (progress.isError)
    return <ErrorMessage error={progress.error} onRetry={() => void progress.refetch()} />

  const all = items.data
  const visible = filterItems(all, progressById, filters)
  const completed = all.filter((item) => progressById.get(item.id)?.completed).length
  const groups = categories.data?.find((entry) => entry.category === category)?.groups ?? []
  const chapters = CHAPTERS.filter((chapter) => all.some((item) => item.chapter === chapter))
  const statusLabels = {
    all: t.category.statusAll,
    missing: t.category.statusMissing,
    done: t.category.statusDone,
  }
  const set = (patch: Filters) => {
    onFiltersChange({ ...filters, ...patch })
  }

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl">{t.categories[category]}</h1>
        <p className="text-dust">
          {format(t.dashboard.itemsOf, { done: completed, total: all.length })}
        </p>
      </header>

      <form
        aria-label={t.category.filters}
        className="grid gap-3 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault()
        }}
      >
        <label className="flex flex-col gap-1 text-sm sm:col-span-4">
          {t.category.search}
          <input
            type="search"
            className="field"
            maxLength={80}
            value={filters.q ?? ''}
            onChange={(event) => {
              set({ q: event.target.value || undefined })
            }}
          />
        </label>
        {groups.length > 0 && (
          <label className="flex flex-col gap-1 text-sm">
            {t.category.group}
            <select
              className="field"
              value={filters.group ?? ''}
              onChange={(event) => {
                set({ group: event.target.value || undefined })
              }}
            >
              <option value="">{t.category.allGroups}</option>
              {groups.map((group) => (
                <option key={group.slug} value={group.slug}>
                  {localName(group, language)}
                </option>
              ))}
            </select>
          </label>
        )}
        {chapters.length > 0 && (
          <label className="flex flex-col gap-1 text-sm">
            {t.category.chapter}
            <select
              className="field"
              value={filters.chapter ?? ''}
              onChange={(event) => {
                const chapter = CHAPTERS.find((value) => value === event.target.value)
                set({ chapter })
              }}
            >
              <option value="">{t.category.allChapters}</option>
              {chapters.map((chapter) => (
                <option key={chapter} value={chapter}>
                  {t.chapters[chapter]}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm">
          {t.category.status}
          <select
            className="field"
            value={filters.status ?? 'all'}
            onChange={(event) => {
              const status = STATUSES.find((value) => value === event.target.value)
              set({ status: status === 'all' ? undefined : status })
            }}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p role="status" className="text-sm text-dust">
        {format(t.category.showing, { shown: visible.length, total: all.length })}
      </p>

      {visible.length === 0 ? (
        <p className="py-6 text-center text-dust">{t.category.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((item) => {
            const entry = progressById.get(item.id)
            const meta = [
              item.group && localName(item.group, language),
              item.region,
              item.chapter && t.chapters[item.chapter],
            ].filter(Boolean)
            return (
              <li
                key={item.id}
                className={`card flex flex-col gap-2 ${entry?.completed ? 'opacity-70' : ''}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link
                    to="/item/$itemId"
                    params={{ itemId: String(item.id) }}
                    className="font-semibold hover:underline"
                  >
                    {localName(item, language)}
                  </Link>
                  {meta.length > 0 && <span className="text-xs text-dust">{meta.join(' · ')}</span>}
                </div>
                <StepControls item={item} progress={entry} />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
