import { type SubmitEvent, useState } from 'react'

import { useDeleteData, useExportData, useSaveSettings, useSettings } from '@/api/queries'
import type { DataExport, Settings } from '@/api/types'
import { Photo } from '@/components/Photo'
import { ErrorMessage, Loading } from '@/components/Status'
import { CHAPTERS, type Language, messages } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'
import { scenePicture, useWiki } from '@/media/wiki'

const LANGUAGES = Object.keys(messages) as Language[]

function download(data: DataExport) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'rdr2-companion-dados.json'
  link.click()
  URL.revokeObjectURL(url)
}

export function SettingsPage() {
  const settings = useSettings()

  const { t } = useI18n()
  const wiki = useWiki()
  const scene = scenePicture(wiki.data, 'valentine')

  return (
    <div className="paper min-h-svh">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 pt-32 pb-24 lg:grid-cols-[1fr_24rem]">
        <div className="max-w-xl">
          {settings.isPending && <Loading />}
          {settings.isError && (
            <ErrorMessage error={settings.error} onRetry={() => void settings.refetch()} />
          )}
          {settings.isSuccess && (
            <div className="flex flex-col gap-16">
              <SettingsForm initial={settings.data} />
              <DataSection />
            </div>
          )}
        </div>
        <aside className="hidden lg:block">
          <div className="print sticky top-28 rotate-2">
            <Photo picture={scene} alt="" className="developed" ratio={3 / 4} />
          </div>
          <p className="sr-only">{t.app.title}</p>
        </aside>
      </div>
    </div>
  )
}

function SettingsForm({ initial }: { initial: Settings }) {
  const { t } = useI18n()
  const save = useSaveSettings()
  const [draft, setDraft] = useState(initial)

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    save.mutate(draft)
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <header>
        <p className="eyebrow text-blood">{t.app.title}</p>
        <h1 className="title-display mt-2 text-6xl">{t.settings.heading}</h1>
        <p className="mt-3 text-faded italic">{t.settings.intro}</p>
      </header>

      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor="current-chapter" className="eyebrow text-faded">
          {t.settings.chapter}
        </label>
        <select
          id="current-chapter"
          aria-describedby="current-chapter-hint"
          className="field text-lg"
          value={draft.current_chapter ?? ''}
          onChange={(event) => {
            const chapter = CHAPTERS.find((value) => value === event.target.value) ?? null
            setDraft({ ...draft, current_chapter: chapter })
          }}
        >
          <option value="">{t.settings.noChapter}</option>
          {CHAPTERS.map((chapter) => (
            <option key={chapter} value={chapter}>
              {t.chapters[chapter]}
            </option>
          ))}
        </select>
        <p id="current-chapter-hint" className="text-sm text-faded italic">
          {t.settings.chapterHint}
        </p>
      </div>

      <fieldset className="flex flex-col gap-1 text-sm">
        <legend className="eyebrow mb-2 text-faded">{t.settings.language}</legend>
        {LANGUAGES.map((language) => (
          <label key={language} className="title-display flex items-center gap-3 text-xl">
            <input
              type="radio"
              className="size-4 accent-blood"
              name="language"
              value={language}
              checked={draft.language === language}
              onChange={() => {
                setDraft({ ...draft, language })
              }}
            />
            {t.languages[language]}
          </label>
        ))}
      </fieldset>

      <button type="submit" className="btn btn-solid self-start" disabled={save.isPending}>
        {t.settings.save}
      </button>
      {save.isSuccess && <p role="status">{t.settings.saved}</p>}
      {save.isError && <ErrorMessage error={save.error} />}
    </form>
  )
}

function DataSection() {
  const { t } = useI18n()
  const exportData = useExportData()
  const deleteData = useDeleteData()
  const [confirming, setConfirming] = useState(false)

  return (
    <section className="flex flex-col gap-4">
      <h2 className="title-display border-b-2 border-ink pb-2 text-4xl">
        {t.settings.dataHeading}
      </h2>

      <div className="flex flex-col gap-1">
        <button
          type="button"
          className="btn btn-ghost self-start"
          disabled={exportData.isPending}
          onClick={() => {
            exportData.mutate(undefined, { onSuccess: download })
          }}
        >
          {t.settings.export}
        </button>
        <p className="text-sm text-faded italic">{t.settings.exportHint}</p>
        {exportData.isError && <ErrorMessage error={exportData.error} />}
      </div>

      <div className="flex flex-col gap-2">
        {confirming ? (
          <div role="alertdialog" aria-label={t.settings.delete} className="flex flex-col gap-2">
            <p className="font-semibold">{t.settings.deleteConfirm}</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost text-blood"
                disabled={deleteData.isPending}
                onClick={() => {
                  deleteData.mutate(undefined, {
                    onSuccess: () => {
                      setConfirming(false)
                    },
                  })
                }}
              >
                {t.settings.deleteYes}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setConfirming(false)
                }}
              >
                {t.common.cancel}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-ghost text-blood self-start"
            onClick={() => {
              setConfirming(true)
            }}
          >
            {t.settings.delete}
          </button>
        )}
        <p className="text-sm text-faded italic">{t.settings.deleteHint}</p>
        {deleteData.isSuccess && <p role="status">{t.settings.deleted}</p>}
        {deleteData.isError && <ErrorMessage error={deleteData.error} />}
      </div>
    </section>
  )
}
