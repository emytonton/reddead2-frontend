import { testWiki } from '@/test/wiki'

import { galleryPictures, itemPicture, missionsGivenBy, scenePicture, wikiEntry } from './wiki'

describe('wiki', () => {
  it('monta a foto do item com crédito da wiki', () => {
    expect(itemPicture(testWiki, 'animal', 'gray-wolf')).toEqual({
      src: '/media/animal/gray-wolf.webp',
      width: 960,
      height: 540,
      credit: 'https://reddead.fandom.com/wiki/File:Gray_Wolf.jpg',
    })
  })

  it('sem foto própria usa a cena da categoria (ou nada)', () => {
    expect(itemPicture(testWiki, 'animal', 'deer')?.src).toBe('/media/scenes/animal.webp')
    expect(itemPicture(testWiki, 'fish', 'bass')).toBeUndefined()
    expect(itemPicture(undefined, 'fish', 'bass')).toBeUndefined()
    expect(scenePicture(testWiki, 'home')?.src).toBe('/media/scenes/home.webp')
  })

  it('lista a galeria numerada', () => {
    expect(galleryPictures(testWiki, 'animal', 'gray-wolf').map((p) => p.src)).toEqual([
      '/media/animal/gray-wolf--1.webp',
      '/media/animal/gray-wolf--2.webp',
    ])
    expect(galleryPictures(testWiki, 'mission', 'outlaws-from-the-west')).toEqual([])
  })

  it('acha as missões que um personagem passa', () => {
    expect(missionsGivenBy(testWiki, 'dutch-van-der-linde')).toEqual([
      'mission/outlaws-from-the-west',
    ])
    expect(missionsGivenBy(undefined, 'dutch-van-der-linde')).toEqual([])
    expect(wikiEntry(testWiki, 'character', 'arthur-morgan')?.facts).toBeUndefined()
  })
})
