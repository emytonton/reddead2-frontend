import type { components } from '@/api/schema'

export type Language = components['schemas']['SettingsOut']['language']
export type Category = components['schemas']['Category']
export type Chapter = components['schemas']['Chapter']

const pt = {
  app: {
    title: 'RDR2 Companion',
    fanNotice: 'Projeto de fã, sem vínculo com a Rockstar Games.',
    dataCredit: 'Dados do jogo:',
    dataSource: 'Red Dead Wiki (CC BY-SA)',
  },
  nav: {
    dashboard: 'Painel',
    settings: 'Configurações',
    signOut: 'Sair',
    main: 'Navegação principal',
  },
  common: {
    loading: 'Carregando…',
    retry: 'Tentar de novo',
    error: 'Algo deu errado.',
    notFound: 'Página não encontrada.',
    backHome: 'Voltar ao painel',
    cancel: 'Cancelar',
  },
  login: {
    heading: 'Entrar',
    subtitle: 'Seu progresso fica salvo na sua conta, em qualquer aparelho.',
    google: 'Entrar com Google',
    or: 'ou',
    email: 'E-mail',
    password: 'Senha',
    signIn: 'Entrar',
    signUp: 'Criar conta',
    toSignUp: 'Não tem conta? Criar conta',
    toSignIn: 'Já tem conta? Entrar',
    checkEmail: 'Enviamos um link de confirmação para o seu e-mail.',
    errors: {
      invalid_credentials: 'E-mail ou senha incorretos.',
      email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
      user_already_exists: 'Já existe uma conta com esse e-mail.',
      weak_password: 'Senha fraca. Use pelo menos 8 caracteres.',
      generic: 'Não foi possível entrar. Tente de novo.',
    },
  },
  dashboard: {
    heading: 'Seu progresso',
    overall: 'Geral',
    itemsOf: '{done} de {total}',
    stepsOf: '{done} de {total} etapas',
  },
  category: {
    filters: 'Filtros',
    search: 'Buscar',
    group: 'Grupo',
    allGroups: 'Todos os grupos',
    chapter: 'Capítulo',
    allChapters: 'Todos os capítulos',
    status: 'Situação',
    statusAll: 'Todos',
    statusMissing: 'Faltando',
    statusDone: 'Concluídos',
    showing: 'Mostrando {shown} de {total}',
    empty: 'Nada encontrado com esses filtros.',
    notFound: 'Categoria não encontrada.',
  },
  item: {
    back: 'Voltar',
    source: 'Fonte',
    region: 'Região',
    group: 'Grupo',
    chapter: 'Capítulo',
    completed: 'Concluído',
    pending: 'Pendente',
    optional: 'opcional',
    steps: 'Etapas',
    countOf: 'de {total}',
    notFound: 'Item não encontrado.',
  },
  settings: {
    heading: 'Configurações',
    chapter: 'Capítulo atual',
    chapterHint: 'Ajuda a evitar spoilers de partes que você ainda não jogou.',
    noChapter: 'Não informado',
    language: 'Idioma',
    save: 'Salvar',
    saved: 'Configurações salvas.',
    dataHeading: 'Seus dados',
    export: 'Exportar meus dados',
    exportHint: 'Baixa um arquivo JSON com seu progresso e suas configurações.',
    delete: 'Excluir meus dados',
    deleteHint:
      'Apaga todo o seu progresso e as configurações deste app. A conta de login continua existindo.',
    deleteConfirm: 'Tem certeza? Isso não pode ser desfeito.',
    deleteYes: 'Sim, excluir tudo',
  },
  languages: { pt: 'Português', en: 'English' } satisfies Record<Language, string>,
  categories: {
    mission: 'Missões da história',
    stranger_mission: 'Estranhos',
    animal: 'Animais',
    fish: 'Peixes',
    plant: 'Plantas',
    challenge: 'Desafios',
    cigarette_card: 'Cartas de cigarro',
    dreamcatcher: 'Filtros dos sonhos',
    dinosaur_bone: 'Ossos de dinossauro',
    rock_carving: 'Entalhes',
    horse: 'Cavalos',
    weapon: 'Armas',
    equipment: 'Equipamentos',
    gang: 'Gangues',
    gang_hideout: 'Esconderijos',
    bounty: 'Recompensas',
    treasure_hunt: 'Caças ao tesouro',
    point_of_interest: 'Pontos de interesse',
    completion_requirement: 'Requisitos de 100%',
  } satisfies Record<Category, string>,
  chapters: {
    'chapter-1': 'Capítulo 1',
    'chapter-2': 'Capítulo 2',
    'chapter-3': 'Capítulo 3',
    'chapter-4': 'Capítulo 4',
    'chapter-5': 'Capítulo 5',
    'chapter-6': 'Capítulo 6',
    'epilogue-1': 'Epílogo 1',
    'epilogue-2': 'Epílogo 2',
  } satisfies Record<Chapter, string>,
  tags: {
    optional: 'Opcional',
    honor: 'Honra',
    cutscene: 'Cena',
    legendary: 'Lendário',
    mission_specific: 'De missão',
    exclusive: 'Exclusivo',
    unverified: 'Não confirmado',
  } as Record<string, string | undefined>,
}

export type Messages = typeof pt

const en: Messages = {
  app: {
    title: 'RDR2 Companion',
    fanNotice: 'Fan project, not affiliated with Rockstar Games.',
    dataCredit: 'Game data:',
    dataSource: 'Red Dead Wiki (CC BY-SA)',
  },
  nav: { dashboard: 'Dashboard', settings: 'Settings', signOut: 'Sign out', main: 'Main' },
  common: {
    loading: 'Loading…',
    retry: 'Try again',
    error: 'Something went wrong.',
    notFound: 'Page not found.',
    backHome: 'Back to dashboard',
    cancel: 'Cancel',
  },
  login: {
    heading: 'Sign in',
    subtitle: 'Your progress is saved to your account, on any device.',
    google: 'Sign in with Google',
    or: 'or',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signUp: 'Create account',
    toSignUp: 'No account? Create one',
    toSignIn: 'Already have an account? Sign in',
    checkEmail: 'We sent a confirmation link to your email.',
    errors: {
      invalid_credentials: 'Wrong email or password.',
      email_not_confirmed: 'Confirm your email before signing in.',
      user_already_exists: 'An account with this email already exists.',
      weak_password: 'Weak password. Use at least 8 characters.',
      generic: 'Could not sign in. Try again.',
    },
  },
  dashboard: {
    heading: 'Your progress',
    overall: 'Overall',
    itemsOf: '{done} of {total}',
    stepsOf: '{done} of {total} steps',
  },
  category: {
    filters: 'Filters',
    search: 'Search',
    group: 'Group',
    allGroups: 'All groups',
    chapter: 'Chapter',
    allChapters: 'All chapters',
    status: 'Status',
    statusAll: 'All',
    statusMissing: 'Missing',
    statusDone: 'Done',
    showing: 'Showing {shown} of {total}',
    empty: 'Nothing matches these filters.',
    notFound: 'Category not found.',
  },
  item: {
    back: 'Back',
    source: 'Source',
    region: 'Region',
    group: 'Group',
    chapter: 'Chapter',
    completed: 'Done',
    pending: 'Pending',
    optional: 'optional',
    steps: 'Steps',
    countOf: 'of {total}',
    notFound: 'Item not found.',
  },
  settings: {
    heading: 'Settings',
    chapter: 'Current chapter',
    chapterHint: 'Helps avoid spoilers for parts you have not played yet.',
    noChapter: 'Not set',
    language: 'Language',
    save: 'Save',
    saved: 'Settings saved.',
    dataHeading: 'Your data',
    export: 'Export my data',
    exportHint: 'Downloads a JSON file with your progress and settings.',
    delete: 'Delete my data',
    deleteHint:
      'Deletes all your progress and settings in this app. Your sign-in account still exists.',
    deleteConfirm: 'Are you sure? This cannot be undone.',
    deleteYes: 'Yes, delete everything',
  },
  languages: pt.languages,
  categories: {
    mission: 'Story missions',
    stranger_mission: 'Strangers',
    animal: 'Animals',
    fish: 'Fish',
    plant: 'Plants',
    challenge: 'Challenges',
    cigarette_card: 'Cigarette cards',
    dreamcatcher: 'Dreamcatchers',
    dinosaur_bone: 'Dinosaur bones',
    rock_carving: 'Rock carvings',
    horse: 'Horses',
    weapon: 'Weapons',
    equipment: 'Equipment',
    gang: 'Gangs',
    gang_hideout: 'Gang hideouts',
    bounty: 'Bounties',
    treasure_hunt: 'Treasure hunts',
    point_of_interest: 'Points of interest',
    completion_requirement: '100% requirements',
  },
  chapters: {
    'chapter-1': 'Chapter 1',
    'chapter-2': 'Chapter 2',
    'chapter-3': 'Chapter 3',
    'chapter-4': 'Chapter 4',
    'chapter-5': 'Chapter 5',
    'chapter-6': 'Chapter 6',
    'epilogue-1': 'Epilogue 1',
    'epilogue-2': 'Epilogue 2',
  },
  tags: {
    optional: 'Optional',
    honor: 'Honor',
    cutscene: 'Cutscene',
    legendary: 'Legendary',
    mission_specific: 'Mission',
    exclusive: 'Exclusive',
    unverified: 'Unverified',
  },
}

export const messages: Record<Language, Messages> = { pt, en }
export const CATEGORIES = Object.keys(pt.categories) as Category[]
export const CHAPTERS = Object.keys(pt.chapters) as Chapter[]

/** Troca `{chave}` pelos valores. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

interface Named {
  name_en: string
  name_pt: string | null
}

/** Nome no idioma escolhido; sem tradução, cai no inglês. */
export function localName(entity: Named, language: Language): string {
  return language === 'pt' ? (entity.name_pt ?? entity.name_en) : entity.name_en
}
