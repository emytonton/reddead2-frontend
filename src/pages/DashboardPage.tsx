import { Link } from '@tanstack/react-router'

import { useCategoryItems, useMissing, useSummary } from '@/api/queries'
import type { ProgressSummary } from '@/api/types'
import { useAuth } from '@/auth/useAuth'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { ErrorMessage, Loading } from '@/components/Status'
import { type Category, CATEGORIES, type Family, format, localName } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'
import { plateLabel } from '@/media/plate'
import { ownPicture, scenePicture, useWiki } from '@/media/wiki'

/** Famílias que ganham um capítulo no diário e a categoria-vitrine de cada uma. */
/** Rostos principais primeiro; o resto da gangue segue em ordem alfabética. */
const FEATURED = [
  'arthur-morgan',
  'dutch-van-der-linde',
  'john-marston',
  'sadie-adler',
  'hosea-matthews',
  'micah-bell',
  'charles-smith',
  'abigail-marston',
  'javier-escuella',
  'bill-williamson',
  'lenny-summers',
  'sean-macguire',
]

function featuredFirst(slug: string): number {
  const index = FEATURED.indexOf(slug)
  return index === -1 ? FEATURED.length : index
}

const SHOWCASE: [Family, Category][] = [
  ['journey', 'mission'],
  ['nature', 'animal'],
  ['collections', 'cigarette_card'],
  ['arsenal', 'weapon'],
  ['world', 'point_of_interest'],
]

export function DashboardPage() {
  const summary = useSummary()

  if (summary.isPending)
    return (
      <div className="pt-28">
        <Loading />
      </div>
    )
  if (summary.isError)
    return (
      <div className="mx-auto max-w-3xl px-6 pt-28">
        <ErrorMessage error={summary.error} onRetry={() => void summary.refetch()} />
      </div>
    )

  return (
    <>
      <Hero summary={summary.data} />
      <Ledger summary={summary.data} />
      {SHOWCASE.map(([family, category], index) => (
        <FamilyChapter key={family} family={family} category={category} flipped={index % 2 === 1} />
      ))}
      <Gang />
    </>
  )
}

function Hero({ summary }: { summary: ProgressSummary }) {
  const { t, language } = useI18n()
  const wiki = useWiki()
  const guest = useAuth().session === null
  const missing = summary.total - summary.completed
  const number = new Intl.NumberFormat(language === 'pt' ? 'pt-BR' : 'en-US')

  return (
    <section className="grain relative flex min-h-svh items-end overflow-hidden bg-night">
      <div className="absolute inset-0 overflow-hidden">
        <Photo
          picture={scenePicture(wiki.data, 'home')}
          alt=""
          eager
          className="developed h-full w-full"
          imgClassName="kenburns"
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_17_12/0.55)_0%,transparent_30%,rgb(23_17_12/0.4)_60%,var(--color-night)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(23_17_12/0.7),transparent_65%)]" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-40 pb-16">
        <p className="eyebrow fade-up text-parchment/85 [--delay:150ms]">{t.dashboard.eyebrow}</p>
        <h1 className="title-poster fade-up mt-4 max-w-4xl text-[clamp(2.8rem,9vw,7.5rem)] text-parchment [--delay:300ms]">
          {missing > 0
            ? format(t.dashboard.headline, { missing: number.format(missing) })
            : t.dashboard.headlineDone}
        </h1>
        <p className="title-display fade-up mt-5 text-xl text-parchment/85 italic sm:text-2xl [--delay:500ms]">
          {format(t.dashboard.subline, {
            done: number.format(summary.completed),
            total: number.format(summary.total),
            percent: summary.percent,
          })}
        </p>
        <div className="fade-up mt-8 max-w-md [--delay:650ms]">
          <div className="ledger-rule text-brass">
            <span style={{ width: `${String(summary.percent)}%` }} />
          </div>
        </div>
        {guest && (
          <div className="fade-up mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 [--delay:750ms]">
            <Link to="/login" search={{ redirect: '/' }} className="btn btn-solid">
              {t.dashboard.guestCta}
            </Link>
            <p className="max-w-sm text-sm text-parchment/75 italic">{t.dashboard.guestNote}</p>
          </div>
        )}
        <a
          href="#ledger"
          className="eyebrow fade-up mt-14 inline-flex items-center gap-3 text-parchment/70 hover:text-parchment [--delay:900ms]"
        >
          <span aria-hidden="true" className="inline-block h-10 w-px animate-pulse bg-current" />
          {t.dashboard.scrollCue}
        </a>
      </div>
    </section>
  )
}

function Ledger({ summary }: { summary: ProgressSummary }) {
  const { t } = useI18n()
  const rows = [...summary.categories].sort(
    (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
  )
  return (
    <section id="ledger" aria-labelledby="ledger-title" className="paper scroll-mt-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[18rem_1fr]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-blood">{t.dashboard.eyebrow}</p>
          <h2 id="ledger-title" className="title-display mt-3 text-5xl">
            {t.dashboard.ledgerTitle}
          </h2>
          <p className="mt-4 text-faded italic">{t.dashboard.ledgerIntro}</p>
        </Reveal>
        {/* Página pautada: margem vermelha à esquerda, como um livro de contas. */}
        <ol className="border-l-2 border-blood/50">
          {rows.map((row, index) => {
            const label = t.categories[row.category]
            return (
              <li key={row.category}>
                <Reveal delay={index * 35}>
                  <Link
                    to="/c/$category"
                    params={{ category: row.category }}
                    aria-label={`${label}: ${format(t.dashboard.itemsOf, { done: row.completed, total: row.total })}`}
                    className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-ink/15 py-3 pl-5 transition-colors hover:bg-ink/5"
                  >
                    <span className="title-display text-2xl group-hover:text-blood">{label}</span>
                    <span className="font-body text-sm text-faded tabular-nums">
                      {format(t.dashboard.itemsOf, { done: row.completed, total: row.total })}
                      {row.steps_total !== row.total &&
                        ` · ${format(t.dashboard.stepsOf, {
                          done: row.steps_completed,
                          total: row.steps_total,
                        })}`}
                    </span>
                    <div
                      role="progressbar"
                      aria-label={label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={row.percent}
                      className="ledger-rule col-span-2 mt-2 text-blood"
                    >
                      <span style={{ width: `${String(row.percent)}%` }} />
                    </div>
                  </Link>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

function FamilyChapter({
  family,
  category,
  flipped,
}: {
  family: Family
  category: Category
  flipped: boolean
}) {
  const { t, language } = useI18n()
  const wiki = useWiki()
  const missing = useMissing(category, 4)
  const label = t.categories[category]

  return (
    <section className="grain relative overflow-hidden bg-night py-24">
      <div
        className={`mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12 ${
          flipped ? 'lg:[&>*:first-child]:order-2' : ''
        }`}
      >
        <Reveal className="relative lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden">
            <Photo
              picture={scenePicture(wiki.data, category)}
              alt=""
              className="h-full w-full"
              imgClassName="parallax"
            />
          </div>
          <p
            aria-hidden="true"
            className={`title-poster pointer-events-none absolute -bottom-8 text-[clamp(3rem,8vw,6.5rem)] text-parchment/10 ${
              flipped ? 'right-0' : 'left-0'
            }`}
          >
            {t.families[family]}
          </p>
        </Reveal>
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-brass">{t.families[family]}</p>
            <h2 className="title-display mt-3 text-5xl">{label}</h2>
            <p className="mt-4 text-lg text-parchment/75">{t.familyBlurbs[family]}</p>
          </Reveal>
          <Reveal delay={150}>
            <p className="eyebrow mt-10 text-parchment/60">{t.dashboard.stillMissing}</p>
            {missing.data && missing.data.length === 0 && (
              <p className="mt-3 italic text-parchment/70">{t.dashboard.nothingMissing}</p>
            )}
            <ul className="mt-4 grid grid-cols-2 gap-4">
              {missing.data?.map((item, index) => (
                <li key={item.id} className={index % 2 === 1 ? 'translate-y-6' : ''}>
                  <Link
                    to="/item/$itemId"
                    params={{ itemId: String(item.id) }}
                    className="group block"
                  >
                    <div className="print rotate-[-1deg] transition-transform duration-500 group-hover:rotate-0">
                      <Photo
                        picture={ownPicture(wiki.data, item.category, item.slug)}
                        alt=""
                        className="aspect-[4/3]"
                        fallback={plateLabel(item)}
                      />
                    </div>
                    <p className="title-display mt-3 text-lg leading-tight group-hover:text-brass">
                      {localName(item, language)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/c/$category"
              params={{ category }}
              className="btn btn-ghost mt-12 text-parchment"
            >
              {format(t.dashboard.seeAll, { category: label.toLowerCase() })} →
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Gang() {
  const { t, language } = useI18n()
  const wiki = useWiki()
  const characters = useCategoryItems('character')
  const gang = (characters.data ?? [])
    .filter((item) => item.group?.slug === 'van-der-linde-gang')
    .sort((a, b) => featuredFirst(a.slug) - featuredFirst(b.slug))

  return (
    <section className="paper overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="max-w-xl">
          <p className="eyebrow text-blood">{t.families.people}</p>
          <h2 className="title-poster mt-3 text-6xl">{t.dashboard.gangTitle}</h2>
          <p className="mt-4 text-faded italic">{t.dashboard.gangIntro}</p>
        </Reveal>
      </div>
      <ul className="mt-14 flex gap-6 overflow-x-auto px-6 pb-10 [scrollbar-width:thin] lg:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
        {gang.map((member, index) => (
          <li key={member.id} className={`w-44 shrink-0 ${index % 2 === 1 ? 'mt-10' : ''}`}>
            <Link to="/item/$itemId" params={{ itemId: String(member.id) }} className="group block">
              <div
                className="print drift transition-transform duration-500 group-hover:-rotate-1"
                style={{ rotate: `${String(((index * 7) % 5) - 2)}deg` }}
              >
                <Photo
                  picture={ownPicture(wiki.data, 'character', member.slug)}
                  alt=""
                  className="aspect-[3/4]"
                  fallback={plateLabel(member)}
                />
              </div>
              <p className="title-display mt-3 text-center text-lg leading-tight group-hover:text-blood">
                {localName(member, language)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mx-auto max-w-6xl px-6">
        <Link to="/c/$category" params={{ category: 'character' }} className="btn btn-ghost">
          {t.dashboard.meetAll} →
        </Link>
      </div>
    </section>
  )
}
