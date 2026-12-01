import { mission, wolf } from '@/test/fixtures'

import { applyStep, replaceProgress, stepCount } from './progress'

describe('applyStep', () => {
  it('marca uma etapa sem concluir o item', () => {
    const next = applyStep(wolf, undefined, 11, 1)
    expect(next?.completed).toBe(false)
    expect(next?.steps).toEqual([
      { step_id: 11, slug: 'study', count: 1, completed: true },
      { step_id: 12, slug: 'skin', count: 0, completed: false },
    ])
  })

  it('conclui quando todas as obrigatórias estão feitas', () => {
    const studied = applyStep(wolf, undefined, 11, 1)
    expect(applyStep(wolf, studied, 12, 1)?.completed).toBe(true)
  })

  it('ignora etapas opcionais na conclusão', () => {
    expect(applyStep(mission, undefined, 42, 1)?.completed).toBe(false)
    expect(applyStep(mission, undefined, 41, 1)?.completed).toBe(true)
  })

  it('sem etapas marcadas não há progresso', () => {
    const studied = applyStep(wolf, undefined, 11, 1)
    expect(applyStep(wolf, studied, 11, 0)).toBeUndefined()
  })
})

describe('replaceProgress', () => {
  const studied = applyStep(wolf, undefined, 11, 1)

  it('troca ou remove o item', () => {
    const list = replaceProgress([], wolf.id, studied)
    expect(list).toHaveLength(1)
    expect(replaceProgress(list, wolf.id, undefined)).toEqual([])
  })

  it('stepCount lê a contagem ou 0', () => {
    expect(stepCount(studied, 11)).toBe(1)
    expect(stepCount(studied, 99)).toBe(0)
    expect(stepCount(undefined, 11)).toBe(0)
  })
})
