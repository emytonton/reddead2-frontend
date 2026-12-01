import { Link } from '@tanstack/react-router'

import { useCategoryItems, useCategoryProgress, useItem } from '@/api/queries'
import type { Item } from '@/api/types'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { StepControls } from '@/components/StepControls'
import { ErrorMessage, Loading } from '@/components/Status'
import { familyOf, localDescription, localName, UNTRACKED } from '@/i18n/messages'
import { plateLabel } from '@/media/plate'
import { useI18n } from '@/i18n/useI18n'
import {
  type FactKey,
  galleryPictures,
  missionsGivenBy,
  ownPicture,
  scenePicture,
  useWiki,
  wikiEntry,
} from '@/media/wiki'

/** Só links http(s) viram âncora (o dataset é nosso, mas não custa garantir). */
function safeUrl(url: string | null): string | null {
  return url && /^https?:\/\//.test(url) ? url : null
}

/** Em português, tira as anotações em inglês entre parênteses (ex.: "(temporarily)"). */
function factText(value: string | undefined, language: string): string | undefined {
  return language === 'pt' ? value?.replace(/\s*\([^)]*\)/g, '') : value
}

const FACTS: FactKey[] = ['occupation', 'affiliations', 'location', 'family', 'voice']
/** Fichas da wiki ficam em inglês; em português só mostramos as que são nomes próprios. */
const FACTS_PT: FactKey[] = ['affiliations', 'location', 'voice']

export function ItemPage({ itemId }: { itemId: number }) {
  const { language, t } = useI18n()
  const item = useItem(itemId)
  const category = item.data?.category
  const tracked = category !== undefined && !UNTRACKED.includes(category)
  const progress = useCategoryProgress(tracked ? category : undefined)
  const wiki = useWiki()
  const isCharacter = category === 'character'
  const isMission = category === 'mission' || category === 'stranger_mission'
  const characters = useCategoryItems('character', isMission)
  const missions = useCategoryItems('mission', isCharacter)
  const strangers = useCategoryItems('stranger_mission', isCharacter)
  const categoryItems = useCategoryItems(category ?? 'mission', category !== undefined)

  if (item.isPending)
    return (
      <div className="pt-28">
        <Loading />
      </div>
    )
  if (item.isError)
    return (
      <div className="mx-auto max-w-3xl px-6 pt-28">
        <ErrorMessage error={item.error} onRetry={() => void item.refetch()} />
      </div>
    )

  const data = item.data
  const entry = progress.data?.find((value) => value.item_id === data.id)
  const extra = wikiEntry(wiki.data, data.category, data.slug)
  const scene = scenePicture(wiki.data, data.category)
  const own = ownPicture(wiki.data, data.category, data.slug)
  const gallery = galleryPictures(wiki.data, data.category, data.slug)
  const name = localName(data, language)
  const otherName = language === 'pt' ? data.name_en : data.name_pt
  const ownDescription = localDescription(data, language)
  const description = ownDescription ?? extra?.about ?? null
  /** Texto vindo da wiki em inglês com a tela em português. */
  const englishOnly = language === 'pt' && !data.description_pt && description !== null
  const group = data.group
  const relatives = group
    ? (categoryItems.data ?? [])
        .filter((other) => other.group?.slug === group.slug && other.id !== data.id)
        .slice(0, 6)
    : []
  const source = safeUrl(data.source_url)
  const facts = (language === 'pt' ? FACTS_PT : FACTS)
    .map((key): [string, string | undefined] => [
      t.item.facts[key],
      factText(extra?.facts?.[key], language),
    ])
    .filter((pair): pair is [string, string] => Boolean(pair[1]))
  const details = [
    [t.item.group, data.group && localName(data.group, language)],
    [t.item.region, data.region],
    [t.item.chapter, data.chapter && t.chapters[data.chapter]],
    ...facts,
  ].filter((pair): pair is [string, string] => Boolean(pair[1]))
  const givers = (extra?.giver ?? [])
    .map((slug) => characters.data?.find((person) => person.slug === slug))
    .filter((person): person is Item => person !== undefined)
  const given = missionsGivenBy(wiki.data, data.slug)
    .map((key) =>
      [...(missions.data ?? []), ...(strangers.data ?? [])].find(
        (m) => `${m.category}/${m.slug}` === key,
      ),
    )
    .filter((mission): mission is Item => mission !== undefined)

  return (
    <article>
      <header className="grain relative overflow-hidden bg-night">
        <div className="absolute inset-0 opacity-60">
          <Photo
            picture={scene}
            alt=""
            eager
            className="developed h-full w-full"
            imgClassName="kenburns"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_17_12/0.75),rgb(23_17_12/0.3)_45%,var(--color-night))]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_17_12/0.75),transparent_70%)]" />
        <div className="relative z-10 mx-auto grid min-h-[72svh] max-w-6xl items-end gap-10 px-6 pt-32 pb-16 lg:grid-cols-[1fr_minmax(0,30rem)]">
          <div>
            <Link
              to="/c/$category"
              params={{ category: data.category }}
              className="eyebrow link-ink fade-up text-brass"
            >
              {t.families[familyOf(data.category)]} · {t.categories[data.category]}
            </Link>
            <h1 className="title-display fade-up mt-4 text-[clamp(2.6rem,7vw,5.5rem)] [--delay:120ms]">
              {name}
            </h1>
            {otherName && otherName !== name && (
              <p className="title-display fade-up mt-2 text-2xl text-parchment/70 italic [--delay:220ms]">
                {otherName}
              </p>
            )}
            {tracked && (
              <p className="fade-up mt-6 [--delay:320ms]">
                {entry?.completed ? (
                  <span className="stamp inline-block text-2xl">{t.item.completed}</span>
                ) : (
                  <span className="eyebrow text-parchment/70">{t.item.pending}</span>
                )}
              </p>
            )}
          </div>
          <div className="print fade-up rotate-2 [--delay:200ms]">
            <Photo
              picture={own}
              alt={name}
              eager
              className="developed"
              ratio={own ? Math.min(Math.max(own.width / own.height, 0.75), 1.6) : 4 / 3}
              fallback={plateLabel(data)}
            />
          </div>
        </div>
      </header>

      <div className="paper">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-16 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            {description && (
              <Reveal>
                <div className="max-w-prose space-y-4 text-lg leading-relaxed first-letter:float-left first-letter:mr-3 first-letter:font-poster first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-blood">
                  {description.split(/\n{2,}/).map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>
                {englishOnly && (
                  <p className="mt-3 text-sm text-faded italic">{t.item.englishOnly}</p>
                )}
              </Reveal>
            )}

            {details.length > 0 && (
              <Reveal className="mt-12">
                <h2 className="eyebrow text-blood">{t.item.record}</h2>
                <dl className="mt-3 divide-y divide-ink/15 border-y border-ink/15">
                  {details.map(([label, value]) => (
                    <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                      <dt className="eyebrow pt-1 text-faded">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {data.tags.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {data.tags.map((tag) => (
                  <li key={tag} className="eyebrow border border-ink/30 px-2 py-1 text-faded">
                    {t.tags[tag] ?? tag}
                  </li>
                ))}
              </ul>
            )}

            {gallery.length > 0 && (
              <section className="mt-16">
                <h2 className="eyebrow text-blood">{t.item.gallery}</h2>
                <ul className="mt-6 grid gap-8 sm:grid-cols-2">
                  {gallery.map((photo, index) => (
                    <li key={photo.src} className={index === 0 ? 'sm:col-span-2' : ''}>
                      <Reveal delay={index * 120}>
                        <div className={`print ${index % 2 === 0 ? '-rotate-2' : 'rotate-1'}`}>
                          <Photo picture={photo} alt="" ratio={photo.width / photo.height} />
                        </div>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {group && relatives.length > 0 && (
              <section className="mt-16">
                <h2 className="eyebrow text-blood">
                  {t.item.sameGroup} · {localName(group, language)}
                </h2>
                <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
                  {relatives.map((other, index) => (
                    <li key={other.id}>
                      <Reveal delay={index * 60}>
                        <Link
                          to="/item/$itemId"
                          params={{ itemId: String(other.id) }}
                          className="group block"
                        >
                          <div className="print transition-transform duration-500 group-hover:-rotate-1">
                            <Photo
                              picture={ownPicture(wiki.data, other.category, other.slug)}
                              alt=""
                              ratio={other.category === 'character' ? 3 / 4 : 4 / 3}
                              fallback={plateLabel(other)}
                            />
                          </div>
                          <span className="title-display mt-2 block leading-tight group-hover:text-blood">
                            {localName(other, language)}
                          </span>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {given.length > 0 && (
              <section className="mt-16">
                <h2 className="eyebrow text-blood">{t.item.missions}</h2>
                <ul className="mt-6 grid gap-6 sm:grid-cols-2">
                  {given.map((mission) => (
                    <li key={mission.id}>
                      <Link
                        to="/item/$itemId"
                        params={{ itemId: String(mission.id) }}
                        className="group grid grid-cols-[7rem_1fr] items-center gap-4"
                      >
                        <div className="print">
                          <Photo
                            picture={ownPicture(wiki.data, mission.category, mission.slug)}
                            alt=""
                            ratio={4 / 3}
                            fallback={plateLabel(mission)}
                          />
                        </div>
                        <span className="title-display text-xl leading-tight group-hover:text-blood">
                          {localName(mission, language)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
            {tracked && (
              <section className="border-2 border-ink/80 p-5 outline outline-1 outline-offset-4 outline-ink/30">
                <h2 className="eyebrow text-blood">{t.item.steps}</h2>
                <div className="mt-4">
                  {progress.isError ? (
                    <ErrorMessage error={progress.error} onRetry={() => void progress.refetch()} />
                  ) : (
                    <StepControls item={data} progress={entry} />
                  )}
                </div>
              </section>
            )}

            {givers.length > 0 && (
              <section>
                <h2 className="eyebrow text-blood">{t.item.givenBy}</h2>
                <ul className="mt-4 space-y-5">
                  {givers.map((person) => (
                    <li key={person.id}>
                      <Link
                        to="/item/$itemId"
                        params={{ itemId: String(person.id) }}
                        className="group flex items-center gap-4"
                      >
                        <div className="print w-24 shrink-0 -rotate-2">
                          <Photo
                            picture={ownPicture(wiki.data, 'character', person.slug)}
                            alt=""
                            ratio={3 / 4}
                            fallback={plateLabel(person)}
                          />
                        </div>
                        <span className="title-display text-2xl leading-tight group-hover:text-blood">
                          {localName(person, language)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="space-y-1 text-xs text-faded">
              {source && (
                <p>
                  {t.item.source}:{' '}
                  <a href={source} target="_blank" rel="noopener noreferrer" className="link-ink">
                    {t.app.dataSource}
                  </a>
                </p>
              )}
              {own && (
                <p>
                  <a
                    href={own.credit}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-ink"
                  >
                    {t.item.imageSource}
                  </a>{' '}
                  · © Rockstar Games
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </article>
  )
}
