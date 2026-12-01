import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'

/** Liga `developed` quando o elemento entra na tela (uma vez). */
function useDeveloped<T extends Element>() {
  const ref = useRef<T>(null)
  const [developed, setDeveloped] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node || developed) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDeveloped(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [developed])
  return { ref, developed }
}

interface Props {
  children: ReactNode
  className?: string
  /** Atraso em ms (para entrar em sequência). */
  delay?: number
}

/** Bloco que sobe e "revela" as fotos de dentro ao entrar na tela. */
export function Reveal({ children, className = '', delay = 0 }: Props) {
  const { ref, developed } = useDeveloped<HTMLDivElement>()
  const style = { '--delay': `${String(delay)}ms` } as CSSProperties
  return (
    <div ref={ref} style={style} className={`reveal ${developed ? 'developed' : ''} ${className}`}>
      {children}
    </div>
  )
}
