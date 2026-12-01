import { Link } from '@tanstack/react-router'
import { type ReactNode, useMemo } from 'react'

import { useCategories, useCategoryItems, useCategoryProgress } from '@/api/queries'
import type { Item, ItemProgress } from '@/api/types'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { StepControls } from '@/components/StepControls'
import { ErrorMessage, Loading } from '@/components/Status'
import {
  type Category,
  type Chapter,
  CHAPTERS,
  descriptionExcerpt,
  familyOf,
  format,
  localName,
  UNTRACKED,
} from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'
import { plateLabel } from '@/media/plate'
import { ownPicture, scenePicture, useWiki, type Wiki } from '@/media/wiki'

import { type Filters, filterItems, STATUSES } from './filters'

interface Props {
  category: Category
  filters: Filters
  onFiltersChange: (filters: Filters) => void
}

export function CategoryPage({ category, filters, onFiltersChange }: Props) {
  const { language, t } = useI18n()
  const tracked = !UNTRACKED.includes(category)
  const items = useCategoryItems(category)
  const progress = useCategoryProgress(tracked ? category : undefined)
  const categories = useCategories()
  const wiki = useWiki()

  const progressById = useMemo(
    () => new Map(progress.data?.map((entry) => [entry.item_id, entry])),
    [progress.data],
  )

  const banner = (subtitle: string | null) => (
    <Banner category={category} wiki={wiki.data} subtitle={subtitle} />
  )

  if (items.isPending || (tracked && progress.isPending))
    return (
      <>
        {banner(null)}
        <Loading />
      </>
    )
  if (items.isError)
    return (
      <>
        {banner(null)}
        <Centered>
          <ErrorMessage error={items.error} onRetry={() => void items.refetch()} />
        </Centered>
      </>
    )
  if (progress.isError)
    return (
      <>
        {banner(null)}
        <Centered>
          <ErrorMessage error={progress.error} onRetry={() => void progress.refetch()} />
        </Centered>
      </>
    )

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
  const subtitle = tracked
    ? format(t.category.countLine, { done: completed, total: all.length })
    : format(t.category.entries, { total: all.length })

  return (
    <>
      {banner(subtitle)}
      <form
        aria-label={t.category.filters}
        className="paper z-30 lg:sticky lg:top-[3.75rem] border-y border-ink/15 shadow-[0_10px_20px_-18px_rgb(0_0_0/0.8)]"
        onSubmit={(event) => {
          event.preventDefault()
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-x-8 gap-y-3 px-6 py-4">
          <label className="eyebrow flex min-w-48 flex-1 flex-col gap-1 text-faded">
            {t.category.search}
            <input
              type="search"
              className="field font-display text-lg tracking-normal normal-case text-ink"
              maxLength={80}
              value={filters.q ?? ''}
              onChange={(event) => {
                set({ q: event.target.value || undefined })
              }}
            />
          </label>
          {groups.length > 0 && (
            <label className="eyebrow flex flex-col gap-1 text-faded">
              {t.category.group}
              <select
                className="field text-base tracking-normal normal-case text-ink"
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
            <label className="eyebrow flex flex-col gap-1 text-faded">
              {t.category.chapter}
              <select
                className="field text-base tracking-normal normal-case text-ink"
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
          {tracked && (
            <label className="eyebrow flex flex-col gap-1 text-faded">
              {t.category.status}
              <select
                className="field text-base tracking-normal normal-case text-ink"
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
          )}
          <p role="status" className="eyebrow ml-auto pb-2 text-faded">
            {format(t.category.showing, { shown: visible.length, total: all.length })}
          </p>
        </div>
      </form>

      <div className="paper min-h-[50vh] pb-24">
        <div className="mx-auto max-w-6xl px-6 pt-12">
          {visible.length === 0 ? (
            <div className="py-20 text-center">
              <p className="title-display text-3xl">{t.category.empty}</p>
              <p className="mt-2 text-faded italic">{t.category.emptyHint}</p>
            </div>
          ) : category === 'mission' ? (
            <MissionTimeline items={visible} progress={progressById} wiki={wiki.data} />
          ) : (
            <ul
              className={`grid items-start gap-x-8 gap-y-12 ${
                category === 'character'
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visible.map((item) => (
                <li key={item.id}>
                  <Plate
                    item={item}
                    progress={progressById.get(item.id)}
                    tracked={tracked}
                    wiki={wiki.data}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-3xl px-6 py-10">{children}</div>
}

function Banner({
  category,
  wiki,
  subtitle,
}: {
  category: Category
  wiki: Wiki | undefined
  subtitle: string | null
}) {
  const { t } = useI18n()
  const family = familyOf(category)
  return (
    <header className="grain relative flex min-h-[62svh] items-end overflow-hidden bg-night">
      <Photo
        picture={scenePicture(wiki, category)}
        alt=""
        eager
        className="developed absolute inset-0"
        imgClassName="kenburns"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_17_12/0.6),transparent_35%,rgb(23_17_12/0.85))]" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-32 pb-12">
        <p className="eyebrow fade-up text-brass">{t.families[family]}</p>
        <h1 className="title-poster fade-up mt-3 text-[clamp(2.6rem,8vw,6rem)] [--delay:150ms]">
          {t.categories[category]}
        </h1>
        {subtitle && (
          <p className="title-display fade-up mt-3 text-xl text-parchment/80 italic [--delay:300ms]">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  )
}

interface PlateProps {
  item: Item
  progress: ItemProgress | undefined
  tracked: boolean
  wiki: Wiki | undefined
}

/** Placa de catálogo: foto impressa, nome, dados e as etapas do livro-caixa. */
function Plate({ item, progress, tracked, wiki }: PlateProps) {
  const { language, t } = useI18n()
  const picture = ownPicture(wiki, item.category, item.slug)
  // Retratos em 3:4; o resto mantém a proporção da foto (dentro de um limite) para a grade não ficar uniforme.
  const ratio =
    item.category === 'character'
      ? 3 / 4
      : picture
        ? Math.min(Math.max(picture.width / picture.height, 0.75), 1.78)
        : 4 / 3
  const meta = [
    item.group && localName(item.group, language),
    item.region,
    item.chapter && t.chapters[item.chapter],
  ].filter(Boolean)
  const name = localName(item, language)

  return (
    <Reveal>
      <article>
        <Link to="/item/$itemId" params={{ itemId: String(item.id) }} className="group block">
          <div className="print relative transition-transform duration-500 group-hover:-rotate-1">
            <Photo
              picture={picture}
              alt=""
              className="w-full"
              ratio={ratio}
              fallback={plateLabel(item)}
            />
            {progress?.completed && (
              <span aria-hidden="true" className="stamp absolute top-4 right-3 text-xl">
                {t.common.stamp}
              </span>
            )}
          </div>
          <h3 className="title-display mt-3 text-2xl leading-tight group-hover:text-blood">
            {name}
          </h3>
        </Link>
        {meta.length > 0 && <p className="mt-1 text-sm text-faded">{meta.join(' · ')}</p>}
        {item.category === 'stranger_mission' && <Excerpt item={item} />}
        {tracked && (
          <div className="mt-3">
            <StepControls item={item} progress={progress} />
          </div>
        )}
      </article>
    </Reveal>
  )
}

/** Começo da descrição nas listas de missões (o texto todo fica na página do item). */
function Excerpt({ item }: { item: Item }) {
  const { language } = useI18n()
  const excerpt = descriptionExcerpt(item, language)
  if (!excerpt) return null
  return <p className="mt-2 line-clamp-3 max-w-prose text-ink/80">{excerpt}</p>
}

function MissionTimeline({
  items,
  progress,
  wiki,
}: {
  items: Item[]
  progress: Map<number, ItemProgress>
  wiki: Wiki | undefined
}) {
  const { language, t } = useI18n()
  const byChapter = CHAPTERS.map((chapter): [Chapter, Item[]] => [
    chapter,
    items.filter((item) => item.chapter === chapter),
  ]).filter(([, list]) => list.length > 0)

  return (
    <div className="space-y-20">
      {byChapter.map(([chapter, list]) => (
        <section key={chapter}>
          <Reveal>
            <h2 className="title-poster border-b-2 border-ink pb-2 text-4xl">
              {t.chapters[chapter]}
            </h2>
          </Reveal>
          <ol className="relative mt-8 space-y-10 before:absolute before:inset-y-0 before:left-[6.5rem] before:w-px before:bg-ink/25 max-sm:before:hidden">
            {list.map((item) => {
              const entry = progress.get(item.id)
              return (
                <li key={item.id}>
                  <Reveal className="grid gap-4 sm:grid-cols-[5.5rem_1fr_16rem] sm:gap-8">
                    <p className="title-display text-faded sm:text-right">
                      {item.order !== null && `Nº ${String(item.order)}`}
                    </p>
                    <div className="sm:order-3">
                      <Link
                        to="/item/$itemId"
                        params={{ itemId: String(item.id) }}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="group block"
                      >
                        <div className="print relative">
                          <Photo
                            picture={ownPicture(wiki, item.category, item.slug)}
                            alt=""
                            className="aspect-video"
                            fallback={plateLabel(item)}
                          />
                          {entry?.completed && (
                            <span className="stamp absolute top-3 right-2 text-lg">
                              {t.common.stamp}
                            </span>
                          )}
                        </div>
                      </Link>
                    </div>
                    <div>
                      <Link
                        to="/item/$itemId"
                        params={{ itemId: String(item.id) }}
                        className="title-display link-ink text-3xl leading-tight hover:text-blood"
                      >
                        {localName(item, language)}
                      </Link>
                      <Excerpt item={item} />
                      {item.tags.length > 0 && (
                        <p className="eyebrow mt-2 text-faded">
                          {item.tags.map((tag) => t.tags[tag] ?? tag).join(' · ')}
                        </p>
                      )}
                      <div className="mt-4">
                        <StepControls item={item} progress={entry} />
                      </div>
                    </div>
                  </Reveal>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
