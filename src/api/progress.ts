import type { Item, ItemProgress } from './types'

/**
 * Progresso do item depois de mudar uma etapa, calculado como a API faria (para a tela
 * responder na hora). `undefined` = nenhuma etapa marcada.
 */
export function applyStep(
  item: Item,
  current: ItemProgress | undefined,
  stepId: number,
  count: number,
): ItemProgress | undefined {
  const counts = new Map(current?.steps.map((step) => [step.step_id, step.count]))
  counts.set(stepId, count)
  const steps = item.steps.map((step) => {
    const done = counts.get(step.id) ?? 0
    return {
      step: {
        step_id: step.id,
        slug: step.slug,
        count: done,
        completed: done >= step.required_count,
      },
      required: !step.optional,
    }
  })
  if (steps.every(({ step }) => step.count === 0)) return undefined
  return {
    item_id: item.id,
    completed: steps.every(({ step, required }) => !required || step.completed),
    steps: steps.map(({ step }) => step),
    updated_at: new Date().toISOString(),
  }
}

/** Troca (ou remove, se `next` for `undefined`) o progresso de um item na lista. */
export function replaceProgress(
  list: ItemProgress[],
  itemId: number,
  next: ItemProgress | undefined,
): ItemProgress[] {
  const others = list.filter((entry) => entry.item_id !== itemId)
  return next ? [...others, next] : others
}

/** Contagem atual de uma etapa (0 = não marcada). */
export function stepCount(progress: ItemProgress | undefined, stepId: number): number {
  return progress?.steps.find((step) => step.step_id === stepId)?.count ?? 0
}
