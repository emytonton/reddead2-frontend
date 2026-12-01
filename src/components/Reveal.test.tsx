import { render, screen } from '@testing-library/react'

import { Reveal } from './Reveal'

describe('Reveal', () => {
  it('só revela quando entra na tela', () => {
    const observers: IntersectionObserverCallback[] = []
    class ManualObserver {
      constructor(callback: IntersectionObserverCallback) {
        observers.push(callback)
      }
      observe() {
        return undefined
      }
      disconnect() {
        return undefined
      }
    }
    vi.stubGlobal('IntersectionObserver', ManualObserver)
    render(
      <Reveal delay={120}>
        <p>conteúdo</p>
      </Reveal>,
    )
    const block = screen.getByText('conteúdo').parentElement
    expect(block).not.toHaveClass('developed')
    expect(block).toHaveStyle({ '--delay': '120ms' })

    const notYet = [{ isIntersecting: false }] as IntersectionObserverEntry[]
    observers[0]?.(notYet, {} as IntersectionObserver)
    expect(block).not.toHaveClass('developed')
    vi.unstubAllGlobals()
  })
})
