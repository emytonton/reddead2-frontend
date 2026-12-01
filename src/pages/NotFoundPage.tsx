import { Link } from '@tanstack/react-router'

import { Photo } from '@/components/Photo'
import { useI18n } from '@/i18n/useI18n'
import { scenePicture, useWiki } from '@/media/wiki'

export function NotFoundPage({ message }: { message?: string }) {
  const { t } = useI18n()
  const wiki = useWiki()
  return (
    <section className="grain relative flex min-h-[80svh] items-center overflow-hidden bg-night">
      <Photo
        picture={scenePicture(wiki.data, 'new-austin')}
        alt=""
        className="developed absolute inset-0 opacity-50"
        imgClassName="kenburns"
      />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-24">
        <h1 className="title-poster fade-up text-[clamp(2.6rem,8vw,6rem)]">
          {message ?? t.common.notFound}
        </h1>
        <p className="title-display fade-up mt-3 text-xl text-parchment/80 italic [--delay:150ms]">
          {t.common.notFoundHint}
        </p>
        <Link to="/" className="btn btn-ghost fade-up mt-10 text-parchment [--delay:300ms]">
          {t.common.backHome}
        </Link>
      </div>
    </section>
  )
}
