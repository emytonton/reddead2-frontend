import { useQuery } from '@tanstack/react-query'

/** [largura, altura, arquivo de origem na Red Dead Wiki]. */
type Raw = [number, number, string]

export interface WikiEntry {
  img?: Raw
  gallery?: Raw[]
  /** Personagens (slugs) que passam a missão. */
  giver?: string[]
  /** Ficha do personagem (texto em inglês, como na wiki). */
  facts?: Partial<Record<FactKey, string>>
  /** Resumo da página da wiki (em inglês) para itens sem descrição no dataset. */
  about?: string
}

export type FactKey = 'occupation' | 'affiliations' | 'location' | 'family' | 'voice'

export interface Wiki {
  items: Record<string, WikiEntry | undefined>
  scenes: Record<string, Raw | undefined>
}

export interface Picture {
  src: string
  width: number
  height: number
  /** Página do arquivo na wiki (crédito). */
  credit: string
}

const WIKI_FILE = 'https://reddead.fandom.com/wiki/File:'

function picture(src: string, [width, height, file]: Raw): Picture {
  return { src, width, height, credit: WIKI_FILE + encodeURIComponent(file.replace(/ /g, '_')) }
}

export function wikiEntry(wiki: Wiki | undefined, category: string, slug: string) {
  return wiki?.items[`${category}/${slug}`]
}

/** Só a imagem do próprio item (sem cair na cena da categoria). */
export function ownPicture(
  wiki: Wiki | undefined,
  category: string,
  slug: string,
): Picture | undefined {
  const raw = wikiEntry(wiki, category, slug)?.img
  return raw ? picture(`/media/${category}/${slug}.webp`, raw) : undefined
}

/** Imagem do item ou, sem ela, a cena da categoria. */
export function itemPicture(
  wiki: Wiki | undefined,
  category: string,
  slug: string,
): Picture | undefined {
  return ownPicture(wiki, category, slug) ?? scenePicture(wiki, category)
}

export function galleryPictures(wiki: Wiki | undefined, category: string, slug: string) {
  const raws = wikiEntry(wiki, category, slug)?.gallery ?? []
  return raws.map((raw, index) =>
    picture(`/media/${category}/${slug}--${String(index + 1)}.webp`, raw),
  )
}

export function scenePicture(wiki: Wiki | undefined, key: string): Picture | undefined {
  const raw = wiki?.scenes[key]
  return raw ? picture(`/media/scenes/${key}.webp`, raw) : undefined
}

/** Missões (chave `categoria/slug`) que o personagem passa. */
export function missionsGivenBy(wiki: Wiki | undefined, characterSlug: string): string[] {
  return Object.entries(wiki?.items ?? {})
    .filter(([, entry]) => entry?.giver?.includes(characterSlug))
    .map(([key]) => key)
}

/** O arquivo é grande (fotos e fichas de ~1.300 itens): carrega à parte, uma vez. */
export function useWiki() {
  return useQuery({
    queryKey: ['wiki'],
    queryFn: async () => {
      // O tipo inferido do JSON gigante não ajuda; o formato é o de `Wiki` (gerado pelo script).
      const module: { default: unknown } = await import('@/data/wiki.json')
      return module.default as Wiki
    },
    staleTime: Infinity,
  })
}
