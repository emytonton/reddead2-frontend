import { Link } from '@tanstack/react-router'

import { useCategoryProgress, useItem } from '@/api/queries'
import { StepControls } from '@/components/StepControls'
import { ErrorMessage, Loading } from '@/components/Status'
import { localName } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'

/** Só links http(s) viram âncora (o dataset é nosso, mas não custa garantir). */
function safeUrl(url: string | null): string | null {
  return url && /^https?:\/\//.test(url) ? url : null
}

export function ItemPage({ itemId }: { itemId: number }) {
  const { language, t } = useI18n()
  const item = useItem(itemId)
  const progress = useCategoryProgress(item.data?.category)

  if (item.isPending) return <Loading />
  if (item.isError) return <ErrorMessage error={item.error} onRetry={() => void item.refetch()} />

  const data = item.data
  const entry = progress.data?.find((value) => value.item_id === data.id)
  const name = localName(data, language)
  const otherName = language === 'pt' ? data.name_en : data.name_pt
  const description =
    language === 'pt' ? (data.description_pt ?? data.description_en) : data.description_en
  const source = safeUrl(data.source_url)
  const details = [
    [t.item.group, data.group && localName(data.group, language)],
    [t.item.region, data.region],
    [t.item.chapter, data.chapter && t.chapters[data.chapter]],
  ].filter((pair): pair is [string, string] => Boolean(pair[1]))

  return (
    <article className="flex flex-col gap-4">
      <Link
        to="/c/$category"
        params={{ category: data.category }}
        className="text-sm text-dust hover:underline"
      >
        ← {t.categories[data.category]}
      </Link>

      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl">{name}</h1>
        {otherName && otherName !== name && <p className="text-dust">{otherName}</p>}
        <p className="text-sm">{entry?.completed ? `✔ ${t.item.completed}` : t.item.pending}</p>
      </header>

      {details.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-dust">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {data.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {data.tags.map((tag) => (
            <li key={tag} className="rounded border border-saddle px-2 py-0.5 text-xs">
              {t.tags[tag] ?? tag}
            </li>
          ))}
        </ul>
      )}

      {description && <p className="leading-relaxed">{description}</p>}

      <section className="card flex flex-col gap-2">
        <h2 className="font-semibold">{t.item.steps}</h2>
        {progress.isError ? (
          <ErrorMessage error={progress.error} onRetry={() => void progress.refetch()} />
        ) : (
          <StepControls item={data} progress={entry} />
        )}
      </section>

      {source && (
        <p className="text-xs text-dust">
          {t.item.source}:{' '}
          <a href={source} target="_blank" rel="noopener noreferrer" className="underline">
            {t.app.dataSource}
          </a>
        </p>
      )}
    </article>
  )
}
