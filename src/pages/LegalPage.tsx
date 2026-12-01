import { useRouter } from '@tanstack/react-router'

import { Frontier, TornPaper } from '@/components/Frontier'
import { useI18n } from '@/i18n/useI18n'

const REPO_ISSUES = 'https://github.com/emytonton/reddead2-frontend/issues'

/** Termos de uso ou política de privacidade: um documento de papel sobre o cenário. */
export function LegalPage({ document }: { document: 'terms' | 'privacy' }) {
  const { t } = useI18n()
  const router = useRouter()
  const legal = t.legal
  const [title, intro, sections] =
    document === 'terms'
      ? [legal.termsTitle, legal.termsIntro, legal.termsSections]
      : [legal.privacyTitle, legal.privacyIntro, legal.privacySections]

  return (
    <Frontier>
      <main className="mx-auto w-full max-w-3xl px-6 py-14">
        <button
          type="button"
          className="eyebrow link-ink mb-8 font-type text-parchment/80"
          onClick={() => {
            router.history.back()
          }}
        >
          ← {legal.back}
        </button>
        <TornPaper className="fade-up">
          <h1 className="title-poster text-[clamp(2.2rem,6vw,3.2rem)] text-ink">{title}</h1>
          <p className="mt-2 font-type text-xs text-faded">{legal.updated}</p>
          <p className="mt-6 text-lg text-ink">{intro}</p>
          {sections.map((section) => (
            <section key={section.title} className="mt-8">
              <h2 className="title-display text-2xl text-blood">{section.title}</h2>
              <p className="mt-2 text-ink/90">{section.body}</p>
            </section>
          ))}
          <a
            href={REPO_ISSUES}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost mt-10 border-ink/60 font-display text-base tracking-[0.1em] text-ink uppercase"
          >
            {legal.contact}
          </a>
        </TornPaper>
      </main>
    </Frontier>
  )
}
