import { type SubmitEvent, useState } from 'react'

import { useDeleteData, useExportData, useSaveSettings, useSettings } from '@/api/queries'
import type { DataExport, Settings } from '@/api/types'
import { ErrorMessage, Loading } from '@/components/Status'
import { CHAPTERS, type Language, messages } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'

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

  if (settings.isPending) return <Loading />
  if (settings.isError)
    return <ErrorMessage error={settings.error} onRetry={() => void settings.refetch()} />

  return (
    <div className="flex flex-col gap-8">
      <SettingsForm initial={settings.data} />
      <DataSection />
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
      <h1 className="font-display text-3xl">{t.settings.heading}</h1>

      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor="current-chapter">{t.settings.chapter}</label>
        <select
          id="current-chapter"
          aria-describedby="current-chapter-hint"
          className="field"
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
        <p id="current-chapter-hint" className="text-xs text-dust">
          {t.settings.chapterHint}
        </p>
      </div>

      <fieldset className="flex flex-col gap-1 text-sm">
        <legend>{t.settings.language}</legend>
        {LANGUAGES.map((language) => (
          <label key={language} className="flex items-center gap-2">
            <input
              type="radio"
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

      <button type="submit" className="btn btn-primary self-start" disabled={save.isPending}>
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
      <h2 className="font-display text-2xl">{t.settings.dataHeading}</h2>

      <div className="flex flex-col gap-1">
        <button
          type="button"
          className="btn self-start"
          disabled={exportData.isPending}
          onClick={() => {
            exportData.mutate(undefined, { onSuccess: download })
          }}
        >
          {t.settings.export}
        </button>
        <p className="text-xs text-dust">{t.settings.exportHint}</p>
        {exportData.isError && <ErrorMessage error={exportData.error} />}
      </div>

      <div className="flex flex-col gap-2">
        {confirming ? (
          <div role="alertdialog" aria-label={t.settings.delete} className="flex flex-col gap-2">
            <p className="font-semibold">{t.settings.deleteConfirm}</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-danger"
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
                className="btn"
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
            className="btn btn-danger self-start"
            onClick={() => {
              setConfirming(true)
            }}
          >
            {t.settings.delete}
          </button>
        )}
        <p className="text-xs text-dust">{t.settings.deleteHint}</p>
        {deleteData.isSuccess && <p role="status">{t.settings.deleted}</p>}
        {deleteData.isError && <ErrorMessage error={deleteData.error} />}
      </div>
    </section>
  )
}
