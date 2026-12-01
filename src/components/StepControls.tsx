import { useNavigate, useRouterState } from '@tanstack/react-router'
import { type KeyboardEvent, useState } from 'react'

import { stepCount } from '@/api/progress'
import { useStepMutation } from '@/api/queries'
import type { Item, ItemProgress, Step } from '@/api/types'
import { useAuth } from '@/auth/useAuth'
import { format, localName } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'

interface Props {
  item: Item
  progress: ItemProgress | undefined
}

/** Botões de cada etapa do item (ou campo de quantidade, nas etapas contadas). */
export function StepControls({ item, progress }: Props) {
  const { language, t } = useI18n()
  const mutation = useStepMutation(item)
  const loggedIn = useAuth().session !== null
  const navigate = useNavigate()
  const here = useRouterState({ select: (state) => state.location.href })
  const change = (step: Step, count: number) => {
    // Visitante pode ver tudo; para salvar, precisa entrar (e volta para cá depois).
    if (!loggedIn) {
      void navigate({ to: '/login', search: { redirect: here } })
      return
    }
    mutation.mutate({ step, count })
  }

  return (
    <div role="group" aria-label={localName(item, language)} className="flex flex-wrap gap-2">
      {item.steps.map((step) => {
        const count = stepCount(progress, step.id)
        const name = localName(step, language)
        if (step.required_count > 1) {
          return (
            <CountStep
              key={step.id}
              name={name}
              count={count}
              total={step.required_count}
              totalLabel={format(t.item.countOf, { total: step.required_count })}
              onCommit={(next) => {
                change(step, next)
              }}
            />
          )
        }
        const done = count >= step.required_count
        return (
          <button
            key={step.id}
            type="button"
            aria-pressed={done}
            className="tick"
            onClick={() => {
              change(step, done ? 0 : 1)
            }}
          >
            {name}
            {step.optional && <span className="text-xs opacity-70">({t.item.optional})</span>}
          </button>
        )
      })}
    </div>
  )
}

interface CountStepProps {
  name: string
  count: number
  total: number
  totalLabel: string
  onCommit: (count: number) => void
}

function CountStep({ name, count, total, totalLabel, onCommit }: CountStepProps) {
  const [draft, setDraft] = useState(String(count))
  const [synced, setSynced] = useState(count)
  // Atualiza o campo quando o valor salvo muda por fora (ex.: resposta da API).
  if (synced !== count) {
    setSynced(count)
    setDraft(String(count))
  }

  const commit = () => {
    const parsed = Number.parseInt(draft, 10)
    const next = Number.isNaN(parsed) ? count : Math.min(total, Math.max(0, parsed))
    setDraft(String(next))
    if (next !== count) onCommit(next)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') commit()
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      {name}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={total}
        value={draft}
        className="field w-16 text-center"
        onChange={(event) => {
          setDraft(event.target.value)
        }}
        onBlur={commit}
        onKeyDown={onKeyDown}
      />
      <span className="opacity-70">{totalLabel}</span>
    </label>
  )
}
