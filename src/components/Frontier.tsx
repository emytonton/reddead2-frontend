import type { ReactNode } from 'react'

/** Número pseudoaleatório estável (mesma borda a cada render). */
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** Recorte de papel rasgado: bordas de cima e de baixo irregulares. */
function tornEdges(teeth = 28): string {
  const top: string[] = []
  const bottom: string[] = []
  for (let i = 0; i <= teeth; i++) {
    const x = ((i / teeth) * 100).toFixed(2)
    top.push(`${x}% ${(1 + noise(i + 3) * 9).toFixed(1)}px`)
    bottom.push(`${x}% calc(100% - ${(1 + noise(i + 41) * 9).toFixed(1)}px)`)
  }
  return `polygon(${[...top, ...bottom.reverse()].join(', ')})`
}

const TORN = tornEdges()

/** Ficha de papel envelhecido, rasgada em cima e embaixo, presa por dois alfinetes. */
export function TornPaper({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`torn relative ${className}`}>
      <div className="paper px-7 pt-10 pb-12 sm:px-11" style={{ clipPath: TORN }}>
        {children}
      </div>
      <span aria-hidden="true" className="pin top-3 left-6" />
      <span aria-hidden="true" className="pin top-3 right-6" />
    </div>
  )
}

/** Fundo escuro das telas avulsas fora do app (senha nova, termos, privacidade). */
export function Frontier({ children }: { children: ReactNode }) {
  return (
    <div className="grain flex flex-1 items-center bg-[radial-gradient(ellipse_at_50%_30%,var(--color-leather),var(--color-night)_70%)] text-parchment">
      {children}
    </div>
  )
}

/** Carimbo vermelho no canto da ficha. */
export function CornerStamp({ children }: { children: ReactNode }) {
  return (
    <p className="absolute top-8 right-6 max-w-[7rem] rotate-3 border-[3px] border-double border-blood px-2 py-1 text-center font-display text-[0.7rem] leading-tight tracking-[0.18em] text-blood uppercase sm:right-9">
      {children}
    </p>
  )
}
