import type { Wiki } from '@/media/wiki'

/** Versão pequena do `src/data/wiki.json` para os testes. */
export const testWiki: Wiki = {
  items: {
    'animal/gray-wolf': {
      img: [960, 540, 'Gray Wolf.jpg'],
      gallery: [
        [960, 540, 'Wolf pack.jpg'],
        [800, 600, 'Wolf howl.jpg'],
      ],
    },
    'mission/outlaws-from-the-west': {
      img: [512, 288, 'Outlaws-from-the-west_RDRII.jpg'],
      giver: ['dutch-van-der-linde', 'ninguem'],
    },
    'character/dutch-van-der-linde': {
      img: [488, 600, 'Dutch.png'],
      facts: {
        occupation: 'Gang leader',
        affiliations: 'Van der Linde gang (formerly)',
        voice: 'Benjamin Byron Davis',
      },
    },
    'character/arthur-morgan': { img: [488, 600, 'Arthur.png'] },
  },
  scenes: {
    home: [1920, 1080, 'Home.jpg'],
    login: [1920, 1080, 'Camp.jpg'],
    animal: [1920, 1080, 'Animals.jpg'],
    mission: [1920, 1080, 'Missions.jpg'],
  },
}
