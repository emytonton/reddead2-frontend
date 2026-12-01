import type { Picture } from '@/media/wiki'

interface Props {
  picture: Picture | undefined
  alt: string
  className?: string
  /** Primeira dobra: carrega já, sem `lazy`. */
  eager?: boolean
  imgClassName?: string
  /** Largura/altura da moldura (as fotos são cortadas para caber). */
  ratio?: number
  /** Sem foto: rótulo em letra de cartaz (número da placa ou monograma). */
  fallback?: string
}

/** Foto de época (sépia até ser revelada). Sem imagem, uma placa tipográfica. */
export function Photo({
  picture,
  alt,
  className = '',
  eager = false,
  imgClassName = '',
  ratio,
  fallback,
}: Props) {
  return (
    <div
      className={`photo-frame overflow-hidden bg-umber ${className}`}
      style={ratio ? { aspectRatio: String(ratio) } : undefined}
    >
      {!picture && fallback && (
        <span
          aria-hidden="true"
          className="grain flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,var(--color-leather),var(--color-umber))] font-poster text-[clamp(2rem,6vw,3.5rem)] text-parchment/35"
        >
          {fallback}
        </span>
      )}
      {picture && (
        <img
          src={picture.src}
          width={picture.width}
          height={picture.height}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`photo ${imgClassName}`}
        />
      )}
    </div>
  )
}
